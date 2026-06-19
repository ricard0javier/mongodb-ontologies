import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { OntologyDefinition } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDatabase();
    const definitions = await db
      .collection<OntologyDefinition>('ontology_definitions')
      .find({})
      .sort({ ontologyId: 1 })
      .toArray();

    return NextResponse.json({ success: true, data: definitions });
  } catch (error) {
    console.error('Error fetching ontology definitions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch ontology definitions' },
      { status: 500 }
    );
  }
}
