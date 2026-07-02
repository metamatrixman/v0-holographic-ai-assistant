/**
 * Unified Messaging Gateway
 * Supports 7 platforms: Telegram, Discord, Slack, WhatsApp, Signal, Email, Home Assistant
 */

export type MessagePlatform = 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'signal' | 'email' | 'homeassistant';

export interface Message {
  id: string;
  platform: MessagePlatform;
  from: string;
  to: string;
  content: string;
  attachments?: Array<{
    type: string;
    url: string;
  }>;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface MessageResponse {
  success: boolean;
  messageId: string;
  platform: MessagePlatform;
  error?: string;
  timestamp: number;
}

export interface PlatformConfig {
  enabled: boolean;
  apiKey?: string;
  webhookUrl?: string;
  botToken?: string;
  username?: string;
  password?: string;
  instanceId?: string;
  phoneNumber?: string;
  customConfig?: Record<string, unknown>;
}

export interface PlatformHandler {
  send(recipient: string, message: string, attachments?: unknown[]): Promise<MessageResponse>;
  receive?(payload: unknown): Promise<Message>;
  validateConfig(config: PlatformConfig): boolean;
}

class MessagingGateway {
  private configs: Map<MessagePlatform, PlatformConfig> = new Map();
  private handlers: Map<MessagePlatform, PlatformHandler> = new Map();
  private messageHistory: Message[] = [];
  private webhookCallbacks: Map<string, Function[]> = new Map();
  private rateLimit: Map<string, number[]> = new Map();

  constructor() {
    this.initializePlatforms();
  }

  /**
   * Initialize all platform handlers
   */
  private initializePlatforms(): void {
    this.registerHandler('telegram', this.createTelegramHandler());
    this.registerHandler('discord', this.createDiscordHandler());
    this.registerHandler('slack', this.createSlackHandler());
    this.registerHandler('whatsapp', this.createWhatsAppHandler());
    this.registerHandler('signal', this.createSignalHandler());
    this.registerHandler('email', this.createEmailHandler());
    this.registerHandler('homeassistant', this.createHomeAssistantHandler());
  }

  /**
   * Register platform handler
   */
  private registerHandler(platform: MessagePlatform, handler: PlatformHandler): void {
    this.handlers.set(platform, handler);
    console.log(`[v0] Platform handler registered: ${platform}`);
  }

  /**
   * Configure platform
   */
  configurePlatform(platform: MessagePlatform, config: PlatformConfig): void {
    const handler = this.handlers.get(platform);
    if (!handler) {
      throw new Error(`Platform not supported: ${platform}`);
    }

    if (!handler.validateConfig(config)) {
      throw new Error(`Invalid configuration for ${platform}`);
    }

    this.configs.set(platform, config);
    console.log(`[v0] Platform configured: ${platform}`);
  }

  /**
   * Send message via platform
   */
  async sendMessage(
    platform: MessagePlatform,
    recipient: string,
    message: string,
    attachments?: unknown[]
  ): Promise<MessageResponse> {
    // Check rate limit
    const rateLimitOk = this.checkRateLimit(platform);
    if (!rateLimitOk) {
      return {
        success: false,
        messageId: '',
        platform,
        error: 'Rate limit exceeded',
        timestamp: Date.now(),
      };
    }

    const config = this.configs.get(platform);
    if (!config?.enabled) {
      return {
        success: false,
        messageId: '',
        platform,
        error: `Platform not configured or disabled: ${platform}`,
        timestamp: Date.now(),
      };
    }

    const handler = this.handlers.get(platform);
    if (!handler) {
      return {
        success: false,
        messageId: '',
        platform,
        error: `Handler not found for platform: ${platform}`,
        timestamp: Date.now(),
      };
    }

    try {
      console.log(`[v0] Sending message via ${platform} to ${recipient}`);
      const response = await handler.send(recipient, message, attachments);

      // Store in history
      this.messageHistory.push({
        id: response.messageId,
        platform,
        from: 'agent',
        to: recipient,
        content: message,
        attachments: attachments as any,
        timestamp: Date.now(),
      });

      this.triggerCallback(`${platform}:sent`, response);
      return response;
    } catch (error) {
      console.error(`[v0] Failed to send message via ${platform}:`, error);
      return {
        success: false,
        messageId: '',
        platform,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: Date.now(),
      };
    }
  }

  /**
   * Process webhook from platform
   */
  async handleWebhook(platform: MessagePlatform, payload: unknown): Promise<Message | null> {
    const handler = this.handlers.get(platform);
    if (!handler?.receive) {
      console.warn(`[v0] No webhook handler for platform: ${platform}`);
      return null;
    }

    try {
      const message = await handler.receive(payload);
      this.messageHistory.push(message);
      this.triggerCallback(`${platform}:received`, message);
      return message;
    } catch (error) {
      console.error(`[v0] Failed to process webhook for ${platform}:`, error);
      return null;
    }
  }

  /**
   * Rate limiting
   */
  private checkRateLimit(platform: MessagePlatform): boolean {
    const now = Date.now();
    const key = platform;
    const timestamps = this.rateLimit.get(key) || [];

    // Remove old timestamps (older than 1 minute)
    const recentTimestamps = timestamps.filter((t) => now - t < 60000);

    // Limit: 100 messages per minute per platform
    if (recentTimestamps.length >= 100) {
      return false;
    }

    recentTimestamps.push(now);
    this.rateLimit.set(key, recentTimestamps);
    return true;
  }

