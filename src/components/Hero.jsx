import React from 'react'
import { ArrowRight, Shield, Users, Zap } from 'lucide-react'

export function Hero({ onGetStarted }) {
  const features = [
    { icon: Shield, text: 'Secure licensing' },
    { icon: Users, text: 'Creator community' },
    { icon: Zap, text: 'Smart attribution' }
  ]

  return (
    <section className="relative bg-gradient-to-br from-primary-50 to-accent-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary leading-tight">
              Secure. Create.
              <br />
              <span className="text-primary">Collaborate.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-text-secondary max-w-2xl">
              Find, license, and attribute content for your remixes. Join thousands of creators building legally compliant content with our curated asset library.
            </p>
            
            {/* Features */}
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div key={index} className="flex items-center space-x-2 text-text-secondary">
                    <Icon className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium">{feature.text}</span>
                  </div>
                )
              })}
            </div>

            {/* CTA */}
            <div className="mt-10">
              <button
                onClick={onGetStarted}
                className="inline-flex items-center space-x-2 bg-primary text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-primary-600 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <span>Start Building</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">849+</div>
                <div className="text-sm text-text-secondary">Assets</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">5+</div>
                <div className="text-sm text-text-secondary">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">Legal</div>
                <div className="text-sm text-text-secondary">Compliance</div>
              </div>
            </div>
          </div>

          {/* Mobile App Preview */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="w-64 h-[500px] bg-gray-900 rounded-[3rem] p-2 shadow-2xl">
                <div className="w-full h-full bg-black rounded-[2.5rem] overflow-hidden relative">
                  {/* Status Bar */}
                  <div className="h-8 bg-black flex items-center justify-center">
                    <div className="w-20 h-1 bg-white rounded-full"></div>
                  </div>
                  
                  {/* App Content */}
                  <div className="h-full bg-gradient-to-b from-gray-900 to-black text-white p-6 flex flex-col">
                    <div className="text-center mb-8">
                      <h3 className="text-lg font-semibold mb-2">Secure. Create.</h3>
                      <h3 className="text-lg font-semibold">Collaborate.</h3>
                    </div>
                    
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-6">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                          <span className="text-primary text-xl">♪</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-3 w-full mb-8">
                        {['Audio', 'Video', 'Image', 'Loops'].map((type) => (
                          <div key={type} className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center">
                            <div className="w-6 h-6 bg-gray-600 rounded"></div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="w-full">
                        <button className="w-full bg-primary text-white py-3 rounded-xl font-medium">
                          Browse Assets
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Card */}
              <div className="absolute -right-8 top-20 bg-white rounded-lg shadow-lg p-4 w-48 animate-slide-up">
                <div className="text-sm font-semibold text-text-primary mb-1">Community App</div>
                <div className="text-2xl font-bold text-primary mb-1">849+ Assets</div>
                <div className="text-xs text-text-secondary mb-3">
                  Secure access to premium content for your next big idea
                </div>
                <div className="flex items-center text-xs text-text-secondary">
                  <span className="text-accent mr-1">★★★★★</span>
                  <span>by RemixRights Hub</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}