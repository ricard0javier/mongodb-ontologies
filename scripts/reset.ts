import * as dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DATABASE!;

async function reset() {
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

    console.log("✅ All collections cleared");
  } catch (error) {
    console.error("Error resetting database:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

reset();
