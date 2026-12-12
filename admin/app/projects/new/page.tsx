'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import UploadWidget from '@/components/upload-widget'

export default function NewProjectPage() {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    uid: '',
    name: '',
    client: '',
    date: '',
    shortDescription: '',
    description: '',
    country: '',
    city: '',
    mainMediaType: 'video' as 'video' | 'image',
    mainMediaUrl: '',
    mainVideoUrl: '',
    published: false,
    categories: [] as string[]
  })

  // Auto-generate UID from name
  const handleNameChange = (name: string) => {
    const uid = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
    setFormData(prev => ({ ...prev, name, uid }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) throw new Error('Failed to create project')

      const data = await response.json()
      alert('✅ Project created successfully!')
      router.push('/projects')
    } catch (error) {
      console.error('Error creating project:', error)
      alert('❌ Failed to create project')
    } finally {
      setIsSaving(false)
    }
  }

  const toggleCategory = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <form onSubmit={handleSubmit}>
        {/* Header */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <a href="/projects" className="text-white hover:text-gray-300">← Back</a>
                <div>
                  <h1 className="text-2xl font-bold text-white">New Project</h1>
                  <p className="text-sm text-gray-400">Add a new portfolio project</p>
                </div>
              </div>
              <button 
                type="submit"
                disabled={isSaving}
                className="bg-white text-black px-6 py-2 rounded-xl font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                {isSaving ? '⏳ Saving...' : '💾 Save Project'}
              </button>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-6 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Information */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Basic Information</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Project Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="e.g., Shkoon | Msrahiya Album Tour"
                        className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                      />
                      {formData.uid && (
                        <p className="text-xs text-gray-400 mt-1">URL: /work/{formData.uid}.html</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Client *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.client}
                          onChange={(e) => setFormData(prev => ({ ...prev, client: e.target.value }))}
                          placeholder="e.g., Meiosis"
                          className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={formData.date}
                          onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                          className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white focus:border-white/40 focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Short Description *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.shortDescription}
                        onChange={(e) => setFormData(prev => ({ ...prev, shortDescription: e.target.value }))}
                        placeholder="Brief description for project cards"
                        className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Country *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.country}
                          onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                          placeholder="e.g., Saudi Arabia"
                          className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                          placeholder="e.g., Riyadh"
                          className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Project Description</h3>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Detailed description of the project..."
                    rows={8}
                    className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Publish */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.published}
                      onChange={(e) => setFormData(prev => ({ ...prev, published: e.target.checked }))}
                      className="w-5 h-5 rounded border-white/20 bg-black/40 text-white focus:ring-white/20"
                    />
                    <div>
                      <span className="text-white font-medium">Published</span>
                      <p className="text-xs text-gray-400">Show on website</p>
                    </div>
                  </label>
                </div>

                {/* Categories */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Categories</h3>
                  <div className="space-y-2">
                    {[
                      '3D Mapping',
                      'Creative Direction', 
                      'Content Development',
                      'Digital Art and Visuals',
                      'Lighting Design',
                      'Scenography & Stage Design',
                      'Technical Management'
                    ].map((category) => (
                      <label key={category} className="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={formData.categories.includes(category)}
                          onChange={() => toggleCategory(category)}
                          className="w-4 h-4 rounded border-white/20 bg-black/40 text-white focus:ring-white/20"
                        />
                        <span className="text-white text-sm">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Main Media */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Main Media</h3>
                  
                  <div className="space-y-4">
                    <div className="flex space-x-2">
                      <button 
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, mainMediaType: 'video' }))}
                        className={`flex-1 py-2 rounded-lg font-medium ${formData.mainMediaType === 'video' ? 'bg-white text-black' : 'bg-white/20 text-white hover:bg-white/30'}`}
                      >
                        🎬 Video
                      </button>
                      <button 
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, mainMediaType: 'image' }))}
                        className={`flex-1 py-2 rounded-lg font-medium ${formData.mainMediaType === 'image' ? 'bg-white text-black' : 'bg-white/20 text-white hover:bg-white/30'}`}
                      >
                        🖼️ Image
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Cover {formData.mainMediaType === 'video' ? 'Video' : 'Image'} URL *
                      </label>
                      <input
                        type="url"
                        required
                        value={formData.mainMediaUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, mainMediaUrl: e.target.value }))}
                        placeholder="https://res.cloudinary.com/..."
                        className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                      />
                    </div>

                    {formData.mainMediaType === 'video' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Full Video URL (optional)
                        </label>
                        <input
                          type="url"
                          value={formData.mainVideoUrl}
                          onChange={(e) => setFormData(prev => ({ ...prev, mainVideoUrl: e.target.value }))}
                          placeholder="https://res.cloudinary.com/..."
                          className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-white/40 focus:outline-none transition-colors"
                        />
                        <p className="text-xs text-gray-400 mt-1">Leave empty to use cover video</p>
                      </div>
                    )}

                    <UploadWidget 
                      onUpload={(url) => setFormData(prev => ({ ...prev, mainMediaUrl: url }))}
                      acceptedTypes={formData.mainMediaType === 'video' ? 'video/*' : 'image/*'}
                      buttonText="📤 Upload Media"
                      buttonColor="bg-green-500 hover:bg-green-600"
                    />
                  </div>
                </div>

                {/* Preview */}
                {formData.mainMediaUrl && (
                  <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
                    <div className="aspect-video bg-black rounded-xl overflow-hidden">
                      {formData.mainMediaType === 'video' ? (
                        <video src={formData.mainMediaUrl} controls className="w-full h-full object-cover" />
                      ) : (
                        <img src={formData.mainMediaUrl} alt="Preview" className="w-full h-full object-cover" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
