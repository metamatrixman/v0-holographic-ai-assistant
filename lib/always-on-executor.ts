/**
 * Always-On Agent Execution Engine
 * Provides persistent 24/7 execution with auto-restart, health monitoring, and recovery
 */

export interface ExecutionSchedule {
  type: 'immediate' | 'scheduled' | 'recurring' | 'event-driven';
  cronExpression?: string; // For recurring
  eventTrigger?: string; // For event-driven
  delay?: number; // For immediate with delay
}

export interface AlwaysOnConfig {
  agentId: string;
  enabled: boolean;
  executionSchedule: ExecutionSchedule;
  autoRestart: boolean;
  restartDelay: number; // ms
  maxRestarts: number;
  healthCheckInterval: number; // ms
  heartbeatTimeout: number; // ms
  fallbackActions?: string[];
}

export interface ExecutionRecord {
  id: string;
  agentId: string;
  startTime: number;
  endTime?: number;
  status: 'running' | 'completed' | 'failed' | 'restarting';
  result?: unknown;
  error?: string;
  restartCount: number;
}

class AlwaysOnExecutor {
  private configs: Map<string, AlwaysOnConfig> = new Map();
  private activeExecutions: Map<string, ExecutionRecord> = new Map();
  private healthMonitors: Map<string, NodeJS.Timeout> = new Map();
  private scheduledTasks: Map<string, NodeJS.Timeout> = new Map();
  private executionCallbacks: Map<string, Function[]> = new Map();
  private restartCounts: Map<string, number> = new Map();

  /**
   * Register an agent for always-on execution
   */
  register(config: AlwaysOnConfig): void {
    this.configs.set(config.agentId, config);
    this.restartCounts.set(config.agentId, 0);
    console.log(`[v0] Always-On Executor registered: ${config.agentId}`);

    if (config.enabled) {
      this.start(config.agentId);
    }
  }

  /**
   * Start always-on execution for an agent
   */
  start(agentId: string): void {
    const config = this.configs.get(agentId);
    if (!config) {
      console.error(`[v0] Config not found for agent: ${agentId}`);
      return;
    }

    console.log(`[v0] Starting always-on execution: ${agentId}`);

    // Schedule first execution based on type
    this.scheduleNextExecution(agentId);

    // Start health monitor
    this.startHealthMonitor(agentId);
  }

  /**
   * Stop always-on execution
   */
  stop(agentId: string): void {
    console.log(`[v0] Stopping always-on execution: ${agentId}`);

    // Clear scheduled task
    const scheduledTask = this.scheduledTasks.get(agentId);
    if (scheduledTask) {
      clearTimeout(scheduledTask);
      this.scheduledTasks.delete(agentId);
    }

    // Stop health monitor
    const healthMonitor = this.healthMonitors.get(agentId);
    if (healthMonitor) {
      clearInterval(healthMonitor);
      this.healthMonitors.delete(agentId);
    }

    // Mark execution as completed
    const execution = this.activeExecutions.get(agentId);
    if (execution && execution.status === 'running') {
      execution.status = 'completed';
      execution.endTime = Date.now();
    }
  }

  /**
   * Schedule next execution based on configuration
   */
  private scheduleNextExecution(agentId: string): void {
    const config = this.configs.get(agentId);
    if (!config) return;

    let delay = 0;

    switch (config.executionSchedule.type) {
      case 'immediate':
        delay = config.executionSchedule.delay || 0;
        break;

      case 'recurring':
        // Simple recurring based on interval (should use cron parser in production)
        delay = this.parseInterval(config.executionSchedule.cronExpression || '*/5 * * * *');
        break;

      case 'scheduled':
        delay = this.getDelayUntilNextSchedule(config.executionSchedule.cronExpression);
        break;

      case 'event-driven':
        // Event-driven execution is triggered externally
        return;
    }

    const task = setTimeout(() => {
      this.executeAgent(agentId);
    }, delay);

    this.scheduledTasks.set(agentId, task);
    console.log(`[v0] Next execution scheduled in ${delay}ms for agent: ${agentId}`);
  }

