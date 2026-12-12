import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs-extra'
import path from 'path'

async function readNextData(htmlPath: string) {
  const html = await fs.readFile(htmlPath, 'utf-8')
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/)
  if (!m) throw new Error(`__NEXT_DATA__ not found in ${htmlPath}`)
  return { html, json: JSON.parse(m[1]), match: m[0] }
}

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
    const indexPath = path.join(process.cwd(), '../index.html')
    const { json } = await readNextData(indexPath)
    const works = json?.props?.pageProps?.cms?.works || []
    const first = works[0] || {}
    const heroVideo = first?.mainMedia?.fullVideo?.desktop?.url || first?.mainMedia?.src?.desktop?.url || ''
    const tagline = json?.props?.pageProps?.cms?.content?.description || ''
    const items = works.slice(0, 4).map((w: any) => ({
      uid: w?.uid || '',
      title: (w?.info?.shortDescription || w?.info?.name || '').toString(),
      videoUrl: (w?.mainMedia?.fullVideo?.desktop?.url || w?.mainMedia?.src?.desktop?.url || '').toString()
    }))
    const branding = (json?.props?.pageProps?.cms?.content?.branding) || {}
    return NextResponse.json({ success: true, heroVideo, tagline, items, branding })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Failed to load homepage' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { heroVideo, tagline, items, branding } = body as { heroVideo?: string; tagline?: string; items?: Array<{ uid?: string; title?: string; videoUrl?: string }>; branding?: { logoUrl?: string; loaderLogoUrl?: string } }

    const indexPath = path.join(process.cwd(), '../index.html')
    const { html, json, match } = await readNextData(indexPath)

    const pp = (json.props = json.props || {})
    const pageProps = (pp.pageProps = pp.pageProps || {})
    const cms = (pageProps.cms = pageProps.cms || {})
    const works = (cms.works = Array.isArray(cms.works) ? cms.works : [])
    const content = (cms.content = cms.content || {})

    if (typeof tagline === 'string') {
      content.description = tagline
    }

    // Branding (logo URLs)
    if (branding && typeof branding === 'object') {
      content.branding = content.branding || {}
      if (typeof branding.logoUrl === 'string') content.branding.logoUrl = branding.logoUrl
      if (typeof branding.loaderLogoUrl === 'string') content.branding.loaderLogoUrl = branding.loaderLogoUrl
    }

    // Back-compat: if heroVideo provided, set slot 0
    if (typeof heroVideo === 'string' && heroVideo.trim()) {
      if (!works[0]) works[0] = { uid: '', info: {}, mainMedia: {} }
      const main = (works[0].mainMedia = works[0].mainMedia || {})
      main.mediaType = 'video'
      main.src = main.src || { desktop: { url: heroVideo } }
      main.src.desktop = main.src.desktop || { url: heroVideo }
      main.src.desktop.url = heroVideo
      main.fullVideo = main.fullVideo || { desktop: { url: heroVideo } }
      main.fullVideo.desktop = main.fullVideo.desktop || { url: heroVideo }
      main.fullVideo.desktop.url = heroVideo
    }

    // New: items array to set up to 4 videos and titles
    if (Array.isArray(items)) {
      for (let i = 0; i < Math.min(4, items.length); i++) {
        const it = items[i] || {}
        if (!works[i]) works[i] = { uid: it.uid || '', info: {}, mainMedia: {} }
        works[i].uid = (it.uid || works[i].uid || '').toString()
        works[i].info = works[i].info || {}
        if (typeof it.title === 'string') {
          works[i].info.shortDescription = it.title
          works[i].info.name = it.title
        }
        if (typeof it.videoUrl === 'string' && it.videoUrl.trim()) {
          const v = it.videoUrl
          const main = (works[i].mainMedia = works[i].mainMedia || {})
          main.mediaType = 'video'
          main.src = main.src || { desktop: { url: v } }
          main.src.desktop = main.src.desktop || { url: v }
          main.src.desktop.url = v
          main.fullVideo = main.fullVideo || { desktop: { url: v } }
          main.fullVideo.desktop = main.fullVideo.desktop || { url: v }
          main.fullVideo.desktop.url = v
        }
      }
    }

    const backup = await writeNextData(indexPath, html, match, json)

    // Inject/update a small shim to swap homepage hero videos, texts, and branding from __NEXT_DATA__
    let finalHtml = await fs.readFile(indexPath, 'utf-8')
    const shimId = 'jordan-lago-home-shim'
    const shim = `\n<script id="${shimId}">(function(){try{
  function insertTransforms(u){
    // Use the URL as-is to avoid any Cloudinary transform 4xxs.
    // You can pre-transform in the editor if needed.
    return u || '';
  }
  function swap(){
    var el = document.getElementById('__NEXT_DATA__');
    if(!el) return;
    var data = {}; try { data = JSON.parse(el.textContent || '{}'); } catch(_){}
    var works = (((data||{}).props||{}).pageProps||{}).cms && (((data||{}).props||{}).pageProps.cms).works || [];
    var branding = (((((data||{}).props||{}).pageProps||{}).cms||{}).content||{}).branding || {};
    var logoUrl = branding.logoUrl || '';
    var loaderLogoUrl = branding.loaderLogoUrl || logoUrl;
    // Map up to 4 videos
    var slots = works.slice(0,4).map(function(w){
      var url = (w && w.mainMedia && w.mainMedia.fullVideo && w.mainMedia.fullVideo.desktop && w.mainMedia.fullVideo.desktop.url) || (w && w.mainMedia && w.mainMedia.src && w.mainMedia.src.desktop && w.mainMedia.src.desktop.url) || '';
      var title = (w && w.info && (w.info.shortDescription || w.info.name)) || '';
      var uid = (w && w.uid) || '';
      return { url: insertTransforms(url), title: title, uid: uid };
    });
    var mediaBlocks = document.querySelectorAll('.MediaBackground_wrapper__ZQPCZ .MediaBackground_media__H1mo4');
    // Hide any background media beyond the first 4 to avoid extra videos
    for (var h=4; h<mediaBlocks.length; h++){ try{ mediaBlocks[h].style.display='none'; }catch(_){} }
    var videoEls = [];
    for (var m=0; m<mediaBlocks.length; m++){ var v = mediaBlocks[m].querySelector('video'); if (v) videoEls.push(v); }
    for (var i=0; i<videoEls.length && i<Math.min(4, slots.length); i++){
      var vid = videoEls[i]; var url = slots[i].url; if(!url) continue;
      try{
        vid.muted = true; vid.setAttribute('muted','');
        vid.playsInline = true; vid.setAttribute('playsinline','');
        vid.autoplay = true; vid.setAttribute('autoplay','');
        vid.loop = true; vid.setAttribute('loop','');
        vid.setAttribute('preload','auto');
        var s = vid.querySelector('source');
        if(!s){ s = document.createElement('source'); s.type='video/mp4'; vid.appendChild(s); }
        if (s.getAttribute('type') !== 'video/mp4') s.setAttribute('type','video/mp4');
        if (s.src !== url) { s.src = url; try { vid.load(); } catch(e){} }
        (function(v){ var tp=function(){ try{ var p=v.play(); if(p&&p.then){ p.catch(function(){}) } }catch(_){} }; v.addEventListener('loadeddata', tp, { once: true }); v.addEventListener('canplay', tp, { once: true }); setTimeout(tp, 50); })(vid);
      }catch(_){}
    }
    // Update titles and links
    var anchors = document.querySelectorAll('.Home_content__0RgSz a');
    for (var j=0; j<anchors.length && j<slots.length; j++){
      var a = anchors[j]; var slot = slots[j];
      try{
        if (slot.title) { a.textContent = slot.title; }
        if (slot.uid) { a.setAttribute('href', 'work/' + slot.uid + '.html'); }
      }catch(_){}
    }

    // Branding: replace header logo SVG and preloader SVGs with uploaded logo
    try {
      var tries = 0;
      var applyBranding = function(){
        tries++;
        if (logoUrl) {
          var headerLogo = document.querySelector('.Header_logo__ZB7rz');
          if (headerLogo) {
            // Remove any existing SVGs permanently and ensure only our <img> remains
            var svgs = headerLogo.querySelectorAll('svg'); svgs.forEach(function(n){ try{ n.remove(); }catch(_){}});
            var img = headerLogo.querySelector('img.jlago-logo');
            if (!img) {
              img = document.createElement('img');
              img.className = 'jlago-logo';
              img.alt = 'logo';
              img.style.height = '20px';
              img.style.display='inline-block';
              img.style.verticalAlign='middle';
              img.style.objectFit='contain';
              headerLogo.appendChild(img);
            }
            if (img.src !== logoUrl) img.src = logoUrl;
            // Guard against re-hydration re-inserting SVGs
            if (!headerLogo.dataset.jlagoObs){
              try {
                var mo = new MutationObserver(function(muts){
                  muts.forEach(function(){ var s = headerLogo.querySelectorAll('svg'); s.forEach(function(n){ try{ n.remove(); }catch(_){}}); });
                });
                mo.observe(headerLogo, { childList: true, subtree: false });
                headerLogo.dataset.jlagoObs = '1';
              } catch(_){}
            }
          }
        }
        if (loaderLogoUrl) {
          // Primary preloader logo: remove SVGs and insert our <img> into the same DOM location
          var pl1 = document.querySelector('.PreloaderScreen_logo__06yGo');
          if (pl1) {
            try {
              var svgs1 = pl1.querySelectorAll('svg'); svgs1.forEach(function(n){ try{ n.remove(); }catch(_){}});
              var i1 = pl1.querySelector('img.jlago-prelogo');
              if (!i1) {
                i1 = document.createElement('img');
                i1.className = 'jlago-prelogo';
                i1.alt = 'logo';
                i1.style.height = '28px';
                i1.style.objectFit = 'contain';
                pl1.appendChild(i1);
              }
              if (i1.src !== loaderLogoUrl) i1.src = loaderLogoUrl;
              // Guard against any future SVG reinsertion in this container
              if (!pl1.dataset.jlagoObs){
                try {
                  var mo1 = new MutationObserver(function(){ var s = pl1.querySelectorAll('svg'); s.forEach(function(n){ try{ n.remove(); }catch(_){}}); });
                  mo1.observe(pl1, { childList: true, subtree: true });
                  pl1.dataset.jlagoObs = '1';
                } catch(_){}
              }
              pl1.style.display = '';
              pl1.style.backgroundImage = 'none';
            } catch(_){}
          }
          // Secondary preloader logo: same treatment
          var pl2 = document.querySelector('.PreloaderScreen_secondLogo__k4rT4');
          if (pl2) {
            try {
              var svgs2 = pl2.querySelectorAll('svg'); svgs2.forEach(function(n){ try{ n.remove(); }catch(_){}});
              var i2 = pl2.querySelector('img.jlago-prelogo-2');
              if (!i2) {
                i2 = document.createElement('img');
                i2.className = 'jlago-prelogo-2';
                i2.alt = 'logo';
                i2.style.height = '24px';
                i2.style.objectFit = 'contain';
                pl2.appendChild(i2);
              }
              if (i2.src !== loaderLogoUrl) i2.src = loaderLogoUrl;
              if (!pl2.dataset.jlagoObs){
                try {
                  var mo2 = new MutationObserver(function(){ var s = pl2.querySelectorAll('svg'); s.forEach(function(n){ try{ n.remove(); }catch(_){}}); });
                  mo2.observe(pl2, { childList: true, subtree: true });
                  pl2.dataset.jlagoObs = '1';
                } catch(_){}
              }
              pl2.style.display = '';
              pl2.style.backgroundImage = 'none';
            } catch(_){}
          }
        }
        // stop retrying once header is replaced or after ~3s
        var done = document.querySelector('.Header_logo__ZB7rz img.jlago-logo');
        if (!done && tries < 60) setTimeout(applyBranding, 200);
      };
      applyBranding();
    } catch(_){}
  }
  if(document.readyState==='complete'||document.readyState==='interactive'){ setTimeout(swap,0); }
  else { document.addEventListener('DOMContentLoaded', swap, { once: true }); }
}catch(e){}})();</script>\n`

    if (finalHtml.includes(`<script id="${shimId}"`)) {
      // replace existing shim
      finalHtml = finalHtml.replace(/<script id="jordan-lago-home-shim">[\s\S]*?<\/script>/, shim.trim())
    } else {
      finalHtml = finalHtml.replace(/<\/body>/i, shim + '</body>')
    }
    await fs.writeFile(indexPath, finalHtml)

    return NextResponse.json({ success: true, backup })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Failed to save homepage' }, { status: 500 })
  }
}


