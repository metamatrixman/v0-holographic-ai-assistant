/**
 * Skills System - Procedural Memory, Learning, and GitHub Integration
 * Enables agents to acquire, learn, and share skills
 */

export interface Skill {
  id: string;
  name: string;
  description: string;
  version: string;
  category: string;
  tags: string[];
  procedure: string; // Step-by-step instructions or code
  prerequisites?: string[]; // Required skills or tools
  successCriteria?: string[];
  examples?: Array<{ input: unknown; output: unknown }>;
  metadata?: {
    author?: string;
    license?: string;
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
    timeToLearn?: number; // minutes
    usageCount?: number;
    rating?: number; // 1-5
  };
  createdAt: number;
  updatedAt: number;
}

export interface SkillLearningContext {
  agentId: string;
  skillId: string;
  learnedAt: number;
  mastery: number; // 0-100
  practiceCount: number;
  successRate: number; // 0-1
  lastUsed?: number;
}

export interface GithubSkillSource {
  owner: string;
  repo: string;
  path: string;
  ref?: string; // branch or tag
}

class SkillsSystem {
  private skills: Map<string, Skill> = new Map();
  private learningContexts: Map<string, SkillLearningContext[]> = new Map();
  private skillLibrary: Map<string, Skill[]> = new Map(); // Organized by category
  private importedSkills: Map<string, GithubSkillSource> = new Map();
  private skillCallbacks: Map<string, Function[]> = new Map();

  /**
   * Register a new skill
   */
  registerSkill(skill: Skill): void {
    this.skills.set(skill.id, skill);

    // Organize by category
    if (!this.skillLibrary.has(skill.category)) {
      this.skillLibrary.set(skill.category, []);
    }
    this.skillLibrary.get(skill.category)!.push(skill);

    console.log(`[v0] Skill registered: ${skill.id} (${skill.name})`);
    this.triggerCallback('skill_registered', skill);
  }

