import { NextRequest, NextResponse } from 'next/server';
import { agentTemplatesLibrary, TemplateCustomization } from '@/lib/agent-templates';

interface CreateAgentRequest {
  templateId: string;
  customization: TemplateCustomization;
}

/**
 * POST /api/templates/create-agent
 * Create a new agent from a template with customization
 */
export async function POST(request: NextRequest) {
  try {
    const { templateId, customization }: CreateAgentRequest = await request.json();

    // Validate template exists
    const template = agentTemplatesLibrary.getTemplateById(templateId);
    if (!template) {
      return NextResponse.json(
        { success: false, error: 'Template not found' },
        { status: 404 }
      );
    }

    // Validate customization
    if (!customization.name || !customization.description) {
      return NextResponse.json(
        { success: false, error: 'Name and description are required' },
        { status: 400 }
      );
    }

    // Create agent from template
    const agent = agentTemplatesLibrary.createAgentFromTemplate(template, customization);

    return NextResponse.json({
      success: true,
      data: agent,
      message: `Agent "${agent.name}" created successfully from template "${template.name}"`
    });
  } catch (error) {
    console.error('[v0] Error creating agent from template:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create agent' },
      { status: 500 }
    );
  }
}
