import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const relationshipType = searchParams.get('type') || undefined;

    const db = await getDatabase();
    const ontologyService = new OntologyService(db);

    const related = await ontologyService.getRelatedConcepts(params.code, relationshipType);

    return NextResponse.json({ success: true, data: related });
  } catch (error) {
    console.error('Error fetching relationships:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch relationships' },
      { status: 500 }
    );
  }
}
