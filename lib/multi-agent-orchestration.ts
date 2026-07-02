/**
 * Multi-Agent Orchestration System
 * Manages teams of agents working simultaneously with coordination and resource management
 */

export interface AgentTeamConfig {
  id: string;
  name: string;
  description: string;
  agents: string[];
  strategy: 'sequential' | 'parallel' | 'hierarchical' | 'consensus';
  maxConcurrentAgents: number;
  timeoutMs: number;
  stopOnError: boolean;
  aggregationStrategy?: 'first' | 'all' | 'majority' | 'weighted';
}

export interface TeamExecutionContext {
  id: string;
  teamId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: number;
  endTime?: number;
  agentResults: Map<string, unknown>;
  agentErrors: Map<string, string>;
  completedCount: number;
  failedCount: number;
}

export interface AgentCoordination {
  agentId: string;
  dependencies: string[]; // Other agents this depends on
  priority: number; // 1-10, higher = more important
  resourceQuota?: {
    cpuPercent: number;
    memoryMb: number;
    timeout: number;
  };
}

class MultiAgentOrchestrator {
  private teams: Map<string, AgentTeamConfig> = new Map();
  private teamExecutions: Map<string, TeamExecutionContext> = new Map();
  private agentCoordination: Map<string, AgentCoordination> = new Map();
  private executionCallbacks: Map<string, Function[]> = new Map();
  private resourceMonitors: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Create a new agent team
   */
  createTeam(config: AgentTeamConfig): void {
    this.teams.set(config.id, config);
    console.log(`[v0] Agent team created: ${config.id} with ${config.agents.length} agents`);
  }

  /**
   * Set coordination rules for an agent
   */
  setAgentCoordination(coordination: AgentCoordination): void {
    this.agentCoordination.set(coordination.agentId, coordination);
    console.log(`[v0] Agent coordination configured: ${coordination.agentId}`);
  }

