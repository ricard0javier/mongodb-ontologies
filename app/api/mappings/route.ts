import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { MappingService } from '@/lib/services/mappingService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const sourceOntology = searchParams.get('source') || undefined;
    const targetOntology = searchParams.get('target') || undefined;

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Code parameter is required' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const mappingService = new MappingService(db);

    const mappings = await mappingService.findMappings(code, sourceOntology, targetOntology);

    return NextResponse.json({ success: true, data: mappings });
  } catch (error) {
    console.error('Error fetching mappings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch mappings' },
      { status: 500 }
    );
  }
}
