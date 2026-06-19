import * as dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { ontologyDefinitions } from "./data/ontologyDefinitions";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DATABASE!;

const sampleConcepts = [
  {
    code: "E11",
    name: "Type 2 Diabetes Mellitus",
    description:
      "A chronic condition affecting the way the body processes blood sugar (glucose)",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E10-E14",
    properties: {
      category: "Endocrine, nutritional and metabolic diseases",
      severity: "chronic",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.9",
    name: "Type 2 Diabetes Mellitus without complications",
    description: "Type 2 diabetes mellitus with no documented complications",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "Endocrine, nutritional and metabolic diseases",
      severity: "chronic",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "E11.65",
    name: "Type 2 Diabetes Mellitus with hyperglycemia",
    description:
      "Type 2 diabetes mellitus with documented high blood sugar levels",
    ontologyType: "ICD-10",
    version: "2024",
    status: "active",
    parentCode: "E11",
    properties: {
      category: "Endocrine, nutritional and metabolic diseases",
      severity: "moderate",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "73211009",
    name: "Diabetes Mellitus",
    description:
      "A metabolic disorder characterized by high blood glucose levels",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: {
      semanticTag: "disorder",
      fullySpecifiedName: "Diabetes mellitus (disorder)",
    },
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
    properties: {
      semanticTag: "disorder",
      fullySpecifiedName: "Diabetes mellitus type 2 (disorder)",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "5856",
    name: "Metformin",
    description:
      "An oral antihyperglycemic agent used for treating type 2 diabetes",
    ontologyType: "RxNorm",
    version: "2024",
    status: "active",
    properties: {
      termType: "ingredient",
      drugClass: "Biguanides",
    },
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
    },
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
    properties: {
      category: "Diseases of the circulatory system",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "38341003",
    name: "Hypertensive disorder",
    description: "A condition characterized by elevated blood pressure",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: {
      semanticTag: "disorder",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    code: "29089004",
    name: "Ischemic Heart Disease",
    description:
      "Heart disease caused by reduced blood flow to the heart muscle",
    ontologyType: "SNOMED-CT",
    version: "2024-03",
    status: "active",
    properties: {
      semanticTag: "disorder",
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const sampleRelationships = [
  {
    sourceCode: "5856",
    targetCode: "E11",
    relationshipType: "treats",
    ontologyType: "RxNorm-ICD",
    strength: 0.95,
    metadata: { evidence: "clinical-guidelines" },
    createdAt: new Date(),
  },
  {
    sourceCode: "E11",
    targetCode: "I10",
    relationshipType: "associated-with",
    ontologyType: "ICD-10",
    strength: 0.75,
    metadata: { comorbidity: true },
    createdAt: new Date(),
  },
  {
    sourceCode: "E11",
    targetCode: "29089004",
    relationshipType: "causes",
    ontologyType: "ICD-SNOMED",
    strength: 0.65,
    metadata: { riskFactor: true },
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.9",
    targetCode: "E11",
    relationshipType: "is-a",
    ontologyType: "ICD-10",
    strength: 1.0,
    createdAt: new Date(),
  },
  {
    sourceCode: "E11.65",
    targetCode: "E11",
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
];

const sampleHierarchies = [
  {
    code: "E11",
    path: "/E10-E14/E11",
    level: 2,
    ancestors: ["E10-E14"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.9",
    path: "/E10-E14/E11/E11.9",
    level: 3,
    ancestors: ["E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "E11.65",
    path: "/E10-E14/E11/E11.65",
    level: 3,
    ancestors: ["E10-E14", "E11"],
    ontologyType: "ICD-10",
  },
  {
    code: "44054006",
    path: "/73211009/44054006",
    level: 2,
    ancestors: ["73211009"],
    ontologyType: "SNOMED-CT",
  },
  {
    code: "860975",
    path: "/5856/860975",
    level: 2,
    ancestors: ["5856"],
    ontologyType: "RxNorm",
  },
];

const sampleMappings = [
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
    sourceCode: "I10",
    sourceOntology: "ICD-10",
    targetCode: "38341003",
    targetOntology: "SNOMED-CT",
    mappingType: "exact",
    confidence: 0.95,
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
];

async function seed() {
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

    await db.collection("concepts").insertMany(sampleConcepts);
    console.log(`Inserted ${sampleConcepts.length} concepts`);

    await db.collection("relationships").insertMany(sampleRelationships);
    console.log(`Inserted ${sampleRelationships.length} relationships`);

    await db.collection("hierarchies").insertMany(sampleHierarchies);
    console.log(`Inserted ${sampleHierarchies.length} hierarchies`);

    await db.collection("mappings").insertMany(sampleMappings);
    console.log(`Inserted ${sampleMappings.length} mappings`);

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

    console.log("\n✅ Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
