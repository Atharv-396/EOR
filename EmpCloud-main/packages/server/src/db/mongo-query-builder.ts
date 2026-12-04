// =============================================================================
// MongoDB Query Builder
// Provides a Knex-like interface for MongoDB queries to ease migration
// =============================================================================

import { Db, Collection, ObjectId, Filter, UpdateFilter } from "mongodb";
import { getMongoDB } from "./mongo-connection.js";

export class MongoQueryBuilder {
  private collection: Collection;
  private db: Db;

  constructor(collectionName: string) {
    this.db = getMongoDB();
    this.collection = this.db.collection(collectionName);
  }

  /**
   * Insert a single document
   * Usage: await query('users').insert({ email: 'test@example.com', name: 'Test' })
   */
  async insert(data: any): Promise<any> {
    const result = await this.collection.insertOne(data);
    return { ...data, _id: result.insertedId };
  }

  /**
   * Insert multiple documents
   */
  async insertBatch(data: any[]): Promise<any> {
    const result = await this.collection.insertMany(data);
    return result;
  }

  /**
   * Find first matching document with optional filter
   * Usage: await query('users').where({ email: 'test@example.com' }).first()
   */
  async first(filter: any = {}): Promise<any> {
    return this.collection.findOne(filter);
  }

  /**
   * Find document by ID
   */
  async byId(id: string | number): Promise<any> {
    return this.collection.findOne({ _id: this._parseId(id) });
  }

  /**
   * Find all matching documents
   */
  async all(filter: any = {}): Promise<any[]> {
    return this.collection.find(filter).toArray();
  }

  /**
   * Update single document
   */
  async update(filter: any, data: any): Promise<any> {
    const result = await this.collection.updateOne(filter, { $set: data });
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  /**
   * Update multiple documents
   */
  async updateMany(filter: any, data: any): Promise<any> {
    const result = await this.collection.updateMany(filter, { $set: data });
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  /**
   * Delete single document
   */
  async delete(filter: any): Promise<any> {
    const result = await this.collection.deleteOne(filter);
    return result.deletedCount;
  }

  /**
   * Delete multiple documents
   */
  async deleteMany(filter: any): Promise<any> {
    const result = await this.collection.deleteMany(filter);
    return result.deletedCount;
  }

  /**
   * Count documents
   */
  async count(filter: any = {}): Promise<number> {
    return this.collection.countDocuments(filter);
  }

  /**
   * Increment a field value
   */
  async increment(filter: any, field: string, amount: number = 1): Promise<any> {
    const result = await this.collection.updateOne(filter, { $inc: { [field]: amount } });
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  /**
   * Push to an array field
   */
  async push(filter: any, field: string, value: any): Promise<any> {
    const result = await this.collection.updateOne(filter, { $push: { [field]: value } } as any);
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  /**
   * Pull from an array field
   */
  async pull(filter: any, field: string, value: any): Promise<any> {
    const result = await this.collection.updateOne(filter, { $pull: { [field]: value } } as any);
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  /**
   * Aggregate pipeline
   */
  async aggregate(pipeline: any[]): Promise<any[]> {
    return this.collection.aggregate(pipeline).toArray();
  }

  /**
   * Transaction support
   */
  async transaction(callback: (trx: MongoTransaction) => Promise<any>): Promise<any> {
    const { getMongoClient } = await import("./mongo-connection.js");
    const mongoClient = getMongoClient();
    const session = mongoClient.startSession();
    try {
      await session.startTransaction();
      const trx = new MongoTransaction(this.db, session);
      const result = await callback(trx);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  /**
   * Helper to parse ID (convert string to ObjectId if needed)
   */
  private _parseId(id: string | number | ObjectId): any {
    if (typeof id === "object") return id;
    if (typeof id === "number") return id;
    try {
      return new ObjectId(id);
    } catch {
      return id; // Return as-is if not a valid ObjectId
    }
  }
}

/**
 * Transaction helper for atomic operations
 */
export class MongoTransaction {
  constructor(private db: Db, private session: any) {}

  collection(name: string): TransactionCollection {
    return new TransactionCollection(
      this.db.collection(name),
      this.session
    );
  }

  async insert(collectionName: string, data: any): Promise<any> {
    const result = await this.db.collection(collectionName).insertOne(data, { session: this.session });
    return { ...data, _id: result.insertedId };
  }

  async update(collectionName: string, filter: any, data: any): Promise<any> {
    const result = await this.db
      .collection(collectionName)
      .updateOne(filter, { $set: data }, { session: this.session });
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  async findOne(collectionName: string, filter: any): Promise<any> {
    return this.db.collection(collectionName).findOne(filter, { session: this.session });
  }
}

/**
 * Transaction collection wrapper
 */
class TransactionCollection {
  constructor(private collection: Collection, private session: any) {}

  async insert(data: any): Promise<any> {
    const result = await this.collection.insertOne(data, { session: this.session });
    return { ...data, _id: result.insertedId };
  }

  async update(filter: any, data: any): Promise<any> {
    const result = await this.collection.updateOne(filter, { $set: data }, { session: this.session });
    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    };
  }

  async findOne(filter: any): Promise<any> {
    return this.collection.findOne(filter, { session: this.session });
  }

  async find(filter: any = {}): Promise<any[]> {
    return this.collection.find(filter, { session: this.session }).toArray();
  }

  async delete(filter: any): Promise<any> {
    const result = await this.collection.deleteOne(filter, { session: this.session });
    return result.deletedCount;
  }
}

/**
 * Factory function to get a query builder
 */
export function query(collectionName: string): MongoQueryBuilder {
  return new MongoQueryBuilder(collectionName);
}