  /**
   * Execute team of agents
   */
  async executeTeam(teamId: string, input: unknown): Promise<unknown> {
    const team = this.teams.get(teamId);
    if (!team) {
      throw new Error(`Team not found: ${teamId}`);
    }

    const execution: TeamExecutionContext = {
      id: `team_exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      teamId,
      status: 'running',
      startTime: Date.now(),
      agentResults: new Map(),
      agentErrors: new Map(),
      completedCount: 0,
      failedCount: 0,
    };

    this.teamExecutions.set(execution.id, execution);
    this.triggerCallback(teamId, 'team_started', execution);

    try {
      let result: unknown;

      switch (team.strategy) {
        case 'sequential':
          result = await this.executeSequential(team, execution, input);
          break;
        case 'parallel':
          result = await this.executeParallel(team, execution, input);
          break;
        case 'hierarchical':
          result = await this.executeHierarchical(team, execution, input);
          break;
        case 'consensus':
          result = await this.executeConsensus(team, execution, input);
          break;
      }

      execution.status = 'completed';
      execution.endTime = Date.now();
      this.triggerCallback(teamId, 'team_completed', execution);

      return result;
    } catch (error) {
      execution.status = 'failed';
      execution.endTime = Date.now();
      console.error(`[v0] Team execution failed: ${teamId}`, error);
      this.triggerCallback(teamId, 'team_failed', execution);
      throw error;
    }
  }

  /**
   * Execute agents sequentially
   */
  private async executeSequential(
    team: AgentTeamConfig,
    execution: TeamExecutionContext,
    input: unknown
  ): Promise<unknown> {
    console.log(`[v0] Executing team sequentially: ${team.id}`);

    let output = input;

    for (const agentId of team.agents) {
      try {
        console.log(`[v0] Executing agent in sequence: ${agentId}`);
        // In real implementation, call actual agent executor
        output = await this.simulateAgentExecution(agentId, output);
        execution.agentResults.set(agentId, output);
        execution.completedCount++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        execution.agentErrors.set(agentId, errorMsg);
        execution.failedCount++;

        if (team.stopOnError) {
          throw error;
        }
      }
    }

    return output;
  }

  /**
   * Execute agents in parallel
   */
  private async executeParallel(
    team: AgentTeamConfig,
    execution: TeamExecutionContext,
    input: unknown
  ): Promise<unknown> {
    console.log(`[v0] Executing team in parallel: ${team.id}`);

    const promises = team.agents.slice(0, team.maxConcurrentAgents).map(async (agentId) => {
      try {
        console.log(`[v0] Starting parallel execution: ${agentId}`);
        const result = await this.simulateAgentExecution(agentId, input);
        execution.agentResults.set(agentId, result);
        execution.completedCount++;
        return result;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        execution.agentErrors.set(agentId, errorMsg);
        execution.failedCount++;

        if (team.stopOnError) {
          throw error;
        }
        return null;
      }
    });

    const results = await Promise.all(promises);

    // Aggregate results
    return this.aggregateResults(team, results);
  }

  /**
   * Execute agents in hierarchical mode
   */
  private async executeHierarchical(
    team: AgentTeamConfig,
    execution: TeamExecutionContext,
    input: unknown
  ): Promise<unknown> {
    console.log(`[v0] Executing team hierarchically: ${team.id}`);

    // Sort agents by priority and dependencies
    const sorted = this.topologicalSort(team.agents);

    let output = input;

    for (const agentId of sorted) {
      try {
        output = await this.simulateAgentExecution(agentId, output);
        execution.agentResults.set(agentId, output);
        execution.completedCount++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        execution.agentErrors.set(agentId, errorMsg);
        execution.failedCount++;

        if (team.stopOnError) {
          throw error;
        }
      }
    }

    return output;
  }

  /**
   * Execute agents with consensus mechanism
   */
  private async executeConsensus(
    team: AgentTeamConfig,
    execution: TeamExecutionContext,
    input: unknown
  ): Promise<unknown> {
    console.log(`[v0] Executing team with consensus: ${team.id}`);

    const promises = team.agents.map(async (agentId) => {
      try {
        const result = await this.simulateAgentExecution(agentId, input);
        execution.agentResults.set(agentId, result);
        execution.completedCount++;
        return result;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        execution.agentErrors.set(agentId, errorMsg);
        execution.failedCount++;
        return null;
      }
    });

    const results = await Promise.all(promises);

    // Find consensus result (most common response)
    const consensus = this.findConsensus(results);
    return consensus;
  }

  /**
   * Aggregate results based on strategy
   */
  private aggregateResults(team: AgentTeamConfig, results: unknown[]): unknown {
    const strategy = team.aggregationStrategy || 'all';

    switch (strategy) {
      case 'first':
        return results.find((r) => r !== null);

      case 'all':
        return results;

      case 'majority':
        return this.findConsensus(results);

      case 'weighted':
        return this.calculateWeightedResult(results);

      default:
        return results;
    }
  }

  /**
   * Find consensus among results
   */
  private findConsensus(results: unknown[]): unknown {
    const filtered = results.filter((r) => r !== null);
    if (filtered.length === 0) return null;

    // Simple consensus: return most common result
    const counts = new Map<string, number>();
    let maxCount = 0;
    let consensus = filtered[0];

    filtered.forEach((result) => {
      const key = JSON.stringify(result);
      const count = (counts.get(key) || 0) + 1;
      counts.set(key, count);

      if (count > maxCount) {
        maxCount = count;
        consensus = result;
      }
    });

    return consensus;
  }

  /**
   * Calculate weighted result
   */
  private calculateWeightedResult(results: unknown[]): unknown {
    // Simple weighted average for numeric results
    const numbers = results.filter((r) => typeof r === 'number') as number[];
    if (numbers.length === 0) return results[0];

    const sum = numbers.reduce((a, b) => a + b, 0);
    return sum / numbers.length;
  }

  /**
   * Topological sort for hierarchical execution
   */
  private topologicalSort(agentIds: string[]): string[] {
    // Simple topological sort based on coordination dependencies
    const sorted: string[] = [];
    const visited = new Set<string>();

    const visit = (agentId: string) => {
      if (visited.has(agentId)) return;
      visited.add(agentId);

      const coordination = this.agentCoordination.get(agentId);
      if (coordination) {
        coordination.dependencies.forEach((dep) => {
          if (agentIds.includes(dep)) {
            visit(dep);
          }
        });
      }

      sorted.push(agentId);
    };

    agentIds.forEach((id) => visit(id));
    return sorted;
  }

  /**
   * Simulate agent execution (placeholder)
   */
  private async simulateAgentExecution(agentId: string, input: unknown): Promise<unknown> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          agentId,
          input,
          output: `Result from ${agentId}`,
          timestamp: Date.now(),
        });
      }, Math.random() * 1000 + 500);
    });
  }

  /**
   * Register execution callback
   */
  onTeamEvent(teamId: string, event: string, callback: (data: unknown) => void): void {
    const key = `${teamId}:${event}`;
    if (!this.executionCallbacks.has(key)) {
      this.executionCallbacks.set(key, []);
    }
    this.executionCallbacks.get(key)!.push(callback);
  }

  /**
   * Trigger callbacks
   */
  private triggerCallback(teamId: string, event: string, data: unknown): void {
    const key = `${teamId}:${event}`;
    const callbacks = this.executionCallbacks.get(key) || [];
    callbacks.forEach((cb) => cb(data));
  }

  /**
   * Get team execution status
   */
  getTeamExecution(executionId: string): TeamExecutionContext | undefined {
    return this.teamExecutions.get(executionId);
  }

  /**
   * Get all executions for team
   */
  getTeamExecutions(teamId: string): TeamExecutionContext[] {
    return Array.from(this.teamExecutions.values()).filter((e) => e.teamId === teamId);
  }

  /**
   * Get team configuration
   */
  getTeam(teamId: string): AgentTeamConfig | undefined {
    return this.teams.get(teamId);
  }

  /**
   * List all teams
   */
  getAllTeams(): AgentTeamConfig[] {
    return Array.from(this.teams.values());
  }

  /**
   * Delete team
   */
  deleteTeam(teamId: string): void {
    this.teams.delete(teamId);
    console.log(`[v0] Team deleted: ${teamId}`);
  }
}

export const multiAgentOrchestrator = new MultiAgentOrchestrator();
