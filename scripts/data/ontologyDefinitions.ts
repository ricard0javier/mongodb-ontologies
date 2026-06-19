import { OntologyDefinition } from "../../lib/types";

export const ontologyDefinitions: Omit<OntologyDefinition, "_id">[] = [
  {
    ontologyId: "ICD-10",
    name: "International Classification of Diseases, 10th Revision",
    version: "2024",
    description:
      "WHO standard for classifying diseases and health conditions used globally for clinical documentation and billing.",
    nodeTypes: [
      {
        id: "category",
        label: "Category",
        description: "Top-level grouping of related diagnoses (e.g., E10-E14 Diabetes group)",
        match: {
          codePattern: "^[A-Z]\\d{2}-[A-Z]\\d{2}$",
        },
      },
      {
        id: "diagnosis",
        label: "Diagnosis",
        description: "Specific disease or condition with an ICD-10 code",
        match: {
          properties: { category: {} },
        },
      },
    ],
    relationshipRules: [
      {
        type: "is-a",
        sourceNodeType: "diagnosis",
        targetNodeType: "diagnosis",
        description: "Subtype relationship within ICD-10 hierarchy (e.g., E11.9 is-a E11)",
      },
      {
        type: "is-a",
        sourceNodeType: "diagnosis",
        targetNodeType: "category",
        description: "Diagnosis belongs to an ICD-10 category group",
      },
      {
        type: "associated-with",
        sourceNodeType: "diagnosis",
        targetNodeType: "diagnosis",
        description: "Clinically observed comorbidity or co-occurrence",
      },
      {
        type: "causes",
        sourceNodeType: "diagnosis",
        targetNodeType: "diagnosis",
        description: "One condition is a known cause or risk factor for another",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    ontologyId: "SNOMED-CT",
    name: "Systematized Nomenclature of Medicine - Clinical Terms",
    version: "2024-03",
    description:
      "Comprehensive clinical terminology covering diseases, procedures, findings, and body structures with formal logic definitions.",
    nodeTypes: [
      {
        id: "disorder",
        label: "Disorder",
        description: "A clinical disorder or disease concept as defined by SNOMED",
        match: {
          properties: { semanticTag: "disorder" },
        },
      },
      {
        id: "finding",
        label: "Finding",
        description: "Observable clinical finding",
        match: {
          properties: { semanticTag: "finding" },
        },
      },
    ],
    relationshipRules: [
      {
        type: "is-a",
        sourceNodeType: "disorder",
        targetNodeType: "disorder",
        description: "Subtype relationship in SNOMED concept hierarchy",
      },
      {
        type: "associated-with",
        sourceNodeType: "disorder",
        targetNodeType: "finding",
        description: "Disorder associated with a clinical finding",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    ontologyId: "RxNorm",
    name: "RxNorm",
    version: "2024",
    description:
      "NLM clinical drug nomenclature providing normalized names for clinical drugs and links to many drug vocabularies.",
    nodeTypes: [
      {
        id: "ingredient",
        label: "Ingredient",
        description: "Active pharmaceutical ingredient (termType: IN)",
        match: {
          properties: { termType: "ingredient" },
        },
      },
      {
        id: "clinical-drug",
        label: "Clinical Drug",
        description: "Specific drug formulation with dose and form (termType: SCD)",
        match: {
          properties: { termType: "SCD" },
        },
      },
    ],
    relationshipRules: [
      {
        type: "is-a",
        sourceNodeType: "clinical-drug",
        targetNodeType: "ingredient",
        description: "A clinical drug formulation is derived from its active ingredient",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    ontologyId: "cross-ontology",
    name: "Cross-Ontology Relationships",
    version: "1.0",
    description:
      "Semantic relationships that span multiple ontologies, linking drugs, diseases, and clinical findings across ICD-10, SNOMED-CT, and RxNorm.",
    nodeTypes: [],
    relationshipRules: [
      {
        type: "treats",
        sourceNodeType: "ingredient",
        targetNodeType: "diagnosis",
        targetOntologyId: "ICD-10",
        description: "RxNorm ingredient treats an ICD-10 diagnosis per clinical guidelines",
      },
      {
        type: "causes",
        sourceNodeType: "diagnosis",
        targetNodeType: "disorder",
        targetOntologyId: "SNOMED-CT",
        description: "An ICD-10 diagnosis is a risk factor for a SNOMED-CT disorder",
      },
      {
        type: "associated-with",
        sourceNodeType: "diagnosis",
        targetNodeType: "disorder",
        targetOntologyId: "SNOMED-CT",
        description: "Comorbidity link between an ICD-10 diagnosis and a SNOMED-CT disorder",
      },
      {
        type: "contraindicated",
        sourceNodeType: "ingredient",
        targetNodeType: "disorder",
        targetOntologyId: "SNOMED-CT",
        description: "RxNorm ingredient is contraindicated in the presence of a SNOMED-CT disorder",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];
