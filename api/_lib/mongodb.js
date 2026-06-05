import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DATABASE;

let client;
let clientPromise;

if (!uri) throw new Error('MONGO_URI no definida');
if (!dbName) throw new Error('MONGO_DATABASE no definida');

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function getDb() {
  const connection = await clientPromise;
  return connection.db(dbName);
}