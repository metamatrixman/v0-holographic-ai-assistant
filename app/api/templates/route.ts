import { NextRequest, NextResponse } from 'next/server';
import { agentTemplatesLibrary } from '@/lib/agent-templates';

/**
 * GET /api/templates
 * Retrieve all templates with optional filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'name'; // name, rating, recent

    let templates = agentTemplatesLibrary.getAllTemplates();

    // Filter by category
    if (category) {
      templates = agentTemplatesLibrary.getTemplatesByCategory(category as any);
    }

    // Filter by search
    if (search) {
      templates = agentTemplatesLibrary.searchTemplates(search);
    }

    // Sort
    if (sort === 'rating') {
      templates.sort((a, b) => b.averageRating - a.averageRating);
    } else if (sort === 'recent') {
      templates.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } else {
      templates.sort((a, b) => a.name.localeCompare(b.name));
    }

    return NextResponse.json({
      success: true,
      data: templates,
      count: templates.length,
      categories: agentTemplatesLibrary.getCategoriesWithCount()
    });
  } catch (error) {
    console.error('[v0] Error fetching templates:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}
