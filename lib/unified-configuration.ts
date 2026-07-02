/**
 * Unified Configuration System
 * Centralized config for all agent systems, providers, models, and options
 */

import { AlwaysOnConfig } from './always-on-executor';
import { PlatformConfig, MessagePlatform } from './messaging-gateway';

export interface AgentSystemConfig {
  // Core agent settings
  maxAgents: number;
  maxConcurrentExecutions: number;
  defaultTimeout: number;
  defaultModel: string;

  // Execution settings
  alwaysOn: boolean;
  autoRestart: boolean;
  healthCheckInterval: number;

  // Memory settings
  enableMemory: boolean;
  maxMemoryTokens: number;
  memoryCacheSize: number;

  // Tool settings
  enableSandboxing: boolean;
  toolExecutionTimeout: number;
  maxToolsPerAgent: number;

  // Skills system
  enableSkillsSystem: boolean;
  autoLearnSkills: boolean;

  // Context system
  enableContextFiles: boolean;
  maxContextTokens: number;

  // Multi-agent orchestration
  enableOrchestration: boolean;
  maxTeamSize: number;

  // Messaging gateway
  messagingEnabled: boolean;
  messagingPlatforms: MessagePlatform[];

  // Analytics and logging
  enableAnalytics: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  retentionDays: number;
}

export interface ProvidersConfig {
  llm: {
    defaultProvider: string;
    providers: Record<
      string,
      {
        apiKey?: string;
        baseUrl?: string;
        models: string[];
        rateLimit?: number;
      }
    >;
    models: Record<
      string,
      {
        name: string;
        provider: string;
        contextWindow: number;
        costPer1kTokens: number;
      }
    >;
  };

  embeddings: {
    provider: string;
    apiKey?: string;
    model: string;
    dimension: number;
  };

  vectorStore: {
    type: 'pinecone' | 'weaviate' | 'milvus' | 'local';
    config: Record<string, unknown>;
  };

  cache: {
    type: 'redis' | 'memory' | 'file';
    config: Record<string, unknown>;
  };

  database: {
    type: 'postgres' | 'mongodb' | 'sqlite';
    connectionString: string;
    maxConnections: number;
  };
}

export interface SecurityConfig {
  enableRLS: boolean; // Row-level security
  apiKeyRotation: boolean;
  rotationInterval: number; // days
  encryptionAlgorithm: 'AES-256' | 'ChaCha20';
  auditLogging: boolean;
  rateLimitByUser: number; // requests per minute
  rateLimitByAgent: number; // requests per minute
  permissionsModel: 'rbac' | 'abac'; // Role-based or Attribute-based
}

export interface MobileConfig {
  enabled: boolean;
  platforms: ('ios' | 'android')[];
  minVersion: string;
  features: {
    faceCapture: boolean;
    voiceCloning: boolean;
    avatarAnimation: boolean;
    pushNotifications: boolean;
  };
}

class UnifiedConfigurationSystem {
  private agentSystemConfig: AgentSystemConfig;
  private providersConfig: ProvidersConfig;
  private securityConfig: SecurityConfig;
  private mobileConfig: MobileConfig;
  private messagingConfigs: Map<MessagePlatform, PlatformConfig> = new Map();
  private customConfigs: Map<string, unknown> = new Map();
  private configHistory: Array<{ timestamp: number; config: unknown; changed: string[] }> = [];

  constructor() {
    this.agentSystemConfig = this.getDefaultAgentSystemConfig();
    this.providersConfig = this.getDefaultProvidersConfig();
    this.securityConfig = this.getDefaultSecurityConfig();
    this.mobileConfig = this.getDefaultMobileConfig();
  }

  /**
   * Get default agent system configuration
   */
  private getDefaultAgentSystemConfig(): AgentSystemConfig {
    return {
      maxAgents: 100,
      maxConcurrentExecutions: 10,
      defaultTimeout: 30000,
      defaultModel: 'gpt-4o',
      alwaysOn: false,
      autoRestart: true,
      healthCheckInterval: 30000,
      enableMemory: true,
      maxMemoryTokens: 100000,
      memoryCacheSize: 1000,
      enableSandboxing: true,
      toolExecutionTimeout: 30000,
      maxToolsPerAgent: 50,
      enableSkillsSystem: true,
      autoLearnSkills: true,
      enableContextFiles: true,
      maxContextTokens: 8000,
      enableOrchestration: true,
      maxTeamSize: 20,
      messagingEnabled: true,
      messagingPlatforms: ['telegram', 'slack', 'discord'],
      enableAnalytics: true,
      logLevel: 'info',
      retentionDays: 30,
    };
  }

