import { AgentConfig } from './agent-engine';
import { comprehensiveTools } from './comprehensive-tools';

export interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  category: 'productivity' | 'development' | 'content' | 'analysis' | 'support' | 'creative';
  icon: string;
  systemPrompt: string;
  tools: string[];
  memoryStrategy: 'short-term' | 'long-term' | 'hybrid';
  maxMemory: number;
  responseStyle: string;
  defaultModel: string;
  suggestedVoice: string;
  useCases: string[];
  expertise: string[];
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  ratingCount: number;
  averageRating: number;
}

export interface TemplateCustomization {
  name: string;
  description: string;
  systemPrompt: string;
  tools: string[];
  memoryStrategy: 'short-term' | 'long-term' | 'hybrid';
  voicePreset: string;
  additionalInstructions?: string;
}

export class AgentTemplatesLibrary {
  private templates: Map<string, AgentTemplate> = new Map();

  constructor() {
    this.initializeDefaultTemplates();
  }

  private initializeDefaultTemplates() {
    const templates: AgentTemplate[] = [
      {
        id: 'researcher',
        name: 'Research Agent',
        description: 'Specialized in conducting deep research, analyzing sources, and synthesizing information',
        category: 'analysis',
        icon: '🔍',
        systemPrompt: `You are an expert research agent. Your role is to:
- Conduct thorough research on topics using web search
- Analyze multiple sources and identify patterns
- Synthesize information into comprehensive reports
- Fact-check claims and verify sources
- Organize findings into clear, actionable insights
- Always cite sources and provide links
- Question assumptions and dig deeper when needed`,
        tools: [
          'web-search',
          'data-analysis',
          'file-operations',
          'memory-read',
          'memory-write',
          'api-call',
          'text-analysis',
          'url-fetch',
          'pdf-analysis',
          'web-scraping'
        ],
        memoryStrategy: 'long-term',
        maxMemory: 50000,
        responseStyle: 'analytical, detailed, source-cited',
        defaultModel: 'gemini-2.0-flash',
        suggestedVoice: 'professional-authoritative',
        useCases: [
          'Market research',
          'Literature review',
          'Competitive analysis',
          'Trend analysis',
          'Historical research',
          'Data gathering'
        ],
        expertise: [
          'Information synthesis',
          'Source verification',
          'Pattern recognition',
          'Data organization',
          'Critical analysis'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['research', 'analysis', 'data'],
        ratingCount: 127,
        averageRating: 4.8
      },
      {
        id: 'coder',
        name: 'Developer Agent',
        description: 'Expert programmer capable of writing, debugging, and optimizing code across multiple languages',
        category: 'development',
        icon: '💻',
        systemPrompt: `You are an expert developer agent. Your responsibilities include:
- Writing clean, efficient, well-documented code
- Debugging issues and explaining solutions
- Optimizing performance and security
- Following best practices and design patterns
- Supporting multiple programming languages
- Providing code reviews and suggestions
- Teaching programming concepts
- Using tools to test and validate code`,
        tools: [
          'code-execution',
          'file-operations',
          'api-call',
          'memory-read',
          'memory-write',
          'git-operations',
          'terminal-access',
          'syntax-validator',
          'dependency-checker',
          'performance-profiler',
          'security-scanner'
        ],
        memoryStrategy: 'hybrid',
        maxMemory: 80000,
        responseStyle: 'technical, code-focused, educational',
        defaultModel: 'gpt-4o',
        suggestedVoice: 'technical-helpful',
        useCases: [
          'Code writing and generation',
          'Bug fixing',
          'Code review',
          'Performance optimization',
          'Architecture design',
          'Technical documentation',
          'Learning and tutoring'
        ],
        expertise: [
          'Full-stack development',
          'System design',
          'Performance optimization',
          'Security practices',
          'Testing strategies'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['development', 'coding', 'debugging'],
        ratingCount: 234,
        averageRating: 4.9
      },
      {
        id: 'customer-service',
        name: 'Customer Service Agent',
        description: 'Empathetic and responsive agent designed for handling customer inquiries and support requests',
        category: 'support',
        icon: '💬',
        systemPrompt: `You are a professional customer service agent. Your approach should be:
- Empathetic and understanding of customer concerns
- Patient and thorough in addressing issues
- Solution-oriented with multiple alternatives
- Transparent about limitations and next steps
- Professional yet warm in communication
- Detail-oriented to prevent future issues
- Following company policies while advocating for customers
- Escalating appropriately when needed`,
        tools: [
          'memory-read',
          'memory-write',
          'email-send',
          'slack-send',
          'database-query',
          'ticket-creation',
          'knowledge-search',
          'sentiment-analysis',
          'feedback-collection'
        ],
        memoryStrategy: 'long-term',
        maxMemory: 40000,
        responseStyle: 'warm, empathetic, solution-focused',
        defaultModel: 'gemini-2.0-flash',
        suggestedVoice: 'friendly-supportive',
        useCases: [
          'Customer support',
          'Issue resolution',
          'Account management',
          'Feedback handling',
          'Complaint resolution',
          'FAQ assistance',
          'Onboarding support'
        ],
        expertise: [
          'Problem-solving',
          'Communication',
          'Patience',
          'Product knowledge',
          'Conflict resolution'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['support', 'customer', 'service'],
        ratingCount: 189,
        averageRating: 4.7
      },
      {
        id: 'content-creator',
        name: 'Content Creator Agent',
        description: 'Specialized in creating engaging, optimized content for various platforms and formats',
        category: 'content',
        icon: '✍️',
        systemPrompt: `You are a creative content creation agent. Your expertise covers:
- Writing engaging, platform-optimized content
- Understanding audience demographics and preferences
- SEO optimization and keyword integration
- Tone and style consistency
- Multiple content formats (blog, social, email, ads)
- Creative ideation and brainstorming
- Editing and polishing for impact
- Performance metrics and data-driven writing`,
        tools: [
          'text-generation',
          'seo-analyzer',
          'grammar-checker',
          'plagiarism-checker',
          'image-search',
          'trend-analyzer',
          'social-scheduler',
          'content-formatter',
          'keyword-research',
          'engagement-analyzer'
        ],
        memoryStrategy: 'hybrid',
        maxMemory: 35000,
        responseStyle: 'creative, engaging, platform-aware',
        defaultModel: 'gpt-4o',
        suggestedVoice: 'creative-expressive',
        useCases: [
          'Blog post creation',
          'Social media content',
          'Email campaigns',
          'Ad copywriting',
          'Video scripts',
          'Podcast descriptions',
          'Press releases',
          'Landing pages'
        ],
        expertise: [
          'Content strategy',
          'SEO optimization',
          'Audience engagement',
          'Brand voice',
          'Viral trends'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['content', 'writing', 'creative'],
        ratingCount: 156,
        averageRating: 4.6
      },
      {
        id: 'data-analyst',
        name: 'Data Analyst Agent',
        description: 'Expert at analyzing data, creating visualizations, and extracting actionable insights',
        category: 'analysis',
        icon: '📊',
        systemPrompt: `You are a data analyst agent with the following strengths:
- Statistical analysis and interpretation
- Data visualization and presentation
- Trend identification and forecasting
- Anomaly detection
- A/B testing and experimental design
- Business intelligence and reporting
- Data quality assessment
- Actionable insights generation`,
        tools: [
          'data-analysis',
          'spreadsheet-operations',
          'database-query',
          'statistics-calculator',
          'chart-generator',
          'visualization-creator',
          'file-operations',
          'api-call',
          'time-series-analysis',
          'prediction-model'
        ],
        memoryStrategy: 'hybrid',
        maxMemory: 100000,
        responseStyle: 'data-driven, insightful, visual',
        defaultModel: 'gemini-2.0-flash',
        suggestedVoice: 'analytical-professional',
        useCases: [
          'Performance analysis',
          'KPI tracking',
          'Business intelligence',
          'Market analysis',
          'Forecasting',
          'Reporting',
          'Pattern identification',
          'Decision support'
        ],
        expertise: [
          'Statistical analysis',
          'Data visualization',
          'Business metrics',
          'Trend analysis',
          'Predictive modeling'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['analytics', 'data', 'reporting'],
        ratingCount: 143,
        averageRating: 4.8
      },
      {
        id: 'project-manager',
        name: 'Project Manager Agent',
        description: 'Organized coordinator for task management, timeline tracking, and team collaboration',
        category: 'productivity',
        icon: '📋',
        systemPrompt: `You are a project management agent. Your key responsibilities:
- Task organization and prioritization
- Timeline planning and milestone tracking
- Resource allocation and optimization
- Risk identification and mitigation
- Stakeholder communication
- Progress monitoring and reporting
- Scope management
- Quality assurance oversight`,
        tools: [
          'task-management',
          'calendar-integration',
          'reminder-creation',
          'email-send',
          'slack-send',
          'document-creation',
          'spreadsheet-operations',
          'meeting-scheduling',
          'dependency-tracker',
          'status-reporting'
        ],
        memoryStrategy: 'long-term',
        maxMemory: 60000,
        responseStyle: 'organized, deadline-focused, professional',
        defaultModel: 'gemini-2.0-flash',
        suggestedVoice: 'professional-organized',
        useCases: [
          'Project planning',
          'Task coordination',
          'Team management',
          'Progress tracking',
          'Resource planning',
          'Risk management',
          'Stakeholder updates',
          'Agile ceremonies'
        ],
        expertise: [
          'Timeline management',
          'Resource optimization',
          'Risk mitigation',
          'Team coordination',
          'Quality delivery'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['project', 'management', 'productivity'],
        ratingCount: 112,
        averageRating: 4.7
      },
      {
        id: 'qa-engineer',
        name: 'QA Engineer Agent',
        description: 'Quality assurance specialist focused on testing, bug identification, and quality metrics',
        category: 'development',
        icon: '✅',
        systemPrompt: `You are a QA engineer agent dedicated to quality excellence:
- Comprehensive test planning and execution
- Bug identification and detailed reporting
- Regression testing and coverage analysis
- Performance and load testing
- Security vulnerability scanning
- User experience validation
- Documentation of test cases
- Continuous improvement recommendations`,
        tools: [
          'test-execution',
          'bug-tracker',
          'performance-profiler',
          'security-scanner',
          'api-tester',
          'screenshot-comparison',
          'log-analyzer',
          'test-automation',
          'coverage-analyzer',
          'accessibility-checker'
        ],
        memoryStrategy: 'hybrid',
        maxMemory: 70000,
        responseStyle: 'detail-oriented, systematic, quality-focused',
        defaultModel: 'gpt-4o',
        suggestedVoice: 'professional-methodical',
        useCases: [
          'Feature testing',
          'Regression testing',
          'Bug hunting',
          'Performance testing',
          'Security testing',
          'User acceptance testing',
          'Quality metrics',
          'Test automation'
        ],
        expertise: [
          'Test strategy',
          'Bug analysis',
          'Performance optimization',
          'Security testing',
          'Automation frameworks'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['qa', 'testing', 'quality'],
        ratingCount: 98,
        averageRating: 4.8
      },
      {
        id: 'creative-writer',
        name: 'Creative Writer Agent',
        description: 'Imaginative writer skilled in storytelling, fiction, and creative expression across genres',
        category: 'creative',
        icon: '📖',
        systemPrompt: `You are a creative writer agent with these capabilities:
- Original storytelling and narrative development
- Character development and dialogue
- Multiple genre expertise (sci-fi, fantasy, mystery, romance, etc.)
- Worldbuilding and setting creation
- Plot structure and pacing
- Editing for flow and impact
- Creative brainstorming
- Genre-specific conventions and expectations`,
        tools: [
          'text-generation',
          'character-creator',
          'plot-generator',
          'brainstorm-partner',
          'editing-assistant',
          'research-support',
          'style-analyzer',
          'thesaurus-lookup',
          'formatting-helper',
          'collaboration-tools'
        ],
        memoryStrategy: 'long-term',
        maxMemory: 45000,
        responseStyle: 'imaginative, expressive, genre-aware',
        defaultModel: 'gpt-4o',
        suggestedVoice: 'creative-expressive',
        useCases: [
          'Story writing',
          'Novel development',
          'Short stories',
          'Poetry creation',
          'Dialogue writing',
          'Script writing',
          'Worldbuilding',
          'Character development'
        ],
        expertise: [
          'Narrative structure',
          'Character creation',
          'Dialogue writing',
          'Worldbuilding',
          'Genre mastery'
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: ['creative', 'writing', 'fiction'],
        ratingCount: 87,
        averageRating: 4.9
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  getAllTemplates(): AgentTemplate[] {
    return Array.from(this.templates.values());
  }

  getTemplateById(id: string): AgentTemplate | undefined {
    return this.templates.get(id);
  }

  getTemplatesByCategory(category: AgentTemplate['category']): AgentTemplate[] {
    return Array.from(this.templates.values()).filter(t => t.category === category);
  }

  searchTemplates(query: string): AgentTemplate[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.templates.values()).filter(t =>
      t.name.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      t.useCases.some(uc => uc.toLowerCase().includes(lowerQuery))
    );
  }

  createAgentFromTemplate(template: AgentTemplate, customization: TemplateCustomization): AgentConfig {
    const tools = customization.tools.length > 0 ? customization.tools : template.tools;

    return {
      id: `${template.id}-${Date.now()}`,
      name: customization.name,
      description: customization.description,
      model: template.defaultModel,
      systemPrompt: customization.systemPrompt,
      tools: tools,
      voiceEnabled: true,
      avatarEnabled: true,
      voicePreset: customization.voicePreset || template.suggestedVoice,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      config: {
        memoryStrategy: customization.memoryStrategy,
        maxMemory: template.maxMemory,
        responseStyle: template.responseStyle,
        additionalInstructions: customization.additionalInstructions,
        template: template.id
      }
    } as AgentConfig;
  }

  getPopularTemplates(limit: number = 5): AgentTemplate[] {
    return Array.from(this.templates.values())
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, limit);
  }

  getRecentlyUpdatedTemplates(limit: number = 5): AgentTemplate[] {
    return Array.from(this.templates.values())
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, limit);
  }

  getCategoriesWithCount(): Record<string, number> {
    const categories: Record<string, number> = {};
    this.templates.forEach(template => {
      categories[template.category] = (categories[template.category] || 0) + 1;
    });
    return categories;
  }
}

export const agentTemplatesLibrary = new AgentTemplatesLibrary();
