import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs-extra'
import path from 'path'

// Utility to load __NEXT_DATA__ JSON from a static HTML file
async function readNextData(htmlPath: string): Promise<any> {
  const html = await fs.readFile(htmlPath, 'utf-8')
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/)
  if (!m) throw new Error(`__NEXT_DATA__ not found in ${htmlPath}`)
  return { html, json: JSON.parse(m[1]), match: m[0] }
}

// Utility to write back only the __NEXT_DATA__ JSON, keeping structure intact
async function writeNextData(htmlPath: string, html: string, oldScript: string, data: any) {
  const backupPath = `${htmlPath}.bak.${Date.now()}`
  await fs.writeFile(backupPath, html)
  const updatedScript = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script>`
  const newHtml = html.replace(oldScript, updatedScript)
  await fs.writeFile(htmlPath, newHtml)
  return backupPath
}

export async function GET() {
  try {
    const aboutPath = path.join(process.cwd(), '../about.html')
    const { html, json, match } = await readNextData(aboutPath)
    const about = json?.props?.pageProps?.cms?.about || {}
    const intro = about?.intro?.description || ''
    const description = about?.description?.text || ''
    return NextResponse.json({ success: true, intro, description })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Failed to load about' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { intro, description } = body as { intro: string; description: string }

    const aboutPath = path.join(process.cwd(), '../about.html')
    const { html, json, match } = await readNextData(aboutPath)

    // Update fields in-place, preserving all other keys
    const pp = json.props = json.props || {}
    const pageProps = pp.pageProps = pp.pageProps || {}
    const cms = pageProps.cms = pageProps.cms || {}
    const about = cms.about = cms.about || {}
    about.intro = about.intro || {}
    about.description = about.description || {}
    if (typeof intro === 'string') about.intro.description = intro
    if (typeof description === 'string') about.description.text = description
    // Refresh SEO description (short, first paragraph)
    const firstPara = (description || '').split('\n\n', 1)[0]
    about.seo = about.seo || {}
    about.seo.description = firstPara.slice(0, 160)

    const backup = await writeNextData(aboutPath, html, match, json)
    return NextResponse.json({ success: true, backup })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Failed to save about' }, { status: 500 })
  }
}


