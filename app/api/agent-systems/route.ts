/**
 * Comprehensive Agent Systems API Routes
 * Exposes all agent management, orchestration, skills, and integration systems
 */

import { NextRequest, NextResponse } from 'next/server';
import { alwaysOnExecutor } from '@/lib/always-on-executor';
import { multiAgentOrchestrator } from '@/lib/multi-agent-orchestration';
import { skillsSystem } from '@/lib/skills-system';
import { messagingGateway } from '@/lib/messaging-gateway';
import { integrationsRecipesSystem } from '@/lib/integrations-recipes';
import { contextFilesSystem } from '@/lib/context-files';
import { unifiedConfigurationSystem } from '@/lib/unified-configuration';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const system = searchParams.get('system');

  try {
    switch (system) {
      // Always-On Execution
      case 'always-on':
        return NextResponse.json({
          activeExecutions: alwaysOnExecutor.getAllExecutions(),
        });

      // Multi-Agent Orchestration
      case 'orchestration':
        return NextResponse.json({
          teams: multiAgentOrchestrator.getAllTeams(),
          stats: {
            totalTeams: multiAgentOrchestrator.getAllTeams().length,
          },
        });

      // Skills System
      case 'skills':
        return NextResponse.json({
          skills: skillsSystem.getAllSkills(),
          stats: skillsSystem.getSkillStatistics(),
        });

      // Messaging Gateway
      case 'messaging':
        return NextResponse.json({
          platforms: messagingGateway.getConfiguredPlatforms(),
          stats: messagingGateway.getStatistics(),
        });

      // Integrations & Recipes
      case 'recipes':
        return NextResponse.json({
          recipes: integrationsRecipesSystem.getAllRecipes(),
          stats: integrationsRecipesSystem.getStatistics(),
        });

      // Context Files
      case 'context':
        return NextResponse.json({
          files: contextFilesSystem.getAllContextFiles(),
          profiles: contextFilesSystem.getAllContextProfiles(),
          stats: contextFilesSystem.getUsageStatistics(),
        });

      // Configuration
      case 'config':
        return NextResponse.json({
          agentSystem: unifiedConfigurationSystem.getAgentSystemConfig(),
          providers: unifiedConfigurationSystem.getProvidersConfig(),
          security: unifiedConfigurationSystem.getSecurityConfig(),
          mobile: unifiedConfigurationSystem.getMobileConfig(),
        });

      // Overview
      default:
        return NextResponse.json({
          systems: {
            alwaysOn: { active: alwaysOnExecutor.getAllExecutions().length },
            orchestration: { teams: multiAgentOrchestrator.getAllTeams().length },
            skills: skillsSystem.getSkillStatistics(),
            messaging: messagingGateway.getStatistics(),
            recipes: integrationsRecipesSystem.getStatistics(),
            context: contextFilesSystem.getUsageStatistics(),
          },
        });
    }
  } catch (error) {
    console.error('[v0] API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const system = searchParams.get('system');
  const action = searchParams.get('action');

  try {
    const body = await request.json();

    switch (system) {
      // Always-On Actions
      case 'always-on':
        if (action === 'register') {
          alwaysOnExecutor.register(body.config);
          return NextResponse.json({ success: true });
        } else if (action === 'start') {
          alwaysOnExecutor.start(body.agentId);
          return NextResponse.json({ success: true });
        } else if (action === 'stop') {
          alwaysOnExecutor.stop(body.agentId);
          return NextResponse.json({ success: true });
        }
        break;

      // Skills Actions
      case 'skills':
        if (action === 'learn') {
          const context = await skillsSystem.learnSkill(body.agentId, body.skillId);
          return NextResponse.json(context);
        } else if (action === 'practice') {
          await skillsSystem.practiceSkill(body.agentId, body.skillId, body.iterations);
          return NextResponse.json({ success: true });
        } else if (action === 'import-github') {
          const skill = await skillsSystem.importSkillFromGithub(
            body.source,
            body.skillId
          );
          return NextResponse.json(skill);
        }
        break;

      // Messaging Actions
      case 'messaging':
        if (action === 'send') {
          const response = await messagingGateway.sendMessage(
            body.platform,
            body.recipient,
            body.message,
            body.attachments
          );
          return NextResponse.json(response);
        } else if (action === 'broadcast') {
          const responses = await messagingGateway.broadcastMessage(
            body.platform,
            body.recipients,
            body.message
          );
          return NextResponse.json({ responses });
        } else if (action === 'configure-platform') {
          messagingGateway.configurePlatform(body.platform, body.config);
          return NextResponse.json({ success: true });
        }
        break;

      // Recipe Actions
      case 'recipes':
        if (action === 'execute') {
          const execution = await integrationsRecipesSystem.executeRecipe(
            body.recipeId,
            body.inputs
          );
          return NextResponse.json(execution);
        }
        break;

      // Context Actions
      case 'context':
        if (action === 'create-file') {
          const file = contextFilesSystem.createContextFile(
            body.name,
            body.type,
            body.content,
            body.tags,
            body.priority
          );
          return NextResponse.json(file);
        } else if (action === 'create-profile') {
          const profile = contextFilesSystem.createContextProfile(
            body.name,
            body.description,
            body.contextFileIds,
            body.agentTypes
          );
          return NextResponse.json(profile);
        }
        break;

      // Configuration Actions
      case 'config':
        if (action === 'update') {
          if (body.section === 'agent-system') {
            unifiedConfigurationSystem.updateAgentSystemConfig(body.config);
          } else if (body.section === 'providers') {
            unifiedConfigurationSystem.updateProvidersConfig(body.config);
          }
          return NextResponse.json({ success: true });
        }
        break;

      // Orchestration Actions
      case 'orchestration':
        if (action === 'create-team') {
          multiAgentOrchestrator.createTeam(body.config);
          return NextResponse.json({ success: true });
        } else if (action === 'execute-team') {
          const result = await multiAgentOrchestrator.executeTeam(body.teamId, body.input);
          return NextResponse.json(result);
        }
        break;
    }

    return NextResponse.json(
      { error: 'Invalid system or action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[v0] API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
