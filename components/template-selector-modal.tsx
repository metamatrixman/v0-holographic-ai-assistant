'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Star, Users, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import { agentTemplatesLibrary, AgentTemplate } from '@/lib/agent-templates';

interface TemplateSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: AgentTemplate) => void;
}

export function TemplateSelectorModal({
  isOpen,
  onClose,
  onSelectTemplate
}: TemplateSelectorModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const templates = agentTemplatesLibrary.getAllTemplates();
  const categories = agentTemplatesLibrary.getCategoriesWithCount();

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchQuery === '' ||
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === null || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const popularTemplates = agentTemplatesLibrary.getPopularTemplates(3);
  const recentTemplates = agentTemplatesLibrary.getRecentlyUpdatedTemplates(3);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-slate-900 border border-cyan-400/30 rounded-lg max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-cyan-400/20 bg-slate-900/50">
            <div>
              <h2 className="text-2xl font-bold text-white font-mono">Choose Agent Template</h2>
              <p className="text-sm text-gray-400 mt-1">Select a pre-configured agent for your use case</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-cyan-300 hover:bg-cyan-400/10 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-4 p-6 border-b border-cyan-400/20 bg-slate-900/30">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-gray-500" />
              <input
                type="text"
                placeholder="Search templates by name, skill, or use case..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  selectedCategory === null
                    ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/50'
                    : 'bg-slate-800 text-gray-400 border border-slate-700 hover:border-cyan-400/30'
                }`}
              >
                All ({templates.length})
              </button>
              {Object.entries(categories).map(([category, count]) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    selectedCategory === category
                      ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/50'
                      : 'bg-slate-800 text-gray-400 border border-slate-700 hover:border-cyan-400/30'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)} ({count})
                </button>
              ))}
            </div>
          </div>

          {/* Quick Access */}
          {filteredTemplates.length === templates.length && searchQuery === '' && selectedCategory === null && (
            <div className="px-6 py-4 border-b border-cyan-400/20 bg-slate-900/30">
              <div className="grid grid-cols-2 gap-4">
                {/* Popular Templates */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Star size={16} className="text-yellow-400" />
                    <h3 className="text-sm font-semibold text-white">Popular Templates</h3>
                  </div>
                  <div className="space-y-2">
                    {popularTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => onSelectTemplate(template)}
                        className="w-full px-3 py-2 text-left rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-sm text-gray-300 hover:text-cyan-300 transition-colors border border-slate-700 hover:border-cyan-400/30"
                      >
                        <div className="font-semibold text-white">{template.icon} {template.name}</div>
                        <div className="text-xs text-gray-500">{template.ratingCount} ratings • {template.averageRating.toFixed(1)}★</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recently Updated */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={16} className="text-blue-400" />
                    <h3 className="text-sm font-semibold text-white">Recently Updated</h3>
                  </div>
                  <div className="space-y-2">
                    {recentTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => onSelectTemplate(template)}
                        className="w-full px-3 py-2 text-left rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-sm text-gray-300 hover:text-cyan-300 transition-colors border border-slate-700 hover:border-cyan-400/30"
                      >
                        <div className="font-semibold text-white">{template.icon} {template.name}</div>
                        <div className="text-xs text-gray-500">Updated {new Date(template.updatedAt).toLocaleDateString()}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Templates Grid/List */}
          <div className="flex-1 overflow-y-auto p-6">
            {filteredTemplates.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <Search size={48} className="text-gray-600 mb-3" />
                <p className="text-gray-400">No templates found matching your search</p>
                <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'space-y-3'}>
                {filteredTemplates.map((template) => (
                  <motion.button
                    key={template.id}
                    onClick={() => onSelectTemplate(template)}
                    whileHover={{ scale: 1.02 }}
                    className="text-left p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-cyan-400/50 hover:bg-slate-700/50 transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{template.icon}</span>
                        <div>
                          <h3 className="font-semibold text-white text-sm">{template.name}</h3>
                          <p className="text-xs text-cyan-400 mt-0.5">{template.category}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mb-3 line-clamp-2">{template.description}</p>

                    <div className="space-y-2">
                      {/* Rating and Stats */}
                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1 text-yellow-400">
                          <Star size={12} className="fill-current" />
                          <span>{template.averageRating.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500">
                          <Users size={12} />
                          <span>{template.ratingCount}</span>
                        </div>
                      </div>

                      {/* Tools Preview */}
                      <div className="flex items-center gap-1 flex-wrap">
                        {template.tools.slice(0, 3).map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 bg-cyan-400/10 text-cyan-300 rounded text-xs"
                          >
                            {tool}
                          </span>
                        ))}
                        {template.tools.length > 3 && (
                          <span className="px-2 py-0.5 text-gray-500 text-xs">
                            +{template.tools.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Use Cases */}
                      <div className="text-xs text-gray-500">
                        <strong>Use cases:</strong> {template.useCases.slice(0, 2).join(', ')}
                        {template.useCases.length > 2 && `, +${template.useCases.length - 2}`}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-4 border-t border-cyan-400/20 bg-slate-900/50">
            <p className="text-xs text-gray-500">
              Showing {filteredTemplates.length} of {templates.length} templates
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-cyan-300 rounded-lg border border-slate-700 hover:border-cyan-400/30 transition-colors text-sm"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
