/**
 * Context Files System
 * Project context that shapes every agent conversation and decision
 */

export interface ContextFile {
  id: string;
  name: string;
  type: 'guidelines' | 'knowledge' | 'style' | 'configuration' | 'requirements' | 'examples';
  content: string;
  tags: string[];
  priority: number; // 1-10, higher = more important
  createdAt: number;
  updatedAt: number;
  usageCount: number;
  agentTags?: string[]; // Which agents this applies to
  maxTokens?: number; // For context window management
}

export interface ContextInjection {
  fileIds: string[];
  totalTokens: number;
  injectedAt: number;
  agentId: string;
}

export interface ContextProfile {
  id: string;
  name: string;
  description: string;
  contextFiles: string[];
  agentTypes?: string[];
  createdAt: number;
  updatedAt: number;
}

class ContextFilesSystem {
  private contextFiles: Map<string, ContextFile> = new Map();
  private contextProfiles: Map<string, ContextProfile> = new Map();
  private injectionHistory: ContextInjection[] = [];
  private contextCallbacks: Map<string, Function[]> = new Map();

  /**
   * Create a context file
   */
  createContextFile(
    name: string,
    type: ContextFile['type'],
    content: string,
    tags: string[] = [],
    priority: number = 5
  ): ContextFile {
    const file: ContextFile = {
      id: `ctx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      type,
      content,
      tags,
      priority,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      usageCount: 0,
    };

    this.contextFiles.set(file.id, file);
    console.log(`[v0] Context file created: ${file.id} (${name})`);
    this.triggerCallback('context_file_created', file);

    return file;
  }

  /**
   * Get context for an agent
   */
  getContextForAgent(agentId: string, maxTokens: number = 8000): string {
    const files = Array.from(this.contextFiles.values())
      .filter((f) => !f.agentTags || f.agentTags.includes(agentId))
      .sort((a, b) => b.priority - a.priority);

    let context = '';
    let tokenCount = 0;

    for (const file of files) {
      const fileTokens = this.estimateTokens(file.content);

      if (tokenCount + fileTokens <= maxTokens) {
        context += `\n\n### ${file.name} (${file.type})\n`;
        context += file.content;
        tokenCount += fileTokens;
        file.usageCount++;

        // Record injection
        this.recordInjection(file.id, agentId, fileTokens);
      } else {
        console.log(
          `[v0] Context file truncated due to token limit: ${file.name}`
        );
        break;
      }
    }

