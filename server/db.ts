import { MongoClient, Db } from 'mongodb';

const connectionString =
  process.env.MONGODB_URI ||
  process.env.DATABASE_URL ||
  'mongodb://127.0.0.1:27017/securegate';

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
