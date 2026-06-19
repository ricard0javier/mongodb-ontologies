import { Db } from 'mongodb';
import { Concept, Hierarchy } from '../types';

export class OntologyService {
  constructor(private db: Db) {}

  async searchConcepts(query: string, ontologyType?: string, limit = 20): Promise<Concept[]> {
    const filter: any = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { code: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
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

  async getConceptByCode(code: string): Promise<Concept | null> {
    return this.db.collection<Concept>('concepts').findOne({ code });
  }

  async getConceptsByParent(parentCode: string): Promise<Concept[]> {
    return this.db
      .collection<Concept>('concepts')
      .find({ parentCode })
      .toArray();
  }

  async getAncestors(code: string): Promise<Concept[]> {
    const hierarchy = await this.db
      .collection<Hierarchy>('hierarchies')
      .findOne({ code });

    if (!hierarchy || !hierarchy.ancestors.length) {
      return [];
    }

    return this.db
      .collection<Concept>('concepts')
      .find({ code: { $in: hierarchy.ancestors } })
      .toArray();
  }

  async getDescendants(code: string, maxDepth = 3): Promise<Concept[]> {
    const results = await this.db
      .collection<Concept>('concepts')
      .aggregate([
        { $match: { code } },
        {
          $graphLookup: {
            from: 'concepts',
            startWith: '$code',
            connectFromField: 'code',
            connectToField: 'parentCode',
            as: 'descendants',
            maxDepth,
            depthField: 'depth',
          },
        },
        { $unwind: '$descendants' },
        { $replaceRoot: { newRoot: '$descendants' } },
      ])
      .toArray();

    return results as Concept[];
  }

  async getRelatedConcepts(
    code: string,
    relationshipType?: string
  ): Promise<Array<{ concept: Concept; relationshipType: string }>> {
    const matchStage: any = {
      $or: [{ sourceCode: code }, { targetCode: code }],
    };

    if (relationshipType) {
      matchStage.relationshipType = relationshipType;
    }

    const results = await this.db
      .collection('relationships')
      .aggregate([
        { $match: matchStage },
        {
          $lookup: {
            from: 'concepts',
            localField: 'targetCode',
            foreignField: 'code',
            as: 'targetConcept',
          },
        },
        {
          $lookup: {
            from: 'concepts',
            localField: 'sourceCode',
            foreignField: 'code',
            as: 'sourceConcept',
          },
        },
        {
          $project: {
            relationshipType: 1,
            concept: {
              $cond: {
                if: { $eq: ['$sourceCode', code] },
                then: { $arrayElemAt: ['$targetConcept', 0] },
                else: { $arrayElemAt: ['$sourceConcept', 0] },
              },
            },
          },
        },
      ])
      .toArray();

    return results as Array<{ concept: Concept; relationshipType: string }>;
  }

  async getConceptStats(ontologyType?: string) {
    const matchStage = ontologyType ? { ontologyType } : {};

    return this.db
      .collection('concepts')
      .aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$ontologyType',
            total: { $sum: 1 },
            active: {
              $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] },
            },
            deprecated: {
              $sum: { $cond: [{ $eq: ['$status', 'deprecated'] }, 1, 0] },
            },
          },
        },
      ])
      .toArray();
  }
}