    return context;
  }

  /**
   * Get context profile for agent
   */
  getContextProfile(profileId: string): ContextProfile | undefined {
    return this.contextProfiles.get(profileId);
  }

  /**
   * Create context profile
   */
  createContextProfile(
    name: string,
    description: string,
    contextFileIds: string[],
    agentTypes?: string[]
  ): ContextProfile {
    const profile: ContextProfile = {
      id: `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      contextFiles: contextFileIds,
      agentTypes,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.contextProfiles.set(profile.id, profile);
    console.log(`[v0] Context profile created: ${profile.id} (${name})`);
    this.triggerCallback('profile_created', profile);

    return profile;
  }

  /**
   * Apply context profile to agent
   */
  applyProfileToAgent(agentId: string, profileId: string): void {
    const profile = this.contextProfiles.get(profileId);
    if (!profile) {
      throw new Error(`Profile not found: ${profileId}`);
    }

    // Tag context files with this agent
    profile.contextFiles.forEach((fileId) => {
      const file = this.contextFiles.get(fileId);
      if (file) {
        if (!file.agentTags) {
          file.agentTags = [];
        }
        if (!file.agentTags.includes(agentId)) {
          file.agentTags.push(agentId);
        }
      }
    });

    console.log(
      `[v0] Context profile applied to agent: ${agentId} (${profile.name})`
    );
    this.triggerCallback('profile_applied', { agentId, profileId });
  }

  /**
   * Record context injection
   */
  private recordInjection(fileId: string, agentId: string, tokens: number): void {
    this.injectionHistory.push({
      fileIds: [fileId],
      totalTokens: tokens,
      injectedAt: Date.now(),
      agentId,
    });

    // Keep history manageable (last 10000 records)
    if (this.injectionHistory.length > 10000) {
      this.injectionHistory = this.injectionHistory.slice(-10000);
    }
  }

  /**
   * Estimate tokens for content
   */
  private estimateTokens(content: string): number {
    // Simple estimation: 4 chars ≈ 1 token
    return Math.ceil(content.length / 4);
  }

  /**
   * Get all context files
   */
  getAllContextFiles(): ContextFile[] {
    return Array.from(this.contextFiles.values());
  }

  /**
   * Get context files by type
   */
  getContextFilesByType(type: ContextFile['type']): ContextFile[] {
    return Array.from(this.contextFiles.values()).filter((f) => f.type === type);
  }

  /**
   * Search context files
   */
  searchContextFiles(query: string): ContextFile[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.contextFiles.values()).filter(
      (f) =>
        f.name.toLowerCase().includes(lowerQuery) ||
        f.content.toLowerCase().includes(lowerQuery) ||
        f.tags.some((t) => t.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Update context file
   */
  updateContextFile(fileId: string, updates: Partial<ContextFile>): void {
    const file = this.contextFiles.get(fileId);
    if (!file) {
      throw new Error(`Context file not found: ${fileId}`);
    }

    Object.assign(file, updates, { updatedAt: Date.now() });
    console.log(`[v0] Context file updated: ${fileId}`);
    this.triggerCallback('context_file_updated', file);
  }

  /**
   * Delete context file
   */
  deleteContextFile(fileId: string): void {
    this.contextFiles.delete(fileId);
    console.log(`[v0] Context file deleted: ${fileId}`);
    this.triggerCallback('context_file_deleted', { fileId });
  }

  /**
   * Get context injection history
   */
  getInjectionHistory(agentId?: string, limit: number = 100): ContextInjection[] {
    let history = this.injectionHistory;

    if (agentId) {
      history = history.filter((i) => i.agentId === agentId);
    }

    return history.slice(-limit);
  }

  /**
   * Get context file usage statistics
   */
  getUsageStatistics(): {
    totalFiles: number;
    totalInjections: number;
    filesByType: Record<string, number>;
    mostUsed: Array<{ name: string; usageCount: number }>;
    averageTokensPerInjection: number;
  } {
    const filesByType: Record<string, number> = {};

    Array.from(this.contextFiles.values()).forEach((f) => {
      filesByType[f.type] = (filesByType[f.type] || 0) + 1;
    });

    const mostUsed = Array.from(this.contextFiles.values())
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5)
      .map((f) => ({ name: f.name, usageCount: f.usageCount }));

    const avgTokens =
      this.injectionHistory.length > 0
        ? this.injectionHistory.reduce((sum, i) => sum + i.totalTokens, 0) /
          this.injectionHistory.length
        : 0;

    return {
      totalFiles: this.contextFiles.size,
      totalInjections: this.injectionHistory.length,
      filesByType,
      mostUsed,
      averageTokensPerInjection: avgTokens,
    };
  }

  /**
   * Create context from template
   */
  createContextFromTemplate(
    name: string,
    type: ContextFile['type'],
    template: 'technical' | 'business' | 'creative' | 'support'
  ): ContextFile {
    const templates = {
      technical: `# Technical Guidelines
- Code style: Consistent with project standards
- Performance: Optimize for <100ms response times
- Security: Follow OWASP top 10
- Testing: Maintain >80% code coverage
- Documentation: Update inline comments and API docs`,

      business: `# Business Guidelines
- Align with company vision and mission
- Maintain professional communication
- Follow data privacy regulations (GDPR, CCPA)
- Document all decisions and trade-offs
- Consider ROI and business metrics`,

      creative: `# Creative Guidelines
- Maintain brand voice and personality
- Use clear, engaging language
- Include relevant examples and use cases
- Encourage innovation within scope
- Provide detailed explanations`,

      support: `# Support Guidelines
- Prioritize user satisfaction
- Provide clear, helpful responses
- Document common issues and solutions
- Follow escalation procedures
- Maintain empathy and professionalism`,
    };

    const content = templates[template];
    return this.createContextFile(name, type, content, ['template', template]);
  }

  /**
   * Export context profile
   */
  exportContextProfile(profileId: string): string {
    const profile = this.contextProfiles.get(profileId);
    if (!profile) {
      throw new Error(`Profile not found: ${profileId}`);
    }

    return JSON.stringify(profile, null, 2);
  }

  /**
   * Import context profile
   */
  importContextProfile(jsonStr: string): ContextProfile {
    const profileData = JSON.parse(jsonStr);
    const profile: ContextProfile = {
      ...profileData,
      id: `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.contextProfiles.set(profile.id, profile);
    console.log(`[v0] Context profile imported: ${profile.id}`);
    return profile;
  }

  /**
   * Register callback
   */
  onContextEvent(event: string, callback: (data: unknown) => void): void {
    if (!this.contextCallbacks.has(event)) {
      this.contextCallbacks.set(event, []);
    }
    this.contextCallbacks.get(event)!.push(callback);
  }

  /**
   * Trigger callback
   */
  private triggerCallback(event: string, data: unknown): void {
    const callbacks = this.contextCallbacks.get(event) || [];
    callbacks.forEach((cb) => cb(data));
  }

  /**
   * Get all context profiles
   */
  getAllContextProfiles(): ContextProfile[] {
    return Array.from(this.contextProfiles.values());
  }

  /**
   * Merge multiple context profiles
   */
  mergeContextProfiles(profileIds: string[], name: string): ContextProfile {
    const mergedFileIds = new Set<string>();

    profileIds.forEach((id) => {
      const profile = this.contextProfiles.get(id);
      if (profile) {
        profile.contextFiles.forEach((fileId) => mergedFileIds.add(fileId));
      }
    });

    return this.createContextProfile(
      name,
      'Merged context profile',
      Array.from(mergedFileIds)
    );
  }
}

export const contextFilesSystem = new ContextFilesSystem();
