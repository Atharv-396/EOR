import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://localhost:27017/empcloud');
await client.connect();
const db = client.db('empcloud');

const orgs = await db.collection('organizations').find({}).toArray();
console.log('Organizations:', JSON.stringify(orgs, null, 2));

const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray();
console.log('\nUsers:', JSON.stringify(users, null, 2));

await client.close();
