'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Play, Pause, MessageSquare, Settings, Zap, Users, BarChart3, BookOpen, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAgentManager } from '@/hooks/use-agent-manager';
import { AgentConfig } from '@/lib/agent-engine';
import { alwaysOnExecutor } from '@/lib/always-on-executor';
import { multiAgentOrchestrator } from '@/lib/multi-agent-orchestration';
import { skillsSystem } from '@/lib/skills-system';
import { agentTemplatesLibrary, AgentTemplate, TemplateCustomization } from '@/lib/agent-templates';
import { TemplateSelectorModal } from './template-selector-modal';
import { TemplateCustomizer } from './template-customizer';

interface CreationStep {
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  tools: string[];
  voiceEnabled: boolean;
  avatarEnabled: boolean;
}

export function AgentHub() {
  const { agents, loading, error, createAgent, deleteAgent, executeAgent } = useAgentManager();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [creationStep, setCreationStep] = useState<Partial<CreationStep>>({});
  const [activeTab, setActiveTab] = useState<'hub' | 'orchestration' | 'skills' | 'analytics'>('hub');
  const [alwaysOnAgents, setAlwaysOnAgents] = useState<Set<string>>(new Set());
  const [teamExecutions, setTeamExecutions] = useState<Map<string, unknown>>(new Map());
  const [agentSkills, setAgentSkills] = useState<Map<string, unknown>>(new Map());
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<AgentTemplate | null>(null);
  const [showTemplateCustomizer, setShowTemplateCustomizer] = useState(false);

  // Load agent skills on mount
  useEffect(() => {
    if (selectedAgent) {
      const skills = skillsSystem.getAgentSkills(selectedAgent);
      const skillMap = new Map(skills.map((s) => [s.skillId, s.mastery]));
      setAgentSkills(skillMap);
    }
  }, [selectedAgent]);

  // Monitor always-on executions
  useEffect(() => {
    const interval = setInterval(() => {
      const executions = alwaysOnExecutor.getAllExecutions();
      // Update UI with execution status
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const toggleAlwaysOn = (agentId: string) => {
    const isEnabled = alwaysOnAgents.has(agentId);
    if (isEnabled) {
      alwaysOnExecutor.stop(agentId);
      setAlwaysOnAgents((prev) => {
        const next = new Set(prev);
        next.delete(agentId);
        return next;
      });
    } else {
      alwaysOnExecutor.register({
        agentId,
        enabled: true,
        executionSchedule: { type: 'recurring', cronExpression: '*/5 * * * *' },
        autoRestart: true,
        restartDelay: 5000,
        maxRestarts: 3,
        healthCheckInterval: 30000,
        heartbeatTimeout: 300000,
      });
      setAlwaysOnAgents((prev) => new Set(prev).add(agentId));
    }
  };

  const handleSelectTemplate = (template: AgentTemplate) => {
    setSelectedTemplate(template);
    setShowTemplateSelector(false);
    setShowTemplateCustomizer(true);
  };

  const handleCustomizeTemplate = async (customization: TemplateCustomization) => {
    try {
      if (!selectedTemplate) return;

      const newAgent = agentTemplatesLibrary.createAgentFromTemplate(selectedTemplate, customization);
      await createAgent(newAgent);
      
      setShowTemplateCustomizer(false);
      setSelectedTemplate(null);
      setCreationStep({});
      setIsCreating(false);
    } catch (error) {
      console.error('[v0] Error creating agent from template:', error);
    }
  };

  const handleCreateAgent = async () => {
    if (!creationStep.name || !creationStep.systemPrompt) {
      return;
    }

    const config: AgentConfig = {
      id: `agent_${Date.now()}`,
      name: creationStep.name,
      description: creationStep.description || '',
      systemPrompt: creationStep.systemPrompt,
      model: creationStep.model || 'gpt-4o',
      tools: creationStep.tools || [],
      voiceEnabled: creationStep.voiceEnabled || false,
      avatarEnabled: creationStep.avatarEnabled || false,
    };

    try {
      await createAgent(config);
      setIsCreating(false);
      setCreationStep({});
    } catch (err) {
      console.error('[v0] Failed to create agent:', err);
    }
  };

  const handleExecuteAgent = async () => {
    if (!selectedAgent || !input) return;

    try {
      const result = await executeAgent(selectedAgent, input);
      setOutput(result.response || '');
      setInput('');
    } catch (err) {
      console.error('[v0] Failed to execute agent:', err);
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-lg border border-cyan-400/20 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-cyan-400/20 bg-slate-900/50">
        <div className="flex items-center justify-between p-6">
          <div>
            <h2 className="text-2xl font-bold text-white font-mono">Advanced Agent Hub</h2>
            <p className="text-xs text-gray-400 mt-1">Multi-agent orchestration, always-on execution, and skills management</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowTemplateSelector(true)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-400/20 border border-purple-400/50 text-purple-300 rounded-lg hover:bg-purple-400/30 transition-colors"
            >
              <Sparkles size={16} />
              Use Template
            </button>
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-400/20 border border-cyan-400/50 text-cyan-300 rounded-lg hover:bg-cyan-400/30 transition-colors"
            >
              <Plus size={16} />
              New Agent
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 px-6 pb-4 border-t border-cyan-400/10">
          {[
            { id: 'hub', label: 'Agent Hub', icon: MessageSquare },
            { id: 'orchestration', label: 'Orchestration', icon: Users },
            { id: 'skills', label: 'Skills', icon: BookOpen },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                activeTab === id
                  ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/50'
                  : 'text-gray-400 hover:text-cyan-300'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-2 gap-6 p-6 overflow-hidden">
        {/* Agent List */}
        <div className="flex flex-col gap-4 overflow-y-auto">
          <div className="text-sm font-mono text-cyan-400 mb-2">
            Active Agents ({agents.length})
          </div>
          {agents.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No agents created yet. Create one to get started.
            </div>
          ) : (
            agents.map((agent) => {
              const isAlwaysOn = alwaysOnAgents.has(agent.id);
              const execution = alwaysOnExecutor.getExecution(agent.id);
              const skills = skillsSystem.getAgentSkills(agent.id);

              return (
                <motion.div
                  key={agent.id}
                  className={`p-4 rounded-lg border transition-all cursor-pointer ${
                    selectedAgent === agent.id
                      ? 'bg-cyan-400/10 border-cyan-400/50'
                      : 'bg-slate-800/50 border-slate-700/50 hover:border-cyan-400/30'
                  }`}
                  onClick={() => setSelectedAgent(agent.id)}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-sm text-white font-semibold">{agent.name}</p>
                        {isAlwaysOn && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-green-400/20 text-green-300 rounded text-xs">
                            <Zap size={12} />
                            Always-On
                          </span>
                        )}
                        {execution?.status === 'running' && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{agent.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAlwaysOn(agent.id);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isAlwaysOn
                            ? 'text-green-400 bg-green-400/10'
                            : 'text-gray-400 hover:text-cyan-400 hover:bg-cyan-400/10'
                        }`}
                        title={isAlwaysOn ? 'Disable always-on' : 'Enable always-on'}
                      >
                        <Zap size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAgent(agent.id);
                        }}
                        className="p-1 text-red-400 hover:bg-red-400/10 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Model: {agent.model} | Tools: {agent.tools?.length || 0} | Skills: {skills.length}</p>
                    {execution && (
                      <p className="text-cyan-400">
                        Status: {execution.status} | Step: {execution.currentStep}/{execution.totalSteps}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {agent.voiceEnabled && (
                        <span className="px-2 py-1 bg-purple-400/20 text-purple-300 rounded text-xs">
                          Voice
                        </span>
                      )}
                      {agent.avatarEnabled && (
                        <span className="px-2 py-1 bg-green-400/20 text-green-300 rounded text-xs">
                          Avatar
                        </span>
                      )}
                      {skills.length > 0 && (
                        <span className="px-2 py-1 bg-blue-400/20 text-blue-300 rounded text-xs">
                          {skills.length} Skills
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Content Panel - Tab Based */}
        <div className="flex flex-col gap-4">
          {activeTab === 'hub' && (
            <>
              {selectedAgent ? (
                <>
                  <div className="text-sm font-mono text-cyan-400 mb-2">Execute Agent</div>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter your message for the agent..."
                    className="flex-1 p-3 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm resize-none focus:border-cyan-400/50 focus:outline-none"
                  />
                  <button
                    onClick={handleExecuteAgent}
                    disabled={loading || !input}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-cyan-400/20 border border-cyan-400/50 text-cyan-300 rounded-lg hover:bg-cyan-400/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Play size={16} />
                    Execute
                  </button>

                  {output && (
                    <div className="bg-slate-800/50 border border-slate-600 rounded-lg p-3">
                      <p className="text-xs font-mono text-gray-400 mb-2">Output:</p>
                      <p className="text-sm text-gray-200">{output}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  Select an agent to execute
                </div>
              )}
            </>
          )}

          {activeTab === 'orchestration' && (
            <div className="flex flex-col gap-4 h-full overflow-y-auto">
              <div className="text-sm font-mono text-cyan-400 mb-2">Multi-Agent Teams</div>
              <div className="grid grid-cols-1 gap-3">
                {multiAgentOrchestrator.getAllTeams().map((team) => (
                  <motion.div
                    key={team.id}
                    className="p-3 rounded bg-slate-800/50 border border-slate-700 hover:border-cyan-400/30 transition-colors cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-mono text-cyan-300">{team.name}</p>
                      <span className="text-xs px-2 py-1 bg-purple-400/20 text-purple-300 rounded">
                        {team.strategy}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{team.agents.length} agents</p>
                  </motion.div>
                ))}
                {multiAgentOrchestrator.getAllTeams().length === 0 && (
                  <div className="text-center text-gray-400 text-sm py-8">
                    No teams created yet. Create a team to orchestrate multiple agents.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="flex flex-col gap-4 h-full overflow-y-auto">
              <div className="text-sm font-mono text-cyan-400 mb-2">
                Skills Library ({skillsSystem.getAllSkills().length})
              </div>
              {selectedAgent && agentSkills.size > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-gray-400 mb-2">Agent Skills:</p>
                  {skillsSystem.getAgentSkills(selectedAgent).map((skill) => (
                    <div
                      key={skill.skillId}
                      className="p-2 rounded bg-slate-800/50 border border-slate-700"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-mono text-cyan-300">{skill.skillId}</p>
                        <p className="text-xs text-green-400">{skill.mastery.toFixed(0)}% mastery</p>
                      </div>
                      <div className="w-full h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-green-400"
                          style={{ width: `${skill.mastery}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-400 text-sm py-8">
                  {selectedAgent ? 'Agent has no skills yet.' : 'Select an agent to view skills'}
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="flex flex-col gap-4 h-full overflow-y-auto">
              <div className="text-sm font-mono text-cyan-400 mb-2">Analytics Dashboard</div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded bg-slate-800/50 border border-slate-700">
                  <p className="text-xs text-gray-400">Total Agents</p>
                  <p className="text-2xl font-mono text-cyan-400 mt-1">{agents.length}</p>
                </div>
                <div className="p-3 rounded bg-slate-800/50 border border-slate-700">
                  <p className="text-xs text-gray-400">Always-On</p>
                  <p className="text-2xl font-mono text-green-400 mt-1">{alwaysOnAgents.size}</p>
                </div>
                <div className="p-3 rounded bg-slate-800/50 border border-slate-700">
                  <p className="text-xs text-gray-400">Total Skills</p>
                  <p className="text-2xl font-mono text-blue-400 mt-1">{skillsSystem.getAllSkills().length}</p>
                </div>
                <div className="p-3 rounded bg-slate-800/50 border border-slate-700">
                  <p className="text-xs text-gray-400">Teams</p>
                  <p className="text-2xl font-mono text-purple-400 mt-1">{multiAgentOrchestrator.getAllTeams().length}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setIsCreating(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-slate-900 border border-cyan-400/30 rounded-lg p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
            >
              <h3 className="text-lg font-mono text-white mb-4">Create New Agent</h3>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-mono text-cyan-400 mb-2">Agent Name</label>
                  <input
                    type="text"
                    value={creationStep.name || ''}
                    onChange={(e) =>
                      setCreationStep((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., Research Assistant"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm focus:border-cyan-400/50 focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-mono text-cyan-400 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={creationStep.description || ''}
                    onChange={(e) =>
                      setCreationStep((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="What does this agent do?"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm focus:border-cyan-400/50 focus:outline-none"
                  />
                </div>

                {/* System Prompt */}
                <div>
                  <label className="block text-xs font-mono text-cyan-400 mb-2">
                    System Prompt
                  </label>
                  <textarea
                    value={creationStep.systemPrompt || ''}
                    onChange={(e) =>
                      setCreationStep((prev) => ({ ...prev, systemPrompt: e.target.value }))
                    }
                    placeholder="Define the agent's behavior and personality..."
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm resize-none h-24 focus:border-cyan-400/50 focus:outline-none"
                  />
                </div>

                {/* Model Selection */}
                <div>
                  <label className="block text-xs font-mono text-cyan-400 mb-2">Model</label>
                  <select
                    value={creationStep.model || 'gpt-4o'}
                    onChange={(e) =>
                      setCreationStep((prev) => ({ ...prev, model: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm focus:border-cyan-400/50 focus:outline-none"
                  >
                    <option value="gpt-4o">GPT-4O</option>
                    <option value="gpt-4-turbo">GPT-4 Turbo</option>
                    <option value="claude-3-opus">Claude 3 Opus</option>
                    <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                  </select>
                </div>

                {/* Options */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={creationStep.voiceEnabled || false}
                      onChange={(e) =>
                        setCreationStep((prev) => ({
                          ...prev,
                          voiceEnabled: e.target.checked,
                        }))
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-xs text-gray-300">Enable voice output</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={creationStep.avatarEnabled || false}
                      onChange={(e) =>
                        setCreationStep((prev) => ({
                          ...prev,
                          avatarEnabled: e.target.checked,
                        }))
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-xs text-gray-300">Enable avatar animation</span>
                  </label>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setIsCreating(false)}
                    className="flex-1 px-4 py-2 bg-slate-700 text-gray-300 rounded hover:bg-slate-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateAgent}
                    disabled={loading || !creationStep.name || !creationStep.systemPrompt}
                    className="flex-1 px-4 py-2 bg-cyan-400/20 border border-cyan-400/50 text-cyan-300 rounded hover:bg-cyan-400/30 disabled:opacity-50 transition-colors"
                  >
                    Create Agent
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      {error && (
        <motion.div
          className="mx-6 mb-4 p-3 bg-red-400/10 border border-red-400/30 rounded text-red-300 text-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.div>
      )}

      {/* Template Selector Modal */}
      <TemplateSelectorModal
        isOpen={showTemplateSelector}
        onClose={() => setShowTemplateSelector(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {/* Template Customizer Modal */}
      {selectedTemplate && (
        <TemplateCustomizer
          template={selectedTemplate}
          onCustomize={handleCustomizeTemplate}
          onCancel={() => {
            setShowTemplateCustomizer(false);
            setSelectedTemplate(null);
            setShowTemplateSelector(true);
          }}
        />
      )}
    </div>
  );
}
