'use client';

import React, { useState } from 'react';
import { Concept } from '@/lib/types';
import { highlightMongoQuery } from '@/lib/syntaxHighlight';

interface SavedQueriesProps {
  onSelectConcept: (concept: Concept) => void;
}

interface SavedQuery {
  id: string;
  name: string;
  description: string;
  conceptCode: string;
  icon: string;
  mongoQueries: {
    title: string;
    description: string;
    query: string;
  }[];
}

const PREDEFINED_QUERIES: SavedQuery[] = [
  {
    id: 'diabetes-overview',
    name: 'Type 2 Diabetes Overview',
    description: 'Explore T2DM with complications, treatments, and comorbidities (7-level deep hierarchy)',
    conceptCode: 'E11',
    icon: '🩺',
    mongoQueries: [
      {
        title: 'Find Concept by Code',
        description: 'Retrieve the main concept using indexed code lookup',
        query: `db.concepts.findOne({ code: "E11" })`,
      },
      {
        title: 'Get Child Concepts (Level 4)',
        description: 'Find all direct children (complications: renal, ophthalmic, neurological, vascular)',
        query: `db.concepts.find({
  parentCode: "E11",
  "properties.level": 4
}).sort({ code: 1 })`,
      },
      {
        title: 'Get All Descendants (7 Levels Deep)',
        description: '$graphLookup to traverse ENTIRE T2DM hierarchy including specific complications with laterality',
        query: `db.concepts.aggregate([
  { $match: { code: "E11" }},
  { $graphLookup: {
      from: "concepts",
      startWith: "$code",
      connectFromField: "code",
      connectToField: "parentCode",
      as: "allDescendants",
      maxDepth: 7,
      depthField: "depthLevel"
  }},
  { $project: {
      name: 1,
      code: 1,
      totalDescendants: { $size: "$allDescendants" },
      byLevel: {
        $arrayToObject: {
          $map: {
            input: { $range: [0, 8] },
            as: "lvl",
            in: {
              k: { $toString: "$$lvl" },
              v: {
                $size: {
                  $filter: {
                    input: "$allDescendants",
                    cond: { $eq: ["$$this.depthLevel", "$$lvl"] }
                  }
                }
              }
            }
          }
        }
      },
      descendants: "$allDescendants"
  }}
])`,
      },
      {
        title: 'Multi-Hop Relationship Graph',
        description: 'Traverse drug → disease → complication → comorbidity network (4 hops)',
        query: `db.relationships.aggregate([
  { $match: {
      targetCode: "E11",
      relationshipType: "treats"
  }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$targetCode",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "relationshipChain",
      maxDepth: 4,
      depthField: "hopDistance",
      restrictSearchWithMatch: {
        relationshipType: {
          $in: ["causes", "progresses-to", "associated-with", "manifests-as"]
        }
      }
  }},
  { $lookup: {
      from: "concepts",
      localField: "sourceCode",
      foreignField: "code",
      as: "drug"
  }},
  { $unwind: "$drug" },
  { $project: {
      drugName: "$drug.name",
      drugClass: "$drug.properties.drugClass",
      diseaseCode: "$targetCode",
      totalRelationships: { $size: "$relationshipChain" },
      complicationCount: {
        $size: {
          $filter: {
            input: "$relationshipChain",
            cond: { $eq: ["$$this.relationshipType", "causes"] }
          }
        }
      },
      relationshipChain: 1
  }}
])`,
      },
    ],
  },
  {
    id: 'deep-retinopathy-progression',
    name: 'Diabetic Retinopathy Progression',
    description: '6-level deep eye complications with laterality and staging (mild → severe → PDR)',
    conceptCode: 'E11.3',
    icon: '👁️',
    mongoQueries: [
      {
        title: 'Find Retinopathy Category',
        description: 'Query for ophthalmic complications root',
        query: `db.concepts.findOne({ code: "E11.3" })`,
      },
      {
        title: 'Progression Path Analysis',
        description: 'Find disease progression chain: mild → moderate → severe → proliferative',
        query: `db.relationships.aggregate([
  { $match: {
      sourceCode: "E11.32",
      relationshipType: "progresses-to"
  }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$targetCode",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "progressionChain",
      maxDepth: 5,
      restrictSearchWithMatch: {
        relationshipType: "progresses-to"
      }
  }},
  { $lookup: {
      from: "concepts",
      localField: "targetCode",
      foreignField: "code",
      as: "nextStage"
  }},
  { $unwind: "$nextStage" },
  { $project: {
      stage: "$nextStage.properties.stage",
      code: "$nextStage.code",
      name: "$nextStage.name",
      severity: "$nextStage.properties.severity",
      totalStagesAhead: { $size: "$progressionChain" }
  }}
])`,
      },
      {
        title: 'Deep Hierarchy with Laterality (6 Levels)',
        description: '$graphLookup through retinopathy subtree showing bilateral, right, left variants',
        query: `db.concepts.aggregate([
  { $match: { code: "E11.3" }},
  { $graphLookup: {
      from: "concepts",
      startWith: "$code",
      connectFromField: "code",
      connectToField: "parentCode",
      as: "descendants",
      maxDepth: 6,
      depthField: "depth"
  }},
  { $unwind: "$descendants" },
  { $replaceRoot: { newRoot: "$descendants" }},
  { $sort: { depth: 1, code: 1 }},
  { $project: {
      code: 1,
      name: 1,
      depth: 1,
      stage: "$properties.stage",
      laterality: "$properties.laterality",
      feature: "$properties.feature"
  }}
])`,
      },
      {
        title: 'Group by Stage and Laterality',
        description: 'Faceted aggregation showing counts by severity and eye affected',
        query: `db.concepts.aggregate([
  { $match: {
      code: { $regex: "^E11\\.3" },
      "properties.level": { $gte: 5 }
  }},
  { $group: {
      _id: {
        stage: "$properties.stage",
        laterality: "$properties.laterality"
      },
      count: { $sum: 1 },
      codes: { $push: { code: "$code", name: "$name" }}
  }},
  { $sort: { "_id.stage": 1, "_id.laterality": 1 }}
])`,
      },
    ],
  },
  {
    id: 'metformin-uses',
    name: 'Metformin Treatment Graph',
    description: 'See all metformin formulations and what they treat',
    conceptCode: '5856',
    icon: '💊',
    mongoQueries: [
      {
        title: 'Find Drug Ingredient',
        description: 'Lookup metformin ingredient concept',
        query: `db.concepts.findOne({
  code: "5856",
  ontologyType: "RxNorm"
})`,
      },
      {
        title: 'Get All Formulations',
        description: 'Find all dosage forms and strengths under this ingredient',
        query: `db.concepts.find({
  parentCode: "5856",
  "properties.termType": "SCD"
})`,
      },
      {
        title: 'Graph Traverse Treatment Network',
        description: '$graphLookup to find all related conditions (treats + complications)',
        query: `db.relationships.aggregate([
  { $match: {
      sourceCode: "5856",
      relationshipType: "treats"
  }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$targetCode",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "relatedConditions",
      maxDepth: 2,
      restrictSearchWithMatch: {
        relationshipType: { $in: ["causes", "associated-with"] }
      }
  }},
  { $lookup: {
      from: "concepts",
      localField: "targetCode",
      foreignField: "code",
      as: "primaryDisease"
  }}
])`,
      },
    ],
  },
  {
    id: 'insulin-therapy',
    name: 'Insulin Therapy Options',
    description: 'Browse different insulin types and their clinical uses',
    conceptCode: '274332',
    icon: '💉',
    mongoQueries: [
      {
        title: 'Find Insulin Category',
        description: 'Root insulin concept lookup',
        query: `db.concepts.findOne({ code: "274332" })`,
      },
      {
        title: 'Get Insulin Types',
        description: 'Query insulin subtypes with property filtering',
        query: `db.concepts.find({
  parentCode: "274332",
  ontologyType: "RxNorm"
}).sort({ "properties.duration": 1 })`,
      },
      {
        title: 'Graph Traverse Insulin + Diseases',
        description: '$graphLookup through treatment relationships to find all treatable conditions',
        query: `db.concepts.aggregate([
  { $match: { code: "274332" }},
  { $graphLookup: {
      from: "concepts",
      startWith: "$code",
      connectFromField: "code",
      connectToField: "parentCode",
      as: "insulinTypes",
      maxDepth: 2
  }},
  { $lookup: {
      from: "relationships",
      let: { insulinCodes: "$insulinTypes.code" },
      pipeline: [
        { $match: {
            $expr: { $in: ["$sourceCode", "$$insulinCodes"] },
            relationshipType: "treats"
        }},
        { $lookup: {
            from: "concepts",
            localField: "targetCode",
            foreignField: "code",
            as: "disease"
        }}
      ],
      as: "treatableConditions"
  }}
])`,
      },
    ],
  },
  {
    id: 'hypertension-management',
    name: 'Hypertension Management',
    description: 'Hypertension, treatments, and cardiovascular associations',
    conceptCode: 'I10',
    icon: '❤️',
    mongoQueries: [
      {
        title: 'Find Hypertension Concept',
        description: 'ICD-10 code lookup for essential hypertension',
        query: `db.concepts.findOne({ code: "I10" })`,
      },
      {
        title: 'Find Treatment Options',
        description: 'Reverse lookup: drugs that treat hypertension',
        query: `db.relationships.aggregate([
  { $match: {
      targetCode: "I10",
      relationshipType: "treats"
  }},
  { $lookup: {
      from: "concepts",
      localField: "sourceCode",
      foreignField: "code",
      as: "medication"
  }}
])`,
      },
      {
        title: 'Get Associated Conditions',
        description: 'Find comorbidities and complications',
        query: `db.relationships.find({
  $or: [
    { sourceCode: "I10", relationshipType: "associated-with" },
    { targetCode: "I10", relationshipType: "associated-with" }
  ]
})`,
      },
    ],
  },
  {
    id: 'cardiovascular-disease',
    name: 'Cardiovascular Disease Network',
    description: 'Ischemic heart disease and related conditions',
    conceptCode: 'I25.10',
    icon: '🫀',
    mongoQueries: [
      {
        title: 'Find Heart Disease Concept',
        description: 'Lookup atherosclerotic heart disease',
        query: `db.concepts.findOne({ code: "I25.10" })`,
      },
      {
        title: 'Get Ancestor Path',
        description: 'Retrieve full hierarchy path to root category',
        query: `db.hierarchies.aggregate([
  { $match: { code: "I25.10" }},
  { $lookup: {
      from: "concepts",
      localField: "ancestors",
      foreignField: "code",
      as: "ancestorConcepts"
  }}
])`,
      },
      {
        title: 'Multi-Hop Graph Traversal',
        description: '$graphLookup to find treatment cascades and comorbidity networks',
        query: `db.concepts.aggregate([
  { $match: { code: "I25.10" }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$code",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "treatmentNetwork",
      maxDepth: 3,
      depthField: "hops",
      restrictSearchWithMatch: {
        relationshipType: {
          $in: ["treats", "associated-with", "causes"]
        }
      }
  }},
  { $unwind: "$treatmentNetwork" },
  { $group: {
      _id: "$treatmentNetwork.relationshipType",
      count: { $sum: 1 },
      connections: { $push: "$treatmentNetwork" }
  }}
])`,
      },
    ],
  },
  {
    id: 'diabetes-snomed',
    name: 'Diabetes (SNOMED-CT)',
    description: 'SNOMED-CT diabetes taxonomy with semantic relationships',
    conceptCode: '73211009',
    icon: '🔬',
    mongoQueries: [
      {
        title: 'Find SNOMED Concept',
        description: 'Query by code and ontology type',
        query: `db.concepts.findOne({
  code: "73211009",
  ontologyType: "SNOMED-CT"
})`,
      },
      {
        title: 'Get Subtypes with Properties',
        description: 'Find all diabetes subtypes with semantic tags',
        query: `db.concepts.find({
  parentCode: "73211009",
  "properties.semanticTag": "disorder"
})`,
      },
      {
        title: 'Cross-Ontology Mapping',
        description: 'Find equivalent ICD-10 codes',
        query: `db.mappings.aggregate([
  { $match: {
      sourceCode: "73211009",
      sourceOntology: "SNOMED-CT"
  }},
  { $lookup: {
      from: "concepts",
      localField: "targetCode",
      foreignField: "code",
      as: "icd10Concept"
  }},
  { $sort: { confidence: -1 }}
])`,
      },
    ],
  },
  {
    id: 'statin-therapy',
    name: 'Statin Therapy',
    description: 'Atorvastatin and cardiovascular disease prevention',
    conceptCode: '197884',
    icon: '💊',
    mongoQueries: [
      {
        title: 'Find Statin Ingredient',
        description: 'Query atorvastatin with drug class filter',
        query: `db.concepts.findOne({
  code: "197884",
  "properties.drugClass": "Statins"
})`,
      },
      {
        title: 'Get Available Strengths',
        description: 'Find all tablet formulations',
        query: `db.concepts.find({
  parentCode: "197884",
  "properties.doseForm": "Oral Tablet"
})`,
      },
      {
        title: 'Text Search Alternative',
        description: 'Full-text search using text index',
        query: `db.concepts.find({
  $text: { $search: "atorvastatin statin" }
}).sort({ score: { $meta: "textScore" } })`,
      },
    ],
  },
  {
    id: 'ckd-progression',
    name: 'CKD Stage Progression',
    description: 'Chronic kidney disease stages 1-5 with GFR tracking',
    conceptCode: 'N18',
    icon: '🫘',
    mongoQueries: [
      {
        title: 'Find All CKD Stages',
        description: 'Query all 5 stages with GFR ranges',
        query: `db.concepts.find({
  parentCode: "N18",
  "properties.category": "disease-stage"
}).sort({ "properties.stage": 1 })`,
      },
      {
        title: 'Stage Progression Chain',
        description: '$graphLookup to map progression from Stage 1 → 5',
        query: `db.relationships.aggregate([
  { $match: {
      sourceCode: "N18.1",
      relationshipType: "progresses-to"
  }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$targetCode",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "futureStages",
      maxDepth: 4,
      depthField: "stagesAway",
      restrictSearchWithMatch: {
        relationshipType: "progresses-to"
      }
  }},
  { $lookup: {
      from: "concepts",
      localField: "futureStages.targetCode",
      foreignField: "code",
      as: "stageConcepts"
  }},
  { $project: {
      totalStages: { $size: "$futureStages" },
      stages: {
        $map: {
          input: "$stageConcepts",
          as: "stage",
          in: {
            code: "$$stage.code",
            name: "$$stage.name",
            stage: "$$stage.properties.stage",
            gfr: "$$stage.properties.gfr"
          }
        }
      }
  }}
])`,
      },
      {
        title: 'CKD Causation Network',
        description: 'Find all conditions that cause or contribute to CKD',
        query: `db.relationships.aggregate([
  { $match: {
      targetCode: { $regex: "^N18" },
      relationshipType: { $in: ["causes", "progresses-to", "associated-with"] }
  }},
  { $lookup: {
      from: "concepts",
      localField: "sourceCode",
      foreignField: "code",
      as: "source"
  }},
  { $unwind: "$source" },
  { $group: {
      _id: "$relationshipType",
      count: { $sum: 1 },
      conditions: {
        $push: {
          code: "$source.code",
          name: "$source.name",
          ontology: "$source.ontologyType"
        }
      }
  }}
])`,
      },
    ],
  },
  {
    id: 'sglt2-benefits',
    name: 'SGLT2 Inhibitor Multi-Benefit',
    description: 'Empagliflozin treating diabetes + protecting heart & kidneys',
    conceptCode: '321208',
    icon: '🛡️',
    mongoQueries: [
      {
        title: 'Find SGLT2 Inhibitor',
        description: 'Query empagliflozin with cardio/renoprotective properties',
        query: `db.concepts.findOne({
  code: "321208",
  "properties.cardioprotective": true,
  "properties.renoprotective": true
})`,
      },
      {
        title: 'Multi-Indication Treatment Graph',
        description: 'Find all conditions this drug treats, prevents, or slows',
        query: `db.relationships.aggregate([
  { $match: {
      sourceCode: { $in: ["321208", "1545653"] },
      relationshipType: {
        $in: ["treats", "prevents", "slows-progression"]
      }
  }},
  { $lookup: {
      from: "concepts",
      localField: "targetCode",
      foreignField: "code",
      as: "condition"
  }},
  { $unwind: "$condition" },
  { $group: {
      _id: "$relationshipType",
      diseases: {
        $push: {
          code: "$condition.code",
          name: "$condition.name",
          system: "$condition.properties.system",
          strength: "$strength"
        }
      }
  }}
])`,
      },
      {
        title: 'Comparative Drug Analysis',
        description: 'Compare SGLT2 vs metformin treatment scope',
        query: `db.relationships.aggregate([
  { $match: {
      sourceCode: { $in: ["321208", "5856"] },
      relationshipType: "treats"
  }},
  { $lookup: {
      from: "concepts",
      localField: "sourceCode",
      foreignField: "code",
      as: "drug"
  }},
  { $unwind: "$drug" },
  { $group: {
      _id: {
        drugName: "$drug.name",
        drugClass: "$drug.properties.drugClass"
      },
      diseasesTreated: { $sum: 1 },
      avgStrength: { $avg: "$strength" },
      targets: { $push: "$targetCode" }
  }},
  { $sort: { diseasesTreated: -1 }}
])`,
      },
    ],
  },
  {
    id: 'comorbidity-network',
    name: 'Triple Comorbidity Network',
    description: 'Diabetes + Hypertension + CKD interconnections',
    conceptCode: 'E11.22',
    icon: '🔗',
    mongoQueries: [
      {
        title: 'Find Triple Comorbidity',
        description: 'Query T2DM with CKD (links to hypertension)',
        query: `db.concepts.findOne({
  code: "E11.22",
  "properties.chronic": true
})`,
      },
      {
        title: 'Multi-Hop Comorbidity Graph',
        description: 'Traverse all associated conditions (3 hops)',
        query: `db.relationships.aggregate([
  { $match: {
      $or: [
        { sourceCode: "E11.22" },
        { targetCode: "E11.22" }
      ],
      relationshipType: {
        $in: ["associated-with", "causes", "includes"]
      }
  }},
  { $graphLookup: {
      from: "relationships",
      startWith: "$targetCode",
      connectFromField: "targetCode",
      connectToField: "sourceCode",
      as: "associatedNetwork",
      maxDepth: 3,
      restrictSearchWithMatch: {
        relationshipType: {
          $in: ["associated-with", "causes"]
        }
      }
  }},
  { $project: {
      primaryRelation: {
        source: "$sourceCode",
        target: "$targetCode",
        type: "$relationshipType"
      },
      secondaryRelations: { $size: "$associatedNetwork" },
      network: "$associatedNetwork"
  }}
])`,
      },
      {
        title: 'Polypharmacy Analysis',
        description: 'Find all drugs treating this comorbidity cluster',
        query: `db.relationships.aggregate([
  // Find conditions in comorbidity cluster
  { $match: {
      sourceCode: { $in: ["E11", "I10", "I13", "N18"] },
      targetCode: { $in: ["E11", "I10", "I13", "N18"] },
      relationshipType: "associated-with"
  }},
  // Get all codes in cluster
  { $group: {
      _id: null,
      conditions: { $addToSet: "$sourceCode" }
  }},
  // Find drugs treating any condition in cluster
  { $lookup: {
      from: "relationships",
      let: { conditionList: "$conditions" },
      pipeline: [
        { $match: {
            $expr: { $in: ["$targetCode", "$$conditionList"] },
            relationshipType: "treats"
        }},
        { $lookup: {
            from: "concepts",
            localField: "sourceCode",
            foreignField: "code",
            as: "drug"
        }},
        { $unwind: "$drug" }
      ],
      as: "treatments"
  }},
  { $unwind: "$treatments" },
  { $group: {
      _id: "$treatments.drug.code",
      drugName: { $first: "$treatments.drug.name" },
      drugClass: { $first: "$treatments.drug.properties.drugClass" },
      conditionsTreated: { $addToSet: "$treatments.targetCode" },
      treatmentCount: { $sum: 1 }
  }},
  { $sort: { treatmentCount: -1 }}
])`,
      },
    ],
  },
  {
    id: 'cross-ontology-mapping',
    name: 'Cross-Ontology Translation',
    description: 'ICD-10 ↔ SNOMED-CT mappings with confidence',
    conceptCode: 'E11',
    icon: '🔀',
    mongoQueries: [
      {
        title: 'Find All Mappings for T2DM',
        description: 'Get ICD-10 to SNOMED-CT translations',
        query: `db.mappings.aggregate([
  { $match: {
      sourceCode: { $regex: "^E11" },
      sourceOntology: "ICD-10"
  }},
  { $lookup: {
      from: "concepts",
      localField: "targetCode",
      foreignField: "code",
      as: "snomedConcept"
  }},
  { $unwind: "$snomedConcept" },
  { $sort: { confidence: -1 }},
  { $project: {
      icdCode: "$sourceCode",
      snomedCode: "$targetCode",
      snomedName: "$snomedConcept.name",
      mappingType: 1,
      confidence: 1
  }}
])`,
      },
      {
        title: 'Bidirectional Mapping Validation',
        description: 'Check if mappings exist in both directions',
        query: `db.mappings.aggregate([
  { $match: {
      sourceCode: "E11",
      sourceOntology: "ICD-10"
  }},
  { $lookup: {
      from: "mappings",
      let: {
        fwdTarget: "$targetCode",
        fwdSource: "$sourceCode"
      },
      pipeline: [
        { $match: {
            $expr: {
              $and: [
                { $eq: ["$sourceCode", "$$fwdTarget"] },
                { $eq: ["$targetCode", "$$fwdSource"] }
              ]
            }
        }}
      ],
      as: "reverseMapping"
  }},
  { $project: {
      sourceCode: 1,
      targetCode: 1,
      confidence: 1,
      hasBidirectional: {
        $gt: [{ $size: "$reverseMapping" }, 0]
      },
      reverseConfidence: {
        $arrayElemAt: ["$reverseMapping.confidence", 0]
      }
  }}
])`,
      },
      {
        title: 'Mapping Coverage Analysis',
        description: 'Group by mapping type and calculate statistics',
        query: `db.mappings.aggregate([
  { $match: { sourceOntology: "ICD-10" }},
  { $group: {
      _id: {
        mappingType: "$mappingType",
        targetOntology: "$targetOntology"
      },
      count: { $sum: 1 },
      avgConfidence: { $avg: "$confidence" },
      minConfidence: { $min: "$confidence" },
      maxConfidence: { $max: "$confidence" }
  }},
  { $sort: { "_id.mappingType": 1 }}
])`,
      },
    ],
  },
];