  /**
   * Get default providers configuration
   */
  private getDefaultProvidersConfig(): ProvidersConfig {
    return {
      llm: {
        defaultProvider: 'openai',
        providers: {
          openai: {
            models: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
            rateLimit: 3500,
          },
          anthropic: {
            models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'],
            rateLimit: 2000,
          },
          google: {
            models: ['gemini-2.0-flash', 'gemini-1.5-pro'],
            rateLimit: 4000,
          },
        },
        models: {
          'gpt-4o': {
            name: 'GPT-4 Optimized',
            provider: 'openai',
            contextWindow: 128000,
            costPer1kTokens: 0.03,
          },
          'claude-3-opus': {
            name: 'Claude 3 Opus',
            provider: 'anthropic',
            contextWindow: 200000,
            costPer1kTokens: 0.015,
          },
          'gemini-2.0-flash': {
            name: 'Gemini 2.0 Flash',
            provider: 'google',
            contextWindow: 1000000,
            costPer1kTokens: 0.002,
          },
        },
      },
      embeddings: {
        provider: 'openai',
        model: 'text-embedding-3-large',
        dimension: 3072,
      },
      vectorStore: {
        type: 'pinecone',
        config: {},
      },
      cache: {
        type: 'redis',
        config: {
          ttl: 3600,
          maxSize: '1gb',
        },
      },
      database: {
        type: 'postgres',
        connectionString: process.env.DATABASE_URL || '',
        maxConnections: 20,
      },
    };
  }

  /**
   * Get default security configuration
   */
  private getDefaultSecurityConfig(): SecurityConfig {
    return {
      enableRLS: true,
      apiKeyRotation: true,
      rotationInterval: 90,
      encryptionAlgorithm: 'AES-256',
      auditLogging: true,
      rateLimitByUser: 100,
      rateLimitByAgent: 500,
      permissionsModel: 'rbac',
    };
  }

  /**
   * Get default mobile configuration
   */
  private getDefaultMobileConfig(): MobileConfig {
    return {
      enabled: true,
      platforms: ['ios', 'android'],
      minVersion: '12.0',
      features: {
        faceCapture: true,
        voiceCloning: true,
        avatarAnimation: true,
        pushNotifications: true,
      },
    };
  }

  /**
   * Update agent system configuration
   */
  updateAgentSystemConfig(updates: Partial<AgentSystemConfig>): void {
    const before = { ...this.agentSystemConfig };
    Object.assign(this.agentSystemConfig, updates);

    const changed = Object.keys(updates);
    this.recordConfigChange('agent-system', before, changed);

    console.log(`[v0] Agent system config updated: ${changed.join(', ')}`);
  }

  /**
   * Update providers configuration
   */
  updateProvidersConfig(updates: Partial<ProvidersConfig>): void {
    const before = { ...this.providersConfig };
    Object.assign(this.providersConfig, updates);

    const changed = Object.keys(updates);
    this.recordConfigChange('providers', before, changed);

    console.log(`[v0] Providers config updated: ${changed.join(', ')}`);
  }

  /**
   * Configure messaging platform
   */
  configureMessagingPlatform(platform: MessagePlatform, config: PlatformConfig): void {
    this.messagingConfigs.set(platform, config);
    console.log(`[v0] Messaging platform configured: ${platform}`);
  }

  /**
   * Set custom configuration
   */
  setCustomConfig(key: string, value: unknown): void {
    this.customConfigs.set(key, value);
    console.log(`[v0] Custom configuration set: ${key}`);
  }

  /**
   * Get custom configuration
   */
  getCustomConfig(key: string): unknown {
    return this.customConfigs.get(key);
  }

  /**
   * Record configuration change
   */
  private recordConfigChange(configType: string, before: unknown, changed: string[]): void {
    this.configHistory.push({
      timestamp: Date.now(),
      config: configType,
      changed,
    });

    // Keep history size manageable
    if (this.configHistory.length > 1000) {
      this.configHistory = this.configHistory.slice(-500);
    }
  }

  /**
   * Get configuration history
   */
  getConfigurationHistory(limit: number = 50): typeof this.configHistory {
    return this.configHistory.slice(-limit);
  }

