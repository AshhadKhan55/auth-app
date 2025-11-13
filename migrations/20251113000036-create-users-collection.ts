import { Db, MongoClient } from 'mongodb';

export async function up(db: Db, client: MongoClient): Promise<void> {
  const collections = await db.listCollections({ name: 'users' }).toArray();
  if (collections.length === 0) {
    await db.createCollection('users');
  }

  await db.collection('users').createIndex({ id: 1 }, { unique: true });
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ phone: 1 }, { unique: true });
  await db.collection('users').createIndex({ firstName: 1, lastName: 1 });
}

export async function down(db: Db, client: MongoClient): Promise<void> {
  // Optional: await db.dropCollection('users');
}