export default function SavedQueries({ onSelectConcept }: SavedQueriesProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [selectedQuery, setSelectedQuery] = useState<SavedQuery | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeQueryId, setActiveQueryId] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleQueryClick = async (query: SavedQuery) => {
    setLoading(query.id);
    try {
      const response = await fetch(`/api/concepts/${query.conceptCode}`);
      const data = await response.json();

      if (data.success) {
        onSelectConcept(data.data);
        setActiveQueryId(query.id);
      }
    } catch (error) {
      console.error('Error loading saved query:', error);
    } finally {
      setLoading(null);
    }
  };

  const handleShowQuery = (query: SavedQuery) => {
    setSelectedQuery(query);
    setShowModal(true);
    setCopiedIndex(null);
  };

  React.useEffect(() => {
    if (showModal && selectedQuery) {
      const modalContent = document.querySelector('.modal-content');
      if (modalContent) {
        modalContent.scrollTop = 0;
      }
    }
  }, [showModal, selectedQuery]);

  const handleCopyQuery = (query: string, index: number) => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(query).then(() => {
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
      });
    }
  };

  return (
    <>
      <div className="mongodb-card">
        <div className="px-6 py-5 border-b border-mongodb-slate-100">
          <h2 className="text-xl font-serif font-normal text-mongodb-black">Example Queries</h2>
          <p className="text-sm text-mongodb-slate-400 mt-1">
            Explore common healthcare ontology patterns with MongoDB
          </p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PREDEFINED_QUERIES.map((query) => (
              <div
                key={query.id}
                className={`relative bg-gradient-to-br from-mongodb-slate-50 to-white border-2 rounded-xl p-4 hover:shadow-mongodb-hover transition-all duration-200 ${
                  activeQueryId === query.id
                    ? 'border-mongodb-green shadow-mongodb'
                    : 'border-mongodb-slate-100 hover:border-mongodb-green-200'
                }`}
              >
                {loading === query.id && (
                  <div className="absolute inset-0 bg-white bg-opacity-75 rounded-xl flex items-center justify-center z-10">
                    <div className="animate-spin h-6 w-6 border-2 border-mongodb-green border-t-transparent rounded-full"></div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="text-3xl">{query.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-mongodb-slate-700 text-sm mb-1 truncate">
                      {query.name}
                    </h3>
                    <p className="text-xs text-mongodb-slate-500 line-clamp-2">
                      {query.description}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      <span className="mongodb-badge bg-mongodb-green-100 text-mongodb-green-dark font-mono">
                        {query.conceptCode}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleQueryClick(query)}
                    disabled={loading === query.id}
                    className="flex-1 px-3 py-2 text-xs font-semibold text-mongodb-slate-900 bg-mongodb-green hover:bg-mongodb-green-400 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Explore
                  </button>
                  <button
                    onClick={() => handleShowQuery(query)}
                    className="px-3 py-2 text-xs font-medium text-mongodb-slate-600 bg-mongodb-slate-50 hover:bg-mongodb-slate-100 rounded-lg transition-colors border border-mongodb-slate-200"
                    title="View MongoDB Queries"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 bg-mongodb-slate-50 border-t border-mongodb-slate-100 rounded-b-xl">
          <div className="flex items-center justify-between text-sm">
            <div className="text-mongodb-slate-600">
              <span className="font-bold text-mongodb-green-dark">{PREDEFINED_QUERIES.length}</span> example queries
              available
            </div>
            <div className="text-xs text-mongodb-slate-400">
              Click "Explore" to view concept or code icon to see queries
            </div>
          </div>
        </div>
      </div>

      {showModal && selectedQuery && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{selectedQuery.icon}</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedQuery.name}
                  </h3>
                  <p className="text-sm text-gray-500">{selectedQuery.description}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="px-6 py-4 overflow-y-auto max-h-[calc(90vh-140px)] modal-content">
              <div className="space-y-6">
                {selectedQuery.mongoQueries.map((query, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900 text-sm">{query.title}</h4>
                        <p className="text-xs text-gray-600 mt-1">{query.description}</p>
                      </div>
                      <button
                        onClick={() => handleCopyQuery(query.query, index)}
                        className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-md transition-colors flex items-center gap-1"
                        title="Copy to clipboard"
                      >
                        {copiedIndex === index ? (
                          <>
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Copied!
                          </>
                        ) : (
                          <>
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <div className="bg-mongodb-slate-900 p-5 overflow-x-auto">
                      <pre
                        className="mongodb-query whitespace-pre"
                        dangerouslySetInnerHTML={{ __html: highlightMongoQuery(query.query) }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 bg-gradient-to-br from-mongodb-green-50 to-mongodb-green-100 border border-mongodb-green-200 rounded-xl p-5 shadow-mongodb">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center p-1 shadow-sm">
                    <img
                      src="https://d2lgmzy8vjj79z.cloudfront.net/mongodb.svg"
                      alt="MongoDB"
                      className="w-full h-full"
                    />
                  </div>
                  <h4 className="font-bold text-mongodb-green-dark text-sm">
                    MongoDB Capabilities Demonstrated
                  </h4>
                </div>
                <ul className="text-xs text-mongodb-slate-700 space-y-2 ml-1">
                  {selectedQuery.mongoQueries.some((q) =>
                    q.query.includes('findOne') || q.query.includes('find(')
                  ) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>Indexed lookups for fast code-based queries</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) => q.query.includes('$lookup')) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>$lookup joins for cross-collection relationships</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) => q.query.includes('$graphLookup')) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>$graphLookup for recursive hierarchy traversal</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) => q.query.includes('aggregate')) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>Aggregation pipelines for complex data transformations</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) => q.query.includes('$text')) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>Atlas Search with relevance scoring</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) =>
                    q.query.includes('properties.')
                  ) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>Property-based filtering on flexible document schemas</span>
                    </li>
                  )}
                  {selectedQuery.mongoQueries.some((q) => q.query.includes('$group')) && (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      <span>Grouping and faceted aggregation</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
