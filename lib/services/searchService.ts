import { Db } from 'mongodb';
import { Concept, SearchResult } from '../types';

export class SearchService {
  constructor(private db: Db) {}

  async autocomplete(query: string, ontologyType?: string, limit = 10): Promise<Concept[]> {
    const filter: any = {
      $or: [
        { name: { $regex: `^${query}`, $options: 'i' } },      // Name starts with query
        { code: { $regex: `^${query}`, $options: 'i' } },      // Code starts with query
        { name: { $regex: `\\b${query}`, $options: 'i' } },    // Any word in name starts with query
      ],
      status: 'active',
    };

    if (ontologyType) {
      filter.ontologyType = ontologyType;
    }

    return this.db
      .collection<Concept>('concepts')
      .find(filter)
      .limit(limit)
      .toArray();
  }

  async fuzzySearch(query: string, ontologyType?: string, limit = 20): Promise<SearchResult[]> {
    const pipeline: any[] = [
      {
        $match: {
          status: 'active',
          ...(ontologyType && { ontologyType }),
        },
      },
    ];

    const searchTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
    const fuzzyPattern = query.split('').join('.*'); // Allow characters in between

    pipeline.push({
      $addFields: {
        score: {
          $add: [
            // Exact match in name (highest score)
            {
              $cond: [
                { $eq: [{ $toLower: '$name' }, query.toLowerCase()] },
                100,
                0,
              ],
            },
            // Starts with query in name
            {
              $cond: [
                { $regexMatch: { input: { $toLower: '$name' }, regex: `^${query}`, options: 'i' } },
                50,
                0,
              ],
            },
            // Contains query in name
            {
              $cond: [
                { $regexMatch: { input: { $toLower: '$name' }, regex: query, options: 'i' } },
                30,
                0,
              ],
            },
            // Fuzzy match in name (characters in order but not necessarily adjacent)
            {
              $cond: [
                { $regexMatch: { input: { $toLower: '$name' }, regex: fuzzyPattern, options: 'i' } },
                15,
                0,
              ],
            },
            // Exact code match
            {
              $cond: [
                { $eq: [{ $toLower: '$code' }, query.toLowerCase()] },
                80,
                0,
              ],
            },
            // Contains in code
            {
              $cond: [
                { $regexMatch: { input: '$code', regex: query, options: 'i' } },
                40,
                0,
              ],
            },
            // Contains in description
            {
              $cond: [
                { $regexMatch: { input: { $toLower: '$description' }, regex: query, options: 'i' } },
                20,
                0,
              ],
            },
            // Fuzzy match in description
            {
              $cond: [
                { $regexMatch: { input: { $toLower: '$description' }, regex: fuzzyPattern, options: 'i' } },
                10,
                0,
              ],
            },
            // Bonus for matching all search terms
            {
              $cond: [
                {
                  $and: searchTerms.map(term => ({
                    $or: [
                      { $regexMatch: { input: { $toLower: '$name' }, regex: term, options: 'i' } },
                      { $regexMatch: { input: { $toLower: '$description' }, regex: term, options: 'i' } },
                      { $regexMatch: { input: '$code', regex: term, options: 'i' } },
                    ]
                  }))
                },
                25,
                0,
              ],
            },
          ],
        },
      },
    });

    pipeline.push(
      { $match: { score: { $gt: 0 } } },
      { $sort: { score: -1 } },
      { $limit: limit }
    );

    const results = await this.db.collection('concepts').aggregate(pipeline).toArray();

    return results.map((doc: any) => ({
      concept: {
        _id: doc._id,
        code: doc.code,
        name: doc.name,
        description: doc.description,
        ontologyType: doc.ontologyType,
        version: doc.version,
        status: doc.status,
        parentCode: doc.parentCode,
        parentCodes: doc.parentCodes,
        properties: doc.properties,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      },
      score: doc.score,
    }));
  }

  async facetedSearch(
    query: string,
    filters: {
      ontologyTypes?: string[];
      status?: string;
    } = {}
  ) {
    const matchStage: any = {};

    if (query) {
      matchStage.$or = [
        { name: { $regex: query, $options: 'i' } },
        { code: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ];
    }

    if (filters.ontologyTypes && filters.ontologyTypes.length > 0) {
      matchStage.ontologyType = { $in: filters.ontologyTypes };
    }

    if (filters.status) {
      matchStage.status = filters.status;
    }

    const results = await this.db
      .collection('concepts')
      .aggregate([
        { $match: matchStage },
        {
          $facet: {
            concepts: [{ $limit: 20 }],
            facets: [
              {
                $group: {
                  _id: '$ontologyType',
                  count: { $sum: 1 },
                },
              },
            ],
            total: [{ $count: 'count' }],
          },
        },
      ])
      .toArray();

    return {
      concepts: results[0]?.concepts || [],
      facets: results[0]?.facets || [],
      total: results[0]?.total[0]?.count || 0,
    };
  }
}
