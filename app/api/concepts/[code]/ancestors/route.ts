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

    const ancestors = await ontologyService.getAncestors(params.code);

    return NextResponse.json({ success: true, data: ancestors });
  } catch (error) {
    console.error('Error fetching ancestors:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch ancestors' },
      { status: 500 }
    );
  }
}
