import React, { useState } from 'react'
import { Copy, Check, FileText, Download, Share2, Edit3 } from 'lucide-react'
import { Tag } from './Tag'

export function AttributionTool({ projects, currentUser }) {
  const [selectedProject, setSelectedProject] = useState(projects[0] || null)
  const [attributionFormat, setAttributionFormat] = useState('youtube')
  const [copiedAttribution, setCopiedAttribution] = useState(false)
  const [customFormat, setCustomFormat] = useState('')

  const formats = [
    { id: 'youtube', label: 'YouTube', template: 'Music: "{title}" by {licensor}\nLicense: {license}\nSource: {url}' },
    { id: 'instagram', label: 'Instagram', template: '🎵 {title} by {licensor} | {license}' },
    { id: 'tiktok', label: 'TikTok', template: '{title} - {licensor} #{license}' },
    { id: 'custom', label: 'Custom', template: customFormat }
  ]

  const generateAttribution = () => {
    if (!selectedProject?.assets?.length) return ''
    
    const format = formats.find(f => f.id === attributionFormat)
    
    return selectedProject.assets.map(asset => {
      let attribution = format.template
      attribution = attribution.replace('{title}', asset.title)
      attribution = attribution.replace('{licensor}', asset.licensor)
      attribution = attribution.replace('{license}', asset.licenseTerms)
      attribution = attribution.replace('{url}', asset.url)
      return attribution
    }).join('\n\n')
  }

  const copyAttribution = async () => {
    const attribution = generateAttribution()
    try {
      await navigator.clipboard.writeText(attribution)
      setCopiedAttribution(true)
      setTimeout(() => setCopiedAttribution(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const downloadAttribution = () => {
    const attribution = generateAttribution()
    const blob = new Blob([attribution], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${selectedProject?.name || 'project'}-attribution.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!projects.length) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">No projects yet</h3>
          <p className="text-text-secondary">Add assets to a project to generate attributions</p>
        </div>
      </section>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Attribution Tool</h2>
        <p className="text-text-secondary">Generate proper attributions for your licensed content</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Project Selector */}
        <div className="lg:col-span-1">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Your Projects</h3>
          <div className="space-y-3">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`
                  w-full text-left p-4 rounded-lg border transition-colors
                  ${selectedProject?.id === project.id
                    ? 'border-primary bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 bg-surface'
                  }
                `}
              >
                <h4 className="font-medium text-text-primary mb-1">{project.name}</h4>
                <p className="text-sm text-text-secondary">
                  {project.assets?.length || 0} asset{project.assets?.length !== 1 ? 's' : ''}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {project.assets?.slice(0, 3).map((asset) => (
                    <Tag key={asset.id} variant="secondary">{asset.type}</Tag>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Attribution Generator */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Generate Attribution</h3>
          
          {/* Format Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-secondary mb-2">Platform Format</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {formats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => setAttributionFormat(format.id)}
                  className={`
                    p-3 rounded-lg text-sm font-medium transition-colors
                    ${attributionFormat === format.id
                      ? 'bg-primary text-white'
                      : 'bg-surface border border-gray-200 text-text-secondary hover:bg-gray-50'
                    }
                  `}
                >
                  {format.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Format */}
          {attributionFormat === 'custom' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Custom Format Template
              </label>
              <textarea
                value={customFormat}
                onChange={(e) => setCustomFormat(e.target.value)}
                placeholder="Use variables: {title}, {licensor}, {license}, {url}"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                rows={3}
              />
              <p className="text-xs text-text-secondary mt-1">
                Available variables: {'{title}'}, {'{licensor}'}, {'{license}'}, {'{url}'}
              </p>
            </div>
          )}

          {/* Generated Attribution */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-text-primary">Generated Attribution</h4>
              <div className="flex space-x-2">
                <button
                  onClick={copyAttribution}
                  className="flex items-center space-x-1 px-3 py-1 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors"
                >
                  {copiedAttribution ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  onClick={downloadAttribution}
                  className="flex items-center space-x-1 px-3 py-1 border border-gray-300 text-text-secondary rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="text-sm text-text-primary whitespace-pre-wrap font-mono bg-white p-3 rounded border">
              {generateAttribution() || 'Select a project to generate attribution'}
            </pre>
          </div>

          {/* Asset Details */}
          {selectedProject?.assets?.length > 0 && (
            <div>
              <h4 className="font-medium text-text-primary mb-4">Assets in this project</h4>
              <div className="space-y-3">
                {selectedProject.assets.map((asset) => (
                  <div key={asset.id} className="bg-surface p-4 rounded-lg border">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium text-text-primary">{asset.title}</h5>
                      <Tag variant="secondary">{asset.type}</Tag>
                    </div>
                    <p className="text-sm text-text-secondary mb-2">{asset.description}</p>
                    <div className="grid grid-cols-2 gap-4 text-xs text-text-secondary">
                      <div>
                        <span className="font-medium">Licensor:</span> {asset.licensor}
                      </div>
                      <div>
                        <span className="font-medium">License:</span> {asset.licenseTerms}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}