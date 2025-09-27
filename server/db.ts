
import { MongoClient, Db } from 'mongodb';

if (!process.env.MONGODB_URI && !process.env.DATABASE_URL) {
  throw new Error(
    "MONGODB_URI or DATABASE_URL must be set. Did you forget to configure MongoDB?",
  );
}

const connectionString = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://localhost:27017/securegate';

let client: MongoClient;
let db: Db;

export async function connectToDatabase() {
  if (!client) {
    client = new MongoClient(connectionString);
    await client.connect();
    
    // Extract database name from connection string or use default
    const dbName = connectionString.split('/').pop()?.split('?')[0] || 'securegate';
    db = client.db(dbName);
  }
  return db;
}

export async function getDatabase(): Promise<Db> {
  if (!db) {
    await connectToDatabase();
  }
  return db;
}

export { db };
