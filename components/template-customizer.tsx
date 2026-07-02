'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Save, X } from 'lucide-react';
import { agentTemplatesLibrary, AgentTemplate, TemplateCustomization } from '@/lib/agent-templates';
import { comprehensiveTools } from '@/lib/comprehensive-tools';

interface TemplateCustomizerProps {
  template: AgentTemplate;
  onCustomize: (customization: TemplateCustomization) => void;
  onCancel: () => void;
}

export function TemplateCustomizer({
  template,
  onCustomize,
  onCancel
}: TemplateCustomizerProps) {
  const [customization, setCustomization] = useState<TemplateCustomization>({
    name: `${template.name} - ${new Date().toLocaleDateString()}`,
    description: template.description,
    systemPrompt: template.systemPrompt,
    tools: template.tools,
    memoryStrategy: template.memoryStrategy,
    voicePreset: template.suggestedVoice,
    additionalInstructions: ''
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'system' | 'tools' | 'voice'>('basic');

  const allTools = comprehensiveTools.getAllTools();
  const toolGroups = comprehensiveTools.getToolsByCategory();

  const handleToolToggle = (toolId: string) => {
    setCustomization(prev => ({
      ...prev,
      tools: prev.tools.includes(toolId)
        ? prev.tools.filter(t => t !== toolId)
        : [...prev.tools, toolId]
    }));
  };

  const handleApplyTemplate = () => {
    onCustomize(customization);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div className="bg-slate-900 border border-cyan-400/30 rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-cyan-400/20 bg-slate-900/50">
          <div>
            <h2 className="text-2xl font-bold text-white font-mono">Customize {template.icon} {template.name}</h2>
            <p className="text-sm text-gray-400 mt-1">Tailor the template to your specific needs</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-cyan-300 hover:bg-cyan-400/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-6 py-4 border-b border-cyan-400/20 bg-slate-900/30 overflow-x-auto">
          {[
            { id: 'basic', label: 'Basic Info' },
            { id: 'system', label: 'System Prompt' },
            { id: 'tools', label: 'Tools' },
            { id: 'voice', label: 'Voice & Memory' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/50'
                  : 'text-gray-400 border border-transparent hover:text-cyan-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">Agent Name</label>
                <input
                  type="text"
                  value={customization.name}
                  onChange={(e) => setCustomization({ ...customization, name: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400/50 focus:outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">Give your agent a unique name</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-2">Description</label>
                <textarea
                  value={customization.description}
                  onChange={(e) => setCustomization({ ...customization, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400/50 focus:outline-none resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">Describe what this agent will do</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Template Base</label>
                  <input
                    type="text"
                    value={template.name}
                    disabled
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-gray-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Category</label>
                  <input
                    type="text"
                    value={template.category.charAt(0).toUpperCase() + template.category.slice(1)}
                    disabled
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-gray-400 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* System Prompt Tab */}
          {activeTab === 'system' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">System Prompt</label>
                <textarea
                  value={customization.systemPrompt}
                  onChange={(e) => setCustomization({ ...customization, systemPrompt: e.target.value })}
                  rows={8}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400/50 focus:outline-none resize-none font-mono text-xs"
                />
                <p className="text-xs text-gray-500 mt-2">Customize the agent's personality and behavior</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-2">Additional Instructions (Optional)</label>
                <textarea
                  value={customization.additionalInstructions || ''}
                  onChange={(e) => setCustomization({ ...customization, additionalInstructions: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400/50 focus:outline-none resize-none"
                  placeholder="Add any specific instructions or constraints..."
                />
              </div>
            </div>
          )}

          {/* Tools Tab */}
          {activeTab === 'tools' && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-3">
                  Currently selected: {customization.tools.length} tools
                </p>
              </div>

              {Object.entries(toolGroups).map(([category, tools]) => (
                <div key={category}>
                  <h3 className="text-sm font-semibold text-cyan-300 mb-2 uppercase">{category}</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {tools.map(tool => (
                      <label
                        key={tool.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-cyan-400/30 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={customization.tools.includes(tool.id)}
                          onChange={() => handleToolToggle(tool.id)}
                          className="w-4 h-4 rounded accent-cyan-400"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{tool.name}</p>
                          <p className="text-xs text-gray-500 truncate">{tool.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Voice & Memory Tab */}
          {activeTab === 'voice' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">Voice Preset</label>
                <select
                  value={customization.voicePreset}
                  onChange={(e) => setCustomization({ ...customization, voicePreset: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-cyan-400/50 focus:outline-none"
                >
                  <option>professional-authoritative</option>
                  <option>friendly-supportive</option>
                  <option>technical-helpful</option>
                  <option>creative-expressive</option>
                  <option>analytical-professional</option>
                  <option>professional-organized</option>
                  <option>professional-methodical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-2">Memory Strategy</label>
                <div className="space-y-2">
                  {['short-term', 'long-term', 'hybrid'].map(strategy => (
                    <label
                      key={strategy}
                      className="flex items-center gap-2 p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-cyan-400/30 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="memoryStrategy"
                        value={strategy}
                        checked={customization.memoryStrategy === strategy}
                        onChange={() => setCustomization({ ...customization, memoryStrategy: strategy as any })}
                        className="w-4 h-4 accent-cyan-400"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white capitalize">{strategy.replace('-', ' ')}</p>
                        <p className="text-xs text-gray-500">
                          {strategy === 'short-term' && 'Remember only recent interactions'}
                          {strategy === 'long-term' && 'Build comprehensive long-term context'}
                          {strategy === 'hybrid' && 'Balance short and long-term memory'}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 p-6 border-t border-cyan-400/20 bg-slate-900/50">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-400 hover:text-cyan-300 rounded-lg border border-slate-700 hover:border-cyan-400/30 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleApplyTemplate}
            className="flex items-center gap-2 px-6 py-2 bg-cyan-400/20 border border-cyan-400/50 text-cyan-300 rounded-lg hover:bg-cyan-400/30 transition-colors font-semibold text-sm"
          >
            <Save size={16} />
            Create Agent
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
