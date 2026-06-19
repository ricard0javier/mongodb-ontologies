import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { Concept } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const depth = parseInt(searchParams.get('depth') || '2');

    const db = await getDatabase();

    const concept = await db.collection<Concept>('concepts').findOne({ code: params.code });

    if (!concept) {
      return NextResponse.json(
        { success: false, error: 'Concept not found' },
        { status: 404 }
      );
    }

    const nodes = new Map();
    const links: any[] = [];
    const visited = new Set<string>();

    nodes.set(concept.code, {
      id: concept.code,
      name: concept.name,
      ontologyType: concept.ontologyType,
      status: concept.status,
      isRoot: true,
    });

    async function fetchConnections(code: string, currentDepth: number) {
      if (currentDepth >= depth || visited.has(code)) {
        return;
      }
      visited.add(code);

      const [children, relationships] = await Promise.all([
        db.collection<Concept>('concepts').find({ parentCode: code }).toArray(),
        db
          .collection('relationships')
          .find({
            $or: [{ sourceCode: code }, { targetCode: code }],
          })
          .toArray(),
      ]);

      for (const child of children) {
        if (!nodes.has(child.code)) {
          nodes.set(child.code, {
            id: child.code,
            name: child.name,
            ontologyType: child.ontologyType,
            status: child.status,
          });
        }
        links.push({
          source: code,
          target: child.code,
          type: 'parent-child',
        });

        if (currentDepth < depth - 1) {
          await fetchConnections(child.code, currentDepth + 1);
        }
      }

      for (const rel of relationships) {
        const otherCode = rel.sourceCode === code ? rel.targetCode : rel.sourceCode;
        const otherConcept = await db
          .collection<Concept>('concepts')
          .findOne({ code: otherCode });

        if (otherConcept && !nodes.has(otherCode)) {
          nodes.set(otherCode, {
            id: otherCode,
            name: otherConcept.name,
            ontologyType: otherConcept.ontologyType,
            status: otherConcept.status,
          });
        }

        const linkExists = links.some(
          (l) =>
            (l.source === code && l.target === otherCode) ||
            (l.source === otherCode && l.target === code)
        );

        if (!linkExists && otherConcept) {
          links.push({
            source: rel.sourceCode,
            target: rel.targetCode,
            type: rel.relationshipType,
          });
        }
      }
    }

    await fetchConnections(concept.code, 0);

    if (concept.parentCode) {
      const parent = await db
        .collection<Concept>('concepts')
        .findOne({ code: concept.parentCode });
      if (parent && !nodes.has(parent.code)) {
        nodes.set(parent.code, {
          id: parent.code,
          name: parent.name,
          ontologyType: parent.ontologyType,
          status: parent.status,
        });
        links.push({
          source: parent.code,
          target: concept.code,
          type: 'parent-child',
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        nodes: Array.from(nodes.values()),
        links,
      },
    });
  } catch (error) {
    console.error('Error fetching graph data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch graph data' },
      { status: 500 }
    );
  }
}