  /**
   * Execute agent
   */
  private async executeAgent(agentId: string): Promise<void> {
    const config = this.configs.get(agentId);
    if (!config) return;

    try {
      const execution: ExecutionRecord = {
        id: `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        agentId,
        startTime: Date.now(),
        status: 'running',
        restartCount: this.restartCounts.get(agentId) || 0,
      };

      this.activeExecutions.set(agentId, execution);
      this.triggerCallback(agentId, 'execution_started', execution);

      // Simulate agent execution (in real implementation, call actual agent)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      execution.status = 'completed';
      execution.endTime = Date.now();
      execution.result = { message: 'Execution completed successfully' };

      console.log(`[v0] Agent execution completed: ${agentId}`);
      this.triggerCallback(agentId, 'execution_completed', execution);

      // Reset restart count on success
      this.restartCounts.set(agentId, 0);

      // Schedule next execution
      if (config.enabled) {
        this.scheduleNextExecution(agentId);
      }
    } catch (error) {
      await this.handleExecutionError(agentId, error);
    }
  }

  /**
   * Handle execution errors with auto-restart
   */
  private async handleExecutionError(agentId: string, error: unknown): Promise<void> {
    const config = this.configs.get(agentId);
    const execution = this.activeExecutions.get(agentId);

    if (execution) {
      execution.status = 'failed';
      execution.endTime = Date.now();
      execution.error = error instanceof Error ? error.message : 'Unknown error';

      const restartCount = this.restartCounts.get(agentId) || 0;

      if (config?.autoRestart && restartCount < (config.maxRestarts || 3)) {
        console.warn(`[v0] Agent execution failed, attempting restart (${restartCount + 1}/${config.maxRestarts}): ${agentId}`);

        execution.status = 'restarting';
        this.restartCounts.set(agentId, restartCount + 1);
        this.triggerCallback(agentId, 'execution_restarting', execution);

        // Wait before restart
        await new Promise((resolve) => setTimeout(resolve, config.restartDelay || 5000));

        // Attempt restart
        await this.executeAgent(agentId);
      } else {
        console.error(`[v0] Agent execution failed permanently: ${agentId}`);
        this.triggerCallback(agentId, 'execution_failed', execution);

        // Execute fallback actions if configured
        if (config?.fallbackActions) {
          console.log(`[v0] Executing fallback actions for: ${agentId}`);
          // In real implementation, trigger fallback actions
        }
      }
    }
  }

  /**
   * Health monitor that checks agent heartbeat
   */
  private startHealthMonitor(agentId: string): void {
    const config = this.configs.get(agentId);
    if (!config) return;

    const monitor = setInterval(() => {
      const execution = this.activeExecutions.get(agentId);

      if (execution && execution.status === 'running') {
        const timeSinceStart = Date.now() - execution.startTime;

        // Check if execution exceeded heartbeat timeout
        if (timeSinceStart > config.heartbeatTimeout) {
          console.warn(`[v0] Heartbeat timeout for agent: ${agentId}`);
          this.triggerCallback(agentId, 'heartbeat_timeout', execution);

          // Force restart if configured
          if (config.autoRestart) {
            this.stop(agentId);
            this.start(agentId);
          }
        }
      }

      // Log health status
      console.log(`[v0] Health check: ${agentId} - Status: ${execution?.status || 'idle'}`);
    }, config.healthCheckInterval || 30000);

    this.healthMonitors.set(agentId, monitor);
  }

  /**
   * Register execution callback
   */
  onExecutionEvent(agentId: string, event: string, callback: (data: unknown) => void): void {
    const key = `${agentId}:${event}`;
    if (!this.executionCallbacks.has(key)) {
      this.executionCallbacks.set(key, []);
    }
    this.executionCallbacks.get(key)!.push(callback);
  }

  /**
   * Trigger execution callbacks
   */
  private triggerCallback(agentId: string, event: string, data: unknown): void {
    const key = `${agentId}:${event}`;
    const callbacks = this.executionCallbacks.get(key) || [];
    callbacks.forEach((cb) => cb(data));
  }

  /**
   * Get active execution for agent
   */
  getExecution(agentId: string): ExecutionRecord | undefined {
    return this.activeExecutions.get(agentId);
  }

  /**
   * Get all active executions
   */
  getAllExecutions(): ExecutionRecord[] {
    return Array.from(this.activeExecutions.values());
  }

  /**
   * Parse simple interval expression (e.g., "*/5 * * * *" for every 5 minutes)
   */
  private parseInterval(cron: string): number {
    // Simplified parsing - in production use a proper cron parser
    const parts = cron.split(' ');
    const minutes = parts[0];

    if (minutes.startsWith('*/')) {
      const interval = parseInt(minutes.substring(2));
      return interval * 60 * 1000;
    }

    return 5 * 60 * 1000; // Default to 5 minutes
  }

  /**
   * Calculate delay until next scheduled execution
   */
  private getDelayUntilNextSchedule(cron?: string): number {
    // Simplified - in production use proper cron expression parser
    const nextMinute = Math.ceil((Date.now() + 60000) / 60000) * 60000;
    return nextMinute - Date.now();
  }

  /**
   * Trigger event-driven execution
   */
  triggerEventExecution(agentId: string, eventData?: unknown): void {
    console.log(`[v0] Event-triggered execution for agent: ${agentId}`);
    this.executeAgent(agentId);
  }

  /**
   * Get configuration for agent
   */
  getConfig(agentId: string): AlwaysOnConfig | undefined {
    return this.configs.get(agentId);
  }

  /**
   * Update configuration
   */
  updateConfig(agentId: string, updates: Partial<AlwaysOnConfig>): void {
    const config = this.configs.get(agentId);
    if (config) {
      Object.assign(config, updates);
      console.log(`[v0] Configuration updated for agent: ${agentId}`);

      if (updates.enabled !== undefined) {
        if (updates.enabled) {
          this.start(agentId);
        } else {
          this.stop(agentId);
        }
      }
    }
  }
}

export const alwaysOnExecutor = new AlwaysOnExecutor();
