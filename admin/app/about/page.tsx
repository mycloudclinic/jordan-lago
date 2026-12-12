'use client'

import { useEffect, useState } from 'react'

export default function AboutAdminPage() {
  const [intro, setIntro] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/about')
        const j = await r.json()
        if (j.success) { setIntro(j.intro || ''); setDescription(j.description || '') }
      } finally { setLoading(false) }
    })()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <h1 className="text-2xl font-bold mb-6">Edit About Page</h1>
        {loading ? (
          <div>Loading…</div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-gray-300 mb-2">Intro</label>
              <textarea value={intro} onChange={e=>setIntro(e.target.value)} rows={4}
                className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Main Description</label>
              <textarea value={description} onChange={e=>setDescription(e.target.value)} rows={10}
                className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors" />
            </div>
            <div className="flex gap-3">
              <button onClick={async()=>{
                setSaving(true)
                try{
                  const r=await fetch('/api/about',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({intro,description})})
                  if(!r.ok) throw new Error('save failed')
                  alert('✅ Saved About page')
                }catch(e){ alert('❌ Failed to save') }
                finally{ setSaving(false) }
              }}
              className="bg-white text-black px-6 py-2 rounded-xl font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
              disabled={saving}
              >{saving?'⏳ Saving…':'💾 Save Changes'}</button>
              <a href="http://localhost:8002/about.html" target="_blank" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-medium">👁️ Preview</a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


