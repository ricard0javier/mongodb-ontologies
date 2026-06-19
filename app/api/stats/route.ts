import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyService } from '@/lib/services/ontologyService';
import { MappingService } from '@/lib/services/mappingService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase();
    const ontologyService = new OntologyService(db);
    const mappingService = new MappingService(db);

    const [conceptStats, mappingStats] = await Promise.all([
      ontologyService.getConceptStats(),
      mappingService.getMappingStats(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        concepts: conceptStats,
        mappings: mappingStats,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