  /**
   * Export full configuration
   */
  exportConfiguration(): string {
    const fullConfig = {
      agentSystem: this.agentSystemConfig,
      providers: this.providersConfig,
      security: this.securityConfig,
      mobile: this.mobileConfig,
      messaging: Object.fromEntries(this.messagingConfigs),
      custom: Object.fromEntries(this.customConfigs),
    };

    return JSON.stringify(fullConfig, null, 2);
  }

  /**
   * Import configuration
   */
  importConfiguration(jsonStr: string): void {
    try {
      const config = JSON.parse(jsonStr);

      if (config.agentSystem) {
        this.updateAgentSystemConfig(config.agentSystem);
      }
      if (config.providers) {
        this.updateProvidersConfig(config.providers);
      }
      if (config.security) {
        Object.assign(this.securityConfig, config.security);
      }
      if (config.mobile) {
        Object.assign(this.mobileConfig, config.mobile);
      }

      console.log('[v0] Configuration imported successfully');
    } catch (error) {
      console.error('[v0] Failed to import configuration:', error);
      throw error;
    }
  }

  /**
   * Validate configuration
   */
  validateConfiguration(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate agent system config
    if (this.agentSystemConfig.maxAgents < 1) {
      errors.push('maxAgents must be >= 1');
    }

    if (this.agentSystemConfig.defaultTimeout < 1000) {
      errors.push('defaultTimeout must be >= 1000ms');
    }

    // Validate providers config
    if (!this.providersConfig.llm.defaultProvider) {
      errors.push('LLM provider must be specified');
    }

    // Validate security config
    if (this.securityConfig.rotationInterval < 1) {
      errors.push('API key rotation interval must be >= 1 day');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Reset to defaults
   */
  resetToDefaults(): void {
    this.agentSystemConfig = this.getDefaultAgentSystemConfig();
    this.providersConfig = this.getDefaultProvidersConfig();
    this.securityConfig = this.getDefaultSecurityConfig();
    this.mobileConfig = this.getDefaultMobileConfig();
    this.messagingConfigs.clear();
    this.customConfigs.clear();

    console.log('[v0] Configuration reset to defaults');
  }

  /**
   * Get getter methods for each config
   */
  getAgentSystemConfig(): AgentSystemConfig {
    return { ...this.agentSystemConfig };
  }

  getProvidersConfig(): ProvidersConfig {
    return JSON.parse(JSON.stringify(this.providersConfig));
  }

  getSecurityConfig(): SecurityConfig {
    return { ...this.securityConfig };
  }

  getMobileConfig(): MobileConfig {
    return { ...this.mobileConfig };
  }

  getMessagingConfig(platform: MessagePlatform): PlatformConfig | undefined {
    return this.messagingConfigs.get(platform);
  }

  /**
   * Generate configuration report
   */
  generateConfigReport(): string {
    const report = `
=== Unified Configuration Report ===

Agent System Configuration:
- Max Agents: ${this.agentSystemConfig.maxAgents}
- Max Concurrent Executions: ${this.agentSystemConfig.maxConcurrentExecutions}
- Default Timeout: ${this.agentSystemConfig.defaultTimeout}ms
- Always-On Execution: ${this.agentSystemConfig.alwaysOn}
- Sandboxing Enabled: ${this.agentSystemConfig.enableSandboxing}

Providers Configuration:
- Default LLM Provider: ${this.providersConfig.llm.defaultProvider}
- Configured Providers: ${Object.keys(this.providersConfig.llm.providers).join(', ')}
- Database Type: ${this.providersConfig.database.type}
- Cache Type: ${this.providersConfig.cache.type}

Security Configuration:
- Row-Level Security: ${this.securityConfig.enableRLS}
- API Key Rotation: ${this.securityConfig.apiKeyRotation}
- Audit Logging: ${this.securityConfig.auditLogging}
- Permissions Model: ${this.securityConfig.permissionsModel}

Mobile Configuration:
- Enabled: ${this.mobileConfig.enabled}
- Platforms: ${this.mobileConfig.platforms.join(', ')}
- Features: ${Object.entries(this.mobileConfig.features)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(', ')}

Messaging Platforms: ${Array.from(this.messagingConfigs.keys()).join(', ') || 'None'}

Configuration History: ${this.configHistory.length} changes
Last Updated: ${this.configHistory[this.configHistory.length - 1]?.timestamp || 'Never'}
    `;

    return report;
  }
}

export const unifiedConfigurationSystem = new UnifiedConfigurationSystem();
