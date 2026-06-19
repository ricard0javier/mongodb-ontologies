import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const db = await getDatabase();
    const ontologyService = new OntologyService(db);

    const children = await ontologyService.getConceptsByParent(params.code);

    return NextResponse.json({ success: true, data: children });
  } catch (error) {
    console.error('Error fetching children:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch children' },
      { status: 500 }
    );
  }
}
