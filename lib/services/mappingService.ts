import { Db } from 'mongodb';
import { Mapping, Concept } from '../types';

export class MappingService {
  constructor(private db: Db) {}

  async findMappings(
    code: string,
    sourceOntology?: string,
    targetOntology?: string
  ): Promise<Array<{ mapping: Mapping; targetConcept: Concept }>> {
    const matchStage: any = { sourceCode: code };

    if (sourceOntology) {
      matchStage.sourceOntology = sourceOntology;
    }

    if (targetOntology) {
      matchStage.targetOntology = targetOntology;
    }

    const results = await this.db
      .collection('mappings')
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
        { $unwind: '$targetConcept' },
        {
          $project: {
            mapping: {
              _id: '$_id',
              sourceCode: '$sourceCode',
              sourceOntology: '$sourceOntology',
              targetCode: '$targetCode',
              targetOntology: '$targetOntology',
              mappingType: '$mappingType',
              confidence: '$confidence',
              createdAt: '$createdAt',
            },
            targetConcept: 1,
          },
        },
      ])
      .toArray();

    return results as Array<{ mapping: Mapping; targetConcept: Concept }>;
  }

  async translateConcept(
    code: string,
    fromOntology: string,
    toOntology: string
  ): Promise<Concept[]> {
    const results = await this.findMappings(code, fromOntology, toOntology);
    return results.map((r) => r.targetConcept);
  }

  async getMappingStats() {
    return this.db
      .collection('mappings')
      .aggregate([
        {
          $group: {
            _id: {
              source: '$sourceOntology',
              target: '$targetOntology',
            },
            count: { $sum: 1 },
            avgConfidence: { $avg: '$confidence' },
          },
        },
        {
          $project: {
            _id: 0,
            sourceOntology: '$_id.source',
            targetOntology: '$_id.target',
            count: 1,
            avgConfidence: { $round: ['$avgConfidence', 2] },
          },
        },
      ])
      .toArray();
  }
}
