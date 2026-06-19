import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const ontologyType = searchParams.get('type') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20');

    const db = await getDatabase();
    const ontologyService = new OntologyService(db);

    const concepts = await ontologyService.searchConcepts(query, ontologyType, limit);

    return NextResponse.json({ success: true, data: concepts });
  } catch (error) {
    console.error('Error searching concepts:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to search concepts' },
      { status: 500 }
    );
  }
}