  /**
   * Import skill from GitHub repository
   */
  async importSkillFromGithub(
    source: GithubSkillSource,
    skillId: string
  ): Promise<Skill> {
    console.log(
      `[v0] Importing skill from GitHub: ${source.owner}/${source.repo}/${source.path}`
    );

    try {
      // Fetch skill definition from GitHub
      const skillDef = await this.fetchSkillFromGithub(source);

      // Register the skill
      const skill: Skill = {
        id: skillId,
        ...skillDef,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      this.registerSkill(skill);
      this.importedSkills.set(skillId, source);
      this.triggerCallback('skill_imported', { skill, source });

      return skill;
    } catch (error) {
      console.error(`[v0] Failed to import skill from GitHub:`, error);
      throw error;
    }
  }

  /**
   * Fetch skill definition from GitHub
   */
  private async fetchSkillFromGithub(source: GithubSkillSource): Promise<Partial<Skill>> {
    const ref = source.ref || 'main';
    const url =
      `https://raw.githubusercontent.com/${source.owner}/${source.repo}/${ref}/${source.path}`;

    console.log(`[v0] Fetching from: ${url}`);

    // In production, use actual fetch
    return {
      name: 'GitHub Skill',
      description: 'Imported from GitHub',
      version: '1.0.0',
      category: 'imported',
      tags: ['github', 'imported'],
      procedure: 'Step 1: Do X\nStep 2: Do Y\nStep 3: Do Z',
      metadata: {
        author: 'GitHub User',
        license: 'MIT',
      },
    };
  }

  /**
   * Learn a skill for an agent
   */
  async learnSkill(
    agentId: string,
    skillId: string,
    practiceData?: unknown
  ): Promise<SkillLearningContext> {
    const skill = this.skills.get(skillId);
    if (!skill) {
      throw new Error(`Skill not found: ${skillId}`);
    }

    console.log(`[v0] Agent ${agentId} learning skill: ${skillId}`);

    // Check prerequisites
    if (skill.prerequisites && skill.prerequisites.length > 0) {
      const agentSkills = this.getAgentSkills(agentId);
      for (const prereq of skill.prerequisites) {
        if (!agentSkills.find((s) => s.skillId === prereq)) {
          throw new Error(`Missing prerequisite skill: ${prereq}`);
        }
      }
    }

    // Create learning context
    const learningContext: SkillLearningContext = {
      agentId,
      skillId,
      learnedAt: Date.now(),
      mastery: 0,
      practiceCount: 0,
      successRate: 0,
    };

    if (!this.learningContexts.has(agentId)) {
      this.learningContexts.set(agentId, []);
    }
    this.learningContexts.get(agentId)!.push(learningContext);

    // Practice the skill
    await this.practiceSkill(agentId, skillId, 5);

    this.triggerCallback('skill_learned', { agentId, skillId, mastery: learningContext.mastery });

    return learningContext;
  }

  /**
   * Practice a skill to improve mastery
   */
  async practiceSkill(agentId: string, skillId: string, iterations: number = 1): Promise<void> {
    const skill = this.skills.get(skillId);
    if (!skill) throw new Error(`Skill not found: ${skillId}`);

    const contexts = this.learningContexts.get(agentId) || [];
    const context = contexts.find((c) => c.skillId === skillId);

    if (!context) {
      throw new Error(`Agent has not learned skill: ${skillId}`);
    }

    console.log(`[v0] Agent ${agentId} practicing skill ${skillId} for ${iterations} iterations`);

    for (let i = 0; i < iterations; i++) {
      try {
        // Simulate skill practice
        await this.executeSkill(agentId, skill);

        context.practiceCount++;
        context.successRate = Math.min(1, context.successRate + 0.15);
        context.mastery = Math.min(100, context.practiceCount * 20 * context.successRate);
        context.lastUsed = Date.now();

        console.log(
          `[v0] Practice ${i + 1}/${iterations}: Mastery now ${context.mastery.toFixed(1)}%`
        );
      } catch (error) {
        context.successRate = Math.max(0, context.successRate - 0.1);
        console.warn(`[v0] Practice attempt failed, success rate reduced`);
      }
    }

    this.triggerCallback('skill_practiced', {
      agentId,
      skillId,
      newMastery: context.mastery,
    });
  }

  /**
   * Execute a skill
   */
  private async executeSkill(agentId: string, skill: Skill): Promise<unknown> {
    console.log(`[v0] Executing skill: ${skill.name}`);

    // Parse and execute the procedure
    // In a real system, this would interpret the skill procedure
    // and execute it step by step

    return {
      skillId: skill.id,
      agentId,
      success: true,
      result: `Skill ${skill.name} executed successfully`,
    };
  }

  /**
   * Get all skills for an agent
   */
  getAgentSkills(agentId: string): SkillLearningContext[] {
    return this.learningContexts.get(agentId) || [];
  }

  /**
   * Get skills by category
   */
  getSkillsByCategory(category: string): Skill[] {
    return this.skillLibrary.get(category) || [];
  }

  /**
   * Get all available skills
   */
  getAllSkills(): Skill[] {
    return Array.from(this.skills.values());
  }

  /**
   * Get skill details
   */
  getSkill(skillId: string): Skill | undefined {
    return this.skills.get(skillId);
  }

  /**
   * Get agent mastery for specific skill
   */
  getSkillMastery(agentId: string, skillId: string): number {
    const contexts = this.learningContexts.get(agentId) || [];
    const context = contexts.find((c) => c.skillId === skillId);
    return context?.mastery || 0;
  }

  /**
   * Create skill from natural language instruction
   */
  async createSkillFromInstructions(
    name: string,
    instructions: string,
    category: string
  ): Promise<Skill> {
    const skill: Skill = {
      id: `skill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: instructions.substring(0, 200),
      version: '1.0.0',
      category,
      tags: [category],
      procedure: instructions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.registerSkill(skill);
    this.triggerCallback('skill_created', skill);

    return skill;
  }

  /**
   * Export skill to shareable format
   */
  exportSkill(skillId: string): string {
    const skill = this.skills.get(skillId);
    if (!skill) throw new Error(`Skill not found: ${skillId}`);

    return JSON.stringify(skill, null, 2);
  }

  /**
   * Import skill from JSON
   */
  importSkillFromJson(jsonStr: string): Skill {
    const skillData = JSON.parse(jsonStr);
    const skill: Skill = {
      ...skillData,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.registerSkill(skill);
    return skill;
  }

  /**
   * Get skill recommendations for agent
   */
  getSkillRecommendations(agentId: string, limit: number = 5): Skill[] {
    const agentSkills = this.getAgentSkills(agentId);
    const learnedSkillIds = new Set(agentSkills.map((s) => s.skillId));

    // Recommend skills based on learned categories and mastery
    const recommendations = Array.from(this.skills.values())
      .filter((skill) => !learnedSkillIds.has(skill.id))
      .sort((a, b) => {
        const aScore = this.calculateSkillScore(a, agentId);
        const bScore = this.calculateSkillScore(b, agentId);
        return bScore - aScore;
      })
      .slice(0, limit);

    return recommendations;
  }

  /**
   * Calculate skill relevance score
   */
  private calculateSkillScore(skill: Skill, agentId: string): number {
    let score = 0;

    // Check if agent has mastered related skills
    const agentSkills = this.getAgentSkills(agentId);
    skill.prerequisites?.forEach((prereqId) => {
      const learnedPrereq = agentSkills.find((s) => s.skillId === prereqId);
      if (learnedPrereq) {
        score += learnedPrereq.mastery / 100;
      }
    });

    // Factor in skill difficulty and rating
    const difficulty = skill.metadata?.difficulty === 'beginner' ? 3 : 
                      skill.metadata?.difficulty === 'intermediate' ? 2 : 1;
    const rating = skill.metadata?.rating || 3;

    score = (score + rating) * difficulty;

    return score;
  }

  /**
   * Unlearn skill (reset mastery)
   */
  unlearnSkill(agentId: string, skillId: string): void {
    const contexts = this.learningContexts.get(agentId);
    if (contexts) {
      const index = contexts.findIndex((c) => c.skillId === skillId);
      if (index !== -1) {
        contexts.splice(index, 1);
        console.log(`[v0] Agent ${agentId} unlearned skill: ${skillId}`);
        this.triggerCallback('skill_unlearned', { agentId, skillId });
      }
    }
  }

  /**
   * Register callback
   */
  onSkillEvent(event: string, callback: (data: unknown) => void): void {
    if (!this.skillCallbacks.has(event)) {
      this.skillCallbacks.set(event, []);
    }
    this.skillCallbacks.get(event)!.push(callback);
  }

  /**
   * Trigger callback
   */
  private triggerCallback(event: string, data: unknown): void {
    const callbacks = this.skillCallbacks.get(event) || [];
    callbacks.forEach((cb) => cb(data));
  }

  /**
   * Get skill statistics
   */
  getSkillStatistics(): {
    totalSkills: number;
    skillsByCategory: Record<string, number>;
    importedSkills: number;
    averageRating: number;
  } {
    return {
      totalSkills: this.skills.size,
      skillsByCategory: Object.fromEntries(
        Array.from(this.skillLibrary.entries()).map(([cat, skills]) => [cat, skills.length])
      ),
      importedSkills: this.importedSkills.size,
      averageRating:
        Array.from(this.skills.values()).reduce((sum, s) => sum + (s.metadata?.rating || 0), 0) /
        this.skills.size,
    };
  }
}

export const skillsSystem = new SkillsSystem();
