import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const db = await getDatabase();
    const ontologyService = new OntologyService(db);

    const concept = await ontologyService.getConceptByCode(params.code);

    if (!concept) {
      return NextResponse.json(
        { success: false, error: 'Concept not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: concept });
  } catch (error) {
    console.error('Error fetching concept:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch concept' },
      { status: 500 }
    );
  }
}
