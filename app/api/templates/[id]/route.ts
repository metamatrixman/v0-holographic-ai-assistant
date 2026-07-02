import { NextRequest, NextResponse } from 'next/server';
import { agentTemplatesLibrary } from '@/lib/agent-templates';

/**
 * GET /api/templates/[id]
 * Retrieve a specific template by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const template = agentTemplatesLibrary.getTemplateById(params.id);

    if (!template) {
      return NextResponse.json(
        { success: false, error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: template
    });
  } catch (error) {
    console.error('[v0] Error fetching template:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}
