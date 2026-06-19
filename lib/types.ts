import { ObjectId } from "mongodb";

export interface Concept {
  _id?: ObjectId;
  code: string;
  name: string;
  description: string;
  ontologyType: "ICD-10" | "SNOMED-CT" | "RxNorm" | "LOINC";
  version: string;
  status: "active" | "deprecated" | "replaced";
  parentCode?: string;
  parentCodes?: string[];
  properties?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Relationship {
  _id?: ObjectId;
  sourceCode: string;
  targetCode: string;
  relationshipType:
    | "is-a"
    | "part-of"
    | "treats"
    | "causes"
    | "associated-with"
    | "contraindicated";
  ontologyType: string;
  strength?: number;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Hierarchy {
  _id?: ObjectId;
  code: string;
  path: string;
  level: number;
  ancestors: string[];
  ontologyType: string;
}

export interface Mapping {
  _id?: ObjectId;
  sourceCode: string;
  sourceOntology: string;
  targetCode: string;
  targetOntology: string;
  mappingType: "exact" | "narrow" | "broad" | "related";
  confidence: number;
  createdAt: Date;
}

export interface SearchResult {
  concept: Concept;
  score?: number;
  highlights?: string[];
}

export interface NodeTypeDefinition {
  id: string;
  label: string;
  description?: string;
  /** Heuristics to recognize this type from existing concept document fields */
  match?: {
    properties?: Record<string, unknown>;
    codePattern?: string;
  };
}

export interface RelationshipRule {
  type: Relationship["relationshipType"];
  sourceNodeType: string;
  targetNodeType: string;
  /** Populated for cross-ontology rules */
  targetOntologyId?: string;
  description?: string;
}

export interface OntologyDefinition {
  _id?: ObjectId;
  ontologyId: string;
  name: string;
  version: string;
  description?: string;
  nodeTypes: NodeTypeDefinition[];
  relationshipRules: RelationshipRule[];
  createdAt: Date;
  updatedAt: Date;
}
