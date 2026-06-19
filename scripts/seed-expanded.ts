import * as dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { ontologyDefinitions } from "./data/ontologyDefinitions";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DATABASE!;

const expandedConcepts = [
  // Level 1: Root disease categories
  {
    code: "E00-E89",
    name: "Endocrine, Nutritional and Metabolic Diseases",
    description: "Diseases of endocrine glands and metabolic disorders",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    properties: { category: "root", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  // Level 2: Diabetes category
  {
    code: "E10-E14",
    name: "Diabetes Mellitus",
    description: "Group of metabolic diseases characterized by hyperglycemia",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E00-E89",
    properties: { category: "disease-group", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  // Level 3: Specific diabetes types
  {
    code: "E10",
    name: "Type 1 Diabetes Mellitus",
    description: "Diabetes mellitus due to autoimmune beta-cell destruction",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E10-E14",
    properties: { category: "disease", level: 3, onset: "typically childhood" },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11",
    name: "Type 2 Diabetes Mellitus",
    description:
      "Diabetes mellitus due to insulin resistance and relative insulin deficiency",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E10-E14",
    properties: { category: "disease", level: 3, onset: "typically adult" },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  // Level 4: T2DM with complications
  {
    code: "E11.9",
    name: "Type 2 Diabetes Mellitus without complications",
    description: "Type 2 diabetes mellitus with no documented complications",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: { category: "disease-variant", level: 4, complication: "none" },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.2",
    name: "Type 2 Diabetes Mellitus with kidney complications",
    description: "Type 2 diabetes with diabetic nephropathy",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "disease-variant",
      level: 4,
      complication: "renal",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.3",
    name: "Type 2 Diabetes Mellitus with ophthalmic complications",
    description:
      "Type 2 diabetes with diabetic retinopathy or other eye complications",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "disease-variant",
      level: 4,
      complication: "ophthalmic",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.4",
    name: "Type 2 Diabetes Mellitus with neurological complications",
    description: "Type 2 diabetes with diabetic neuropathy",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "disease-variant",
      level: 4,
      complication: "neurological",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.6",
    name: "Type 2 Diabetes Mellitus with other complications",
    description: "Type 2 diabetes with other specified complications",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "disease-variant",
      level: 4,
      complication: "other",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  // Level 5: Specific complications
  {
    code: "E11.21",
    name: "Type 2 Diabetes Mellitus with diabetic nephropathy",
    description: "Type 2 diabetes with kidney damage",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11.2",
    properties: { category: "disease-specific", level: 5, organ: "kidney" },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.22",
    name: "Type 2 Diabetes Mellitus with diabetic chronic kidney disease",
    description: "Type 2 diabetes with CKD",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11.2",
    properties: {
      category: "disease-specific",
      level: 5,
      organ: "kidney",
      chronic: true,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.311",
    name: "Type 2 Diabetes Mellitus with unspecified diabetic retinopathy with macular edema",
    description: "Type 2 diabetes with retinopathy and macular edema",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11.3",
    properties: { category: "disease-specific", level: 5, organ: "eye" },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.40",
    name: "Type 2 Diabetes Mellitus with diabetic neuropathy, unspecified",
    description: "Type 2 diabetes with nerve damage",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11.4",
    properties: {
      category: "disease-specific",
      level: 5,
      organ: "nervous-system",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.65",
    name: "Type 2 Diabetes Mellitus with hyperglycemia",
    description: "Type 2 diabetes with high blood sugar",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11.6",
    properties: {
      category: "disease-specific",
      level: 5,
      symptom: "hyperglycemia",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // Cardiovascular diseases (related comorbidities)
  {
    code: "I00-I99",
    name: "Diseases of the Circulatory System",
    description: "Heart and blood vessel diseases",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    properties: { category: "root", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "I10-I15",
    name: "Hypertensive Diseases",
    description: "High blood pressure disorders",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "I00-I99",
    properties: { category: "disease-group", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "I10",
    name: "Essential (primary) Hypertension",
    description: "High blood pressure with no identifiable cause",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "I10-I15",
    properties: { category: "disease", level: 3 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "I20-I25",
    name: "Ischemic Heart Diseases",
    description: "Heart diseases caused by reduced blood flow",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "I00-I99",
    properties: { category: "disease-group", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "I25.10",
    name: "Atherosclerotic Heart Disease",
    description: "Coronary artery disease without angina",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "I20-I25",
    properties: { category: "disease", level: 3 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // SNOMED-CT concepts
  {
    code: "73211009",
    name: "Diabetes Mellitus",
    description:
      "A metabolic disorder characterized by high blood glucose levels",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: { semanticTag: "disorder", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "44054006",
    name: "Type 2 Diabetes Mellitus",
    description: "Diabetes mellitus type 2 (disorder)",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    parentCode: "73211009",
    properties: { semanticTag: "disorder", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "46635009",
    name: "Type 1 Diabetes Mellitus",
    description: "Diabetes mellitus type 1 (disorder)",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    parentCode: "73211009",
    properties: { semanticTag: "disorder", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "127013003",
    name: "Diabetic Retinopathy",
    description: "Retinal disorder caused by diabetes",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    parentCode: "44054006",
    properties: { semanticTag: "disorder", level: 3, complication: true },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "127014009",
    name: "Diabetic Nephropathy",
    description: "Kidney disorder caused by diabetes",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    parentCode: "44054006",
    properties: { semanticTag: "disorder", level: 3, complication: true },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "38341003",
    name: "Hypertensive Disorder",
    description: "A condition characterized by elevated blood pressure",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: { semanticTag: "disorder", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "59621000",
    name: "Essential Hypertension",
    description: "Primary hypertension (disorder)",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    parentCode: "38341003",
    properties: { semanticTag: "disorder", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "29089004",
    name: "Ischemic Heart Disease",
    description: "Heart disease caused by reduced blood flow",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: { semanticTag: "disorder", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // RxNorm - Medications
  {
    code: "5856",
    name: "Metformin",
    description:
      "An oral antihyperglycemic agent used for treating type 2 diabetes",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    properties: { termType: "ingredient", drugClass: "Biguanides", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "860975",
    name: "Metformin Hydrochloride 500 MG Oral Tablet",
    description: "Metformin 500mg tablet formulation",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "5856",
    properties: {
      termType: "SCD",
      strength: "500 MG",
      doseForm: "Oral Tablet",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "861004",
    name: "Metformin Hydrochloride 850 MG Oral Tablet",
    description: "Metformin 850mg tablet formulation",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "5856",
    properties: {
      termType: "SCD",
      strength: "850 MG",
      doseForm: "Oral Tablet",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "861007",
    name: "Metformin Hydrochloride 1000 MG Oral Tablet",
    description: "Metformin 1000mg tablet formulation",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "5856",
    properties: {
      termType: "SCD",
      strength: "1000 MG",
      doseForm: "Oral Tablet",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "253182",
    name: "Metformin Hydrochloride 500 MG Extended Release Oral Tablet",
    description: "Metformin 500mg extended release formulation",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "5856",
    properties: {
      termType: "SCD",
      strength: "500 MG",
      doseForm: "Extended Release",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "274332",
    name: "Insulin",
    description: "Hormone that regulates blood glucose",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    properties: { termType: "ingredient", drugClass: "Antidiabetic", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "106892",
    name: "Insulin Glargine",
    description: "Long-acting insulin analog",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "274332",
    properties: { termType: "ingredient", duration: "long-acting", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "261542",
    name: "Insulin Lispro",
    description: "Rapid-acting insulin analog",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "274332",
    properties: { termType: "ingredient", duration: "rapid-acting", level: 2 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "351297",
    name: "Lisinopril",
    description: "ACE inhibitor for hypertension and heart failure",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    properties: {
      termType: "ingredient",
      drugClass: "ACE Inhibitors",
      level: 1,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "314076",
    name: "Lisinopril 10 MG Oral Tablet",
    description: "Lisinopril 10mg tablet",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "351297",
    properties: {
      termType: "SCD",
      strength: "10 MG",
      doseForm: "Oral Tablet",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "197884",
    name: "Atorvastatin",
    description: "HMG-CoA reductase inhibitor (statin) for cholesterol",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    properties: { termType: "ingredient", drugClass: "Statins", level: 1 },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "617310",
    name: "Atorvastatin 20 MG Oral Tablet",
    description: "Atorvastatin 20mg tablet",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    parentCode: "197884",
    properties: {
      termType: "SCD",
      strength: "20 MG",
      doseForm: "Oral Tablet",
      level: 2,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const expandedRelationships = [
  // Metformin treats diabetes
  {
    sourceCode: "5856",
    targetCode: "E11",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.95,
    createdAt: new Date(),
  },
  {
    sourceCode: "5856",
    targetCode: "44054006",
    relationshipType: "treats",
    ontologyType: "RxNorm-SNOMED",
    strength: 0.95,
    createdAt: new Date(),
  },
  {
    sourceCode: "860975",
    targetCode: "E11",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.95,
    createdAt: new Date(),
  },

  // Insulin treats diabetes
  {
    sourceCode: "274332",
    targetCode: "E10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.98,
    createdAt: new Date(),
  },
  {
    sourceCode: "274332",
    targetCode: "E11",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.85,
    createdAt: new Date(),
  },
  {
    sourceCode: "106892",
    targetCode: "E10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.98,
    createdAt: new Date(),
  },
  {
    sourceCode: "261542",
    targetCode: "E10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.98,
    createdAt: new Date(),
  },

  // Lisinopril treats hypertension
  {
    sourceCode: "351297",
    targetCode: "I10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.92,
    createdAt: new Date(),
  },
  {
    sourceCode: "314076",
    targetCode: "I10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.92,
    createdAt: new Date(),
  },

  // Atorvastatin and cardiovascular disease
  {
    sourceCode: "197884",
    targetCode: "I25.10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.88,
    createdAt: new Date(),
  },
  {
    sourceCode: "617310",
    targetCode: "I25.10",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.88,
    createdAt: new Date(),
  },

  // Disease associations and comorbidities
  {
    sourceCode: "E11",
    targetCode: "I10",
    relationshipType: "associated-with",
    ontologyType: "ICD-10",
    strength: 0.75,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11",
    targetCode: "I25.10",
    relationshipType: "associated-with",
    ontologyType: "ICD-10",
    strength: 0.68,
    createdAt: new Date(),
  },
  {
    sourceCode: "I10",
    targetCode: "I25.10",
    relationshipType: "associated-with",
    ontologyType: "ICD-10",
    strength: 0.72,
    createdAt: new Date(),
  },

  // Diabetes causes complications
  {
    sourceCode: "E11",
    targetCode: "E11.2",
    relationshipType: "causes",
    ontologyType: "ICD-10",
    strength: 0.65,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11",
    targetCode: "E11.3",
    relationshipType: "causes",
    ontologyType: "ICD-10",
    strength: 0.6,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11",
    targetCode: "E11.4",
    relationshipType: "causes",
    ontologyType: "ICD-10",
    strength: 0.58,
    createdAt: new Date(),
  },
  {
    sourceCode: "44054006",
    targetCode: "127013003",
    relationshipType: "causes",
    ontologyType: "SNOMED-CT",
    strength: 0.6,
    createdAt: new Date(),
  },
  {
    sourceCode: "44054006",
    targetCode: "127014009",
    relationshipType: "causes",
    ontologyType: "SNOMED-CT",
    strength: 0.65,
    createdAt: new Date(),
  },

  // Hierarchical is-a relationships
  {
    sourceCode: "E11.9",
    targetCode: "E11",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.2",
    targetCode: "E11",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.3",
    targetCode: "E11",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.4",
    targetCode: "E11",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.21",
    targetCode: "E11.2",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.22",
    targetCode: "E11.2",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "44054006",
    targetCode: "73211009",
    relationshipType: "is-a",
    ontologyType: "SNOMED-CT",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "46635009",
    targetCode: "73211009",
    relationshipType: "is-a",
    ontologyType: "SNOMED-CT",
    strength: 1.0,
    createdAt: new Date(),
  },
];

const expandedHierarchies = [
  // ICD-10 hierarchies
  {
    code: "E10-E14",
    path: "/E00-E89/E10-E14",
    level: 2,
    ancestors: ["E00-E89"],
    ontologyType: "ICD-10",
  },
  {
    code: "E10",
    path: "/E00-E89/E10-E14/E10",
    level: 3,
    ancestors: ["E00-E89", "E10-E14"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11",
    path: "/E00-E89/E10-E14/E11",
    level: 3,
    ancestors: ["E00-E89", "E10-E14"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.9",
    path: "/E00-E89/E10-E14/E11/E11.9",
    level: 4,
    ancestors: ["E00-E89", "E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.2",
    path: "/E00-E89/E10-E14/E11/E11.2",
    level: 4,
    ancestors: ["E00-E89", "E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.21",
    path: "/E00-E89/E10-E14/E11/E11.2/E11.21",
    level: 5,
    ancestors: ["E00-E89", "E10-E14", "E11", "E11.2"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.22",
    path: "/E00-E89/E10-E14/E11/E11.2/E11.22",
    level: 5,
    ancestors: ["E00-E89", "E10-E14", "E11", "E11.2"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.3",
    path: "/E00-E89/E10-E14/E11/E11.3",
    level: 4,
    ancestors: ["E00-E89", "E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.311",
    path: "/E00-E89/E10-E14/E11/E11.3/E11.311",
    level: 5,
    ancestors: ["E00-E89", "E10-E14", "E11", "E11.3"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.4",
    path: "/E00-E89/E10-E14/E11/E11.4",
    level: 4,
    ancestors: ["E00-E89", "E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.40",
    path: "/E00-E89/E10-E14/E11/E11.4/E11.40",
    level: 5,
    ancestors: ["E00-E89", "E10-E14", "E11", "E11.4"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.6",
    path: "/E00-E89/E10-E14/E11/E11.6",
    level: 4,
    ancestors: ["E00-E89", "E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.65",
    path: "/E00-E89/E10-E14/E11/E11.6/E11.65",
    level: 5,
    ancestors: ["E00-E89", "E10-E14", "E11", "E11.6"],
    ontologyType: "ICD-10",
  },

  {
    code: "I10-I15",
    path: "/I00-I99/I10-I15",
    level: 2,
    ancestors: ["I00-I99"],
    ontologyType: "ICD-10",
  },
  {
    code: "I10",
    path: "/I00-I99/I10-I15/I10",
    level: 3,
    ancestors: ["I00-I99", "I10-I15"],
    ontologyType: "ICD-10",
  },
  {
    code: "I20-I25",
    path: "/I00-I99/I20-I25",
    level: 2,
    ancestors: ["I00-I99"],
    ontologyType: "ICD-10",
  },
  {
    code: "I25.10",
    path: "/I00-I99/I20-I25/I25.10",
    level: 3,
    ancestors: ["I00-I99", "I20-I25"],
    ontologyType: "ICD-10",
  },

  // SNOMED hierarchies
  {
    code: "44054006",
    path: "/73211009/44054006",
    level: 2,
    ancestors: ["73211009"],
    ontologyType: "SNOMED-CT",
  },
  {
    code: "46635009",
    path: "/73211009/46635009",
    level: 2,
    ancestors: ["73211009"],
    ontologyType: "SNOMED-CT",
  },
  {
    code: "127013003",
    path: "/73211009/44054006/127013003",
    level: 3,
    ancestors: ["73211009", "44054006"],
    ontologyType: "SNOMED-CT",
  },
  {
    code: "127014009",
    path: "/73211009/44054006/127014009",
    level: 3,
    ancestors: ["73211009", "44054006"],
    ontologyType: "SNOMED-CT",
  },
  {
    code: "59621000",
    path: "/38341003/59621000",
    level: 2,
    ancestors: ["38341003"],
    ontologyType: "SNOMED-CT",
  },

  // RxNorm hierarchies
  {
    code: "860975",
    path: "/5856/860975",
    level: 2,
    ancestors: ["5856"],
    ontologyType: "RxNorm",
  },
  {
    code: "861004",
    path: "/5856/861004",
    level: 2,
    ancestors: ["5856"],
    ontologyType: "RxNorm",
  },
  {
    code: "861007",
    path: "/5856/861007",
    level: 2,
    ancestors: ["5856"],
    ontologyType: "RxNorm",
  },
  {
    code: "253182",
    path: "/5856/253182",
    level: 2,
    ancestors: ["5856"],
    ontologyType: "RxNorm",
  },
  {
    code: "106892",
    path: "/274332/106892",
    level: 2,
    ancestors: ["274332"],
    ontologyType: "RxNorm",
  },
  {
    code: "261542",
    path: "/274332/261542",
    level: 2,
    ancestors: ["274332"],
    ontologyType: "RxNorm",
  },
  {
    code: "314076",
    path: "/351297/314076",
    level: 2,
    ancestors: ["351297"],
    ontologyType: "RxNorm",
  },
  {
    code: "617310",
    path: "/197884/617310",
    level: 2,
    ancestors: ["197884"],
    ontologyType: "RxNorm",
  },
];

const expandedMappings = [
  {
    sourceCode: "E11",
    sourceOntology: "ICD-10",
    targetCode: "44054006",
    targetOntology: "SNOMED-CT",
    mappingType: "exact",
    confidence: 0.98,
    createdAt: new Date(),
  },
  {
    sourceCode: "44054006",
    sourceOntology: "SNOMED-CT",
    targetCode: "E11",
    targetOntology: "ICD-10",
    mappingType: "exact",
    confidence: 0.98,
    createdAt: new Date(),
  },
  {
    sourceCode: "E10",
    sourceOntology: "ICD-10",
    targetCode: "46635009",
    targetOntology: "SNOMED-CT",
    mappingType: "exact",
    confidence: 0.97,
    createdAt: new Date(),
  },
  {
    sourceCode: "I10",
    sourceOntology: "ICD-10",
    targetCode: "38341003",
    targetOntology: "SNOMED-CT",
    mappingType: "broad",
    confidence: 0.85,
    createdAt: new Date(),
  },
  {
    sourceCode: "I10",
    sourceOntology: "ICD-10",
    targetCode: "59621000",
    targetOntology: "SNOMED-CT",
    mappingType: "exact",
    confidence: 0.95,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.2",
    sourceOntology: "ICD-10",
    targetCode: "127014009",
    targetOntology: "SNOMED-CT",
    mappingType: "related",
    confidence: 0.88,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.3",
    sourceOntology: "ICD-10",
    targetCode: "127013003",
    targetOntology: "SNOMED-CT",
    mappingType: "related",
    confidence: 0.86,
    createdAt: new Date(),
  },
];

async function seedExpanded() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(dbName);

    await db.collection("concepts").deleteMany({});
    await db.collection("relationships").deleteMany({});
    await db.collection("hierarchies").deleteMany({});
    await db.collection("mappings").deleteMany({});
    await db.collection("ontology_definitions").deleteMany({});

    console.log("Cleared existing data");

    await db.collection("concepts").insertMany(expandedConcepts);
    console.log(`Inserted ${expandedConcepts.length} concepts`);

    await db.collection("relationships").insertMany(expandedRelationships);
    console.log(`Inserted ${expandedRelationships.length} relationships`);

    await db.collection("hierarchies").insertMany(expandedHierarchies);
    console.log(`Inserted ${expandedHierarchies.length} hierarchies`);

    await db.collection("mappings").insertMany(expandedMappings);
    console.log(`Inserted ${expandedMappings.length} mappings`);

    await db.collection("ontology_definitions").insertMany(ontologyDefinitions);
    console.log(`Inserted ${ontologyDefinitions.length} ontology definitions`);

    await db.collection("concepts").createIndex({ code: 1 }, { unique: true });
    await db
      .collection("concepts")
      .createIndex({ name: "text", description: "text" });
    await db.collection("concepts").createIndex({ ontologyType: 1 });
    await db.collection("concepts").createIndex({ status: 1 });
    await db.collection("concepts").createIndex({ parentCode: 1 });

    await db.collection("relationships").createIndex({ sourceCode: 1 });
    await db.collection("relationships").createIndex({ targetCode: 1 });
    await db.collection("relationships").createIndex({ relationshipType: 1 });

    await db
      .collection("hierarchies")
      .createIndex({ code: 1 }, { unique: true });
    await db.collection("hierarchies").createIndex({ ancestors: 1 });

    await db
      .collection("mappings")
      .createIndex({ sourceCode: 1, sourceOntology: 1 });
    await db
      .collection("mappings")
      .createIndex({ targetCode: 1, targetOntology: 1 });

    await db
      .collection("ontology_definitions")
      .createIndex({ ontologyId: 1 }, { unique: true });
    await db
      .collection("ontology_definitions")
      .createIndex({ "nodeTypes.id": 1 });

    console.log("Created indexes");

    console.log("\n✅ Database seeded with expanded data successfully!");
    console.log(
      `   - ${expandedConcepts.length} concepts across 5 levels of depth`,
    );
    console.log(`   - ${expandedRelationships.length} relationships`);
    console.log(`   - ${expandedHierarchies.length} hierarchy records`);
    console.log(`   - ${expandedMappings.length} cross-ontology mappings`);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedExpanded();
