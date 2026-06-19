import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { SearchService } from '@/lib/services/searchService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const ontologyType = searchParams.get('type') || undefined;
    const mode = searchParams.get('mode') || 'fuzzy';
    const limit = parseInt(searchParams.get('limit') || '20');

    const db = await getDatabase();
    const searchService = new SearchService(db);

    let results;

    if (mode === 'autocomplete') {
      results = await searchService.autocomplete(query, ontologyType, limit);
      return NextResponse.json({ success: true, data: results });
    } else if (mode === 'faceted') {
      const ontologyTypes = searchParams.getAll('ontologyTypes');
      const status = searchParams.get('status') || undefined;
      results = await searchService.facetedSearch(query, {
        ontologyTypes: ontologyTypes.length > 0 ? ontologyTypes : undefined,
        status,
      });
      return NextResponse.json({ success: true, data: results });
    } else {
      results = await searchService.fuzzySearch(query, ontologyType, limit);
      return NextResponse.json({ success: true, data: results });
    }
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to perform search' },
      { status: 500 }
    );
  }
}
