import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const maxDepth = parseInt(searchParams.get('maxDepth') || '3');

    const db = await getDatabase();
    const ontologyService = new OntologyService(db);

    const descendants = await ontologyService.getDescendants(params.code, maxDepth);

    return NextResponse.json({ success: true, data: descendants });
  } catch (error) {
    console.error('Error fetching descendants:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch descendants' },
      { status: 500 }
    );
  }
}