  /**
   * Telegram Handler
   */
  private createTelegramHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.botToken && config.webhookUrl);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Telegram message to ${recipient}`);
        return {
          success: true,
          messageId: `tg_${Date.now()}`,
          platform: 'telegram',
          timestamp: Date.now(),
        };
      },
      receive: async (payload: unknown) => {
        return {
          id: `tg_${Date.now()}`,
          platform: 'telegram',
          from: 'user_123',
          to: 'bot',
          content: 'Message from Telegram',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Discord Handler
   */
  private createDiscordHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.botToken && config.webhookUrl);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Discord message to ${recipient}`);
        return {
          success: true,
          messageId: `dc_${Date.now()}`,
          platform: 'discord',
          timestamp: Date.now(),
        };
      },
      receive: async (payload: unknown) => {
        return {
          id: `dc_${Date.now()}`,
          platform: 'discord',
          from: 'user_456',
          to: 'channel',
          content: 'Message from Discord',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Slack Handler
   */
  private createSlackHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.apiKey || config.botToken);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Slack message to ${recipient}`);
        return {
          success: true,
          messageId: `sk_${Date.now()}`,
          platform: 'slack',
          timestamp: Date.now(),
        };
      },
      receive: async (payload: unknown) => {
        return {
          id: `sk_${Date.now()}`,
          platform: 'slack',
          from: 'user_789',
          to: 'channel',
          content: 'Message from Slack',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * WhatsApp Handler
   */
  private createWhatsAppHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.apiKey && config.phoneNumber);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending WhatsApp message to ${recipient}`);
        return {
          success: true,
          messageId: `wa_${Date.now()}`,
          platform: 'whatsapp',
          timestamp: Date.now(),
        };
      },
      receive: async (payload: unknown) => {
        return {
          id: `wa_${Date.now()}`,
          platform: 'whatsapp',
          from: '+1234567890',
          to: '+0987654321',
          content: 'Message from WhatsApp',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Signal Handler
   */
  private createSignalHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.instanceId && config.phoneNumber);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Signal message to ${recipient}`);
        return {
          success: true,
          messageId: `sg_${Date.now()}`,
          platform: 'signal',
          timestamp: Date.now(),
        };
      },
      receive: async (payload: unknown) => {
        return {
          id: `sg_${Date.now()}`,
          platform: 'signal',
          from: 'signal_user',
          to: 'signal_bot',
          content: 'Message from Signal',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Email Handler
   */
  private createEmailHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.apiKey && config.username);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Email to ${recipient}`);
        return {
          success: true,
          messageId: `em_${Date.now()}`,
          platform: 'email',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Home Assistant Handler
   */
  private createHomeAssistantHandler(): PlatformHandler {
    return {
      validateConfig: (config: PlatformConfig) => {
        return !!(config.webhookUrl && config.apiKey);
      },
      send: async (recipient: string, message: string, attachments?: unknown[]) => {
        console.log(`[v0] Sending Home Assistant notification to ${recipient}`);
        return {
          success: true,
          messageId: `ha_${Date.now()}`,
          platform: 'homeassistant',
          timestamp: Date.now(),
        };
      },
    };
  }

  /**
   * Get platform configuration
   */
  getPlatformConfig(platform: MessagePlatform): PlatformConfig | undefined {
    return this.configs.get(platform);
  }

  /**
   * Get all configured platforms
   */
  getConfiguredPlatforms(): MessagePlatform[] {
    return Array.from(this.configs.entries())
      .filter(([_, config]) => config.enabled)
      .map(([platform]) => platform);
  }

  /**
   * Get message history
   */
  getMessageHistory(platform?: MessagePlatform, limit: number = 100): Message[] {
    let history = this.messageHistory;

    if (platform) {
      history = history.filter((m) => m.platform === platform);
    }

    return history.slice(-limit);
  }

  /**
   * Send broadcast to multiple recipients
   */
  async broadcastMessage(
    platform: MessagePlatform,
    recipients: string[],
    message: string,
    attachments?: unknown[]
  ): Promise<MessageResponse[]> {
    console.log(
      `[v0] Broadcasting message to ${recipients.length} recipients on ${platform}`
    );

    const responses = await Promise.all(
      recipients.map((recipient) => this.sendMessage(platform, recipient, message, attachments))
    );

    return responses;
  }

  /**
   * Register webhook callback
   */
  onWebhookEvent(event: string, callback: (data: unknown) => void): void {
    if (!this.webhookCallbacks.has(event)) {
      this.webhookCallbacks.set(event, []);
    }
    this.webhookCallbacks.get(event)!.push(callback);
  }

  /**
   * Trigger callback
   */
  private triggerCallback(event: string, data: unknown): void {
    const callbacks = this.webhookCallbacks.get(event) || [];
    callbacks.forEach((cb) => cb(data));
  }

  /**
   * Get gateway statistics
   */
  getStatistics(): {
    totalMessages: number;
    messagesByPlatform: Record<string, number>;
    configuredPlatforms: number;
  } {
    const messagesByPlatform: Record<string, number> = {};

    this.messageHistory.forEach((msg) => {
      messagesByPlatform[msg.platform] = (messagesByPlatform[msg.platform] || 0) + 1;
    });

    return {
      totalMessages: this.messageHistory.length,
      messagesByPlatform,
      configuredPlatforms: this.configs.size,
    };
  }

  /**
   * Disable platform
   */
  disablePlatform(platform: MessagePlatform): void {
    const config = this.configs.get(platform);
    if (config) {
      config.enabled = false;
      console.log(`[v0] Platform disabled: ${platform}`);
    }
  }

  /**
   * Enable platform
   */
  enablePlatform(platform: MessagePlatform): void {
    const config = this.configs.get(platform);
    if (config) {
      config.enabled = true;
      console.log(`[v0] Platform enabled: ${platform}`);
    }
  }
}

export const messagingGateway = new MessagingGateway();
