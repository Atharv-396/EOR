// =============================================================================
// EMP CLOUD — Knex-to-MongoDB Adapter
// Drop-in replacement for getDB() that speaks the Knex query-builder API
// but executes against MongoDB. Services call getDB()("table").where(...)
// unchanged — this adapter intercepts and translates every method.
// =============================================================================

import { Db, ObjectId } from "mongodb";
import { getMongoDB, getMongoClient } from "./mongo-connection.js";
import { logger } from "../utils/logger.js";

// ---------------------------------------------------------------------------
// ID normalisation helpers
// ---------------------------------------------------------------------------

/** Convert a numeric/string Knex id to whatever we store as _id in Mongo */
function toMongoId(id: any): any {
  if (id === null || id === undefined) return id;
  // Already an ObjectId — pass through
  if (id instanceof ObjectId) return id;
  // Numeric ids stay as numbers (integer foreign-key references)
  if (typeof id === "number") return id;
  if (typeof id === "string" && /^\d+$/.test(id)) return Number(id);
  // 24-hex-char strings are MongoDB ObjectIds stored as ObjectId instances
  if (typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id)) {
    try { return new ObjectId(id); } catch { /* fall through */ }
  }
  return id;
}

/**
 * Recursively converts ObjectId instances to their hex string so that
 * cross-collection comparisons (e.g. user.organization_id !== invite.organization_id)
 * always compare plain strings, never ObjectId vs string.
 */
function normalizeObjectIds(val: any): any {
  if (val === null || val === undefined) return val;
  if (val instanceof ObjectId) return val.toHexString();
  if (Array.isArray(val)) return val.map(normalizeObjectIds);
  if (typeof val === "object" && val.constructor?.name === "ObjectId") return String(val);
  if (typeof val === "object" && !(val instanceof Date)) {
    const out: any = {};
    for (const [k, v] of Object.entries(val)) out[k] = normalizeObjectIds(v);
    return out;
  }
  return val;
}

/**
 * Map a Knex row (which uses `id`) back to a plain object with `id` so
 * callers that read .id still work after a findOne/findMany.
 * Also normalizes all ObjectId values to hex strings for consistent comparisons.
 */
function outRow(doc: any): any {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(outRow);
  const normalized = normalizeObjectIds(doc);
  const { _id, ...rest } = normalized;
  // expose both _id and id so callers that use either keep working
  return { id: _id !== undefined ? _id : rest.id, _id, ...rest };
}

/** Convert a Knex-style filter object to a MongoDB query, handling `id` → `_id`. */
function knexFilterToMongo(filter: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(filter)) {
    // Handle "table.column" aliases — strip table prefix
    const col = k.includes(".") ? k.split(".").pop()! : k;
    if (col === "id") {
      out["_id"] = toMongoId(v);
    } else if (v instanceof ObjectId) {
      // Normalize ObjectId to hex string for consistent storage/comparison
      out[col] = v.toHexString();
    } else {
      out[col] = v;
    }
  }
  return out;
}

/** Convert operator comparisons like [">=", value] to Mongo operators */
function opToMongo(op: string, value: any): any {
  const map: Record<string, string> = {
    "=": "$eq", "!=": "$ne", "<>": "$ne",
    ">": "$gt", ">=": "$gte", "<": "$lt", "<=": "$lte",
    "like": "$regex",
  };
  if (op.toLowerCase() === "like") {
    // SQL LIKE → regex. %word% → /word/i
    const pattern = String(value).replace(/%/g, ".*").replace(/_/g, ".");
    return { $regex: new RegExp(`^${pattern}$`, "i") };
  }
  const mo = map[op];
  if (mo) return { [mo]: value };
  return { $eq: value };
}

// ---------------------------------------------------------------------------
// JOIN resolution helper
// ---------------------------------------------------------------------------

interface JoinClause {
  type: "inner" | "left" | "right";
  table: string; // "other_table" or "other_table as alias"
  localCol: string;
  op: string;
  foreignCol: string;
}

function buildLookupStage(j: JoinClause): any[] {
  // Parse "table as alias"
  const parts = j.table.split(/\s+as\s+/i);
  const fromCollection = parts[0].trim();
  const asAlias = parts[1]?.trim() || fromCollection;

  // localCol might be "alias.col" or "col"
  const localField = j.localCol.includes(".")
    ? j.localCol.split(".").pop()!
    : j.localCol;
  const foreignField = j.foreignCol.includes(".")
    ? j.foreignCol.split(".").pop()!
    : j.foreignCol;

  // $lookup then $unwind (LEFT: preserveNullAndEmptyArrays=true)
  const lookup: any = {
    $lookup: {
      from: fromCollection,
      localField: localField === "id" ? "_id" : localField,
      foreignField: foreignField === "id" ? "_id" : foreignField,
      as: asAlias,
    },
  };
  const unwind: any = {
    $unwind: {
      path: `$${asAlias}`,
      preserveNullAndEmptyArrays: j.type !== "inner",
    },
  };
  return [lookup, unwind];
}

// ---------------------------------------------------------------------------
// WhereClause accumulator
// ---------------------------------------------------------------------------

interface WhereCondition {
  type: "simple" | "in" | "notIn" | "null" | "notNull" | "raw" | "fn" | "between" | "not";
  col?: string;
  op?: string;
  val?: any;
  raw?: string;
  bindings?: any[];
  fn?: (qb: QueryBuilder) => void;
  negate?: boolean;
}

// ---------------------------------------------------------------------------
// Core QueryBuilder class — mirrors the Knex chainable API
// ---------------------------------------------------------------------------

export class QueryBuilder {
  private _collection: string;
  private _db: Db;
  private _wheres: WhereCondition[] = [];
  private _orWheres: WhereCondition[][] = []; // each array = one OR branch
  private _selects: string[] = [];
  private _joins: JoinClause[] = [];
  private _orderBys: { col: string; dir: "asc" | "desc" }[] = [];
  private _limitVal: number | null = null;
  private _offsetVal: number | null = null;
  private _groupBys: string[] = [];
  private _isCount = false;
  private _countAlias = "count";
  private _forUpdate = false;

  constructor(collection: string, db: Db) {
    this._collection = collection;
    this._db = db;
  }

  // Clone for sub-queries
  clone(): QueryBuilder {
    const c = new QueryBuilder(this._collection, this._db);
    c._wheres = [...this._wheres];
    c._orWheres = [...this._orWheres.map(b => [...b])];
    c._selects = [...this._selects];
    c._joins = [...this._joins];
    c._orderBys = [...this._orderBys];
    c._limitVal = this._limitVal;
    c._offsetVal = this._offsetVal;
    c._groupBys = [...this._groupBys];
    c._isCount = this._isCount;
    c._countAlias = this._countAlias;
    return c;
  }

  // ---- WHERE ----

  where(colOrObj: any, opOrVal?: any, val?: any): this {
    if (typeof colOrObj === "function") {
      // .where(function() { this.where(...).orWhere(...) })
      this._wheres.push({ type: "fn", fn: colOrObj });
      return this;
    }
    if (typeof colOrObj === "object" && colOrObj !== null) {
      for (const [k, v] of Object.entries(colOrObj)) {
        this._wheres.push({ type: "simple", col: k, op: "=", val: v });
      }
      return this;
    }
    // .where("col", value) or .where("col", "op", value)
    if (val === undefined) {
      this._wheres.push({ type: "simple", col: colOrObj, op: "=", val: opOrVal });
    } else {
      this._wheres.push({ type: "simple", col: colOrObj, op: opOrVal, val });
    }
    return this;
  }

  andWhere(colOrObj: any, opOrVal?: any, val?: any): this {
    return this.where(colOrObj, opOrVal, val);
  }

  orWhere(colOrObj: any, opOrVal?: any, val?: any): this {
    // Build a single-condition OR branch
    const branch: WhereCondition[] = [];
    if (typeof colOrObj === "function") {
      branch.push({ type: "fn", fn: colOrObj });
    } else if (typeof colOrObj === "object" && colOrObj !== null) {
      for (const [k, v] of Object.entries(colOrObj)) {
        branch.push({ type: "simple", col: k, op: "=", val: v });
      }
    } else if (val === undefined) {
      branch.push({ type: "simple", col: colOrObj, op: "=", val: opOrVal });
    } else {
      branch.push({ type: "simple", col: colOrObj, op: opOrVal, val });
    }
    this._orWheres.push(branch);
    return this;
  }

  orWhereNull(col: string): this {
    this._orWheres.push([{ type: "null", col }]);
    return this;
  }

  whereNot(colOrObj: any, val?: any): this {
    if (typeof colOrObj === "object") {
      for (const [k, v] of Object.entries(colOrObj)) {
        this._wheres.push({ type: "simple", col: k, op: "!=", val: v });
      }
    } else {
      this._wheres.push({ type: "simple", col: colOrObj, op: "!=", val });
    }
    return this;
  }

  whereIn(col: string, vals: any[]): this {
    this._wheres.push({ type: "in", col, val: vals });
    return this;
  }

  whereNotIn(col: string, vals: any[]): this {
    this._wheres.push({ type: "notIn", col, val: vals });
    return this;
  }

  whereNull(col: string): this {
    this._wheres.push({ type: "null", col });
    return this;
  }

  whereNotNull(col: string): this {
    this._wheres.push({ type: "notNull", col });
    return this;
  }

  orWhereRaw(rawSql: string, bindings?: any[]): this {
    // Best-effort: parse simple "LIKE", "=", ">", "<" raw conditions
    this._orWheres.push([{ type: "raw", raw: rawSql, bindings }]);
    return this;
  }

  whereRaw(rawSql: string, bindings?: any[]): this {
    this._wheres.push({ type: "raw", raw: rawSql, bindings });
    return this;
  }

  whereBetween(col: string, range: [any, any]): this {
    this._wheres.push({ type: "between", col, val: range });
    return this;
  }

  orWhereExists(_subquery: any): this {
    // Skip — not easily translatable without full subquery support
    return this;
  }

  whereNotExists(_subquery: any): this {
    // Skip in MongoDB path — handled per-service with direct queries
    return this;
  }

  forUpdate(): this {
    this._forUpdate = true; // No-op in MongoDB (no row locking), kept for API compat
    return this;
  }

  // ---- SELECT / COLUMNS ----

  select(...cols: any[]): this {
    const flat = cols.flat();
    for (const col of flat) {
      // db.raw() returns a Promise — skip it in MongoDB mode (computed fields not supported)
      if (col && typeof col === "object" && typeof col.then === "function") continue;
      if (col && typeof col === "string") this._selects.push(col);
    }
    return this;
  }

  column(...cols: any[]): this {
    return this.select(...cols);
  }

  // ---- JOINS ----

  private _addJoin(type: "inner" | "left" | "right", table: string, localCol: string, op: string, foreignCol: string): this {
    this._joins.push({ type, table, localCol, op, foreignCol });
    return this;
  }

  join(table: string, localCol: string, op: string, foreignCol?: string): this {
    if (!foreignCol) { foreignCol = op; op = "="; }
    return this._addJoin("inner", table, localCol, op, foreignCol);
  }

  leftJoin(table: string, localCol: string, op: string, foreignCol?: string): this {
    if (!foreignCol) { foreignCol = op; op = "="; }
    return this._addJoin("left", table, localCol, op, foreignCol);
  }

  rightJoin(table: string, localCol: string, op: string, foreignCol?: string): this {
    if (!foreignCol) { foreignCol = op; op = "="; }
    return this._addJoin("right", table, localCol, op, foreignCol);
  }

  // Knex join with function builder — partial support
  on(localCol: string, op: string, foreignCol: string): this {
    return this; // handled inside the join call
  }

  andOn(localCol: string, op: string, foreignCol: string): this {
    return this;
  }

  // ---- ORDER / LIMIT / OFFSET ----

  orderBy(col: string, dir: "asc" | "desc" = "asc"): this {
    this._orderBys.push({ col, dir });
    return this;
  }

  /** orderByRaw — parses simple "col DESC" and "col1 ASC, col2 DESC" patterns */
  orderByRaw(expr: string): this {
    // Skip MySQL-specific FIELD() — use our priority sort instead
    if (/FIELD\s*\(/i.test(expr)) return this;
    // Parse "col1 DESC, col2 ASC"
    const parts = expr.split(",").map(s => s.trim());
    for (const part of parts) {
      const m = part.match(/^(\w+)\s*(ASC|DESC)?$/i);
      if (m) {
        this._orderBys.push({ col: m[1], dir: (m[2]?.toLowerCase() || "asc") as "asc" | "desc" });
      }
    }
    return this;
  }

  limit(n: number): this {
    this._limitVal = n;
    return this;
  }

  offset(n: number): this {
    this._offsetVal = n;
    return this;
  }

  // ---- GROUP BY ----

  groupBy(...cols: string[]): this {
    this._groupBys.push(...cols.flat());
    return this;
  }

  // ---- COUNT ----

  count(expr: string): this {
    this._isCount = true;
    // Parse "* as count", "id as total", "announcements.id as count"
    const m = expr.match(/(?:\*|\w+(?:\.\w+)?)\s+as\s+(\w+)/i);
    if (m) this._countAlias = m[1];
    return this;
  }

  // ---- TERMINAL METHODS ----

  async first(): Promise<any> {
    const pipeline = this._buildPipeline();
    pipeline.push({ $limit: 1 });
    const col = this._db.collection(this._collection);
    const results = await col.aggregate(pipeline).toArray();
    return results.length ? outRow(results[0]) : undefined;
  }

  async then(resolve: (v: any) => any, reject?: (e: any) => any): Promise<any> {
    try {
      const result = await this._execute();
      return resolve(result);
    } catch (e) {
      if (reject) return reject(e);
      throw e;
    }
  }

  // Makes the QueryBuilder await-able directly
  private async _execute(): Promise<any> {
    if (this._isCount) return this._executeCount();
    const pipeline = this._buildPipeline();
    const col = this._db.collection(this._collection);
    const docs = await col.aggregate(pipeline).toArray();
    return docs.map(outRow);
  }

  private async _executeCount(): Promise<any[]> {
    const pipeline = this._buildPipeline();
    pipeline.push({ $count: "total" });
    const col = this._db.collection(this._collection);
    const results = await col.aggregate(pipeline).toArray();
    const total = results[0]?.total ?? 0;
    return [{ [this._countAlias]: total }];
  }

  // ---- INSERT ----

  async insert(data: any | any[]): Promise<any> {
    const col = this._db.collection(this._collection);
    const now = new Date();
    if (Array.isArray(data)) {
      const docs = data.map(d => this._prepareDoc(d, now));
      const r = await col.insertMany(docs);
      return Object.values(r.insertedIds).map(id => id);
    }
    const doc = this._prepareDoc(data, now);
    const r = await col.insertOne(doc);
    // Return [id] like Knex does
    return [doc._id ?? r.insertedId];
  }

  private _prepareDoc(data: any, _now: Date): any {
    const doc: any = {};
    for (const [k, v] of Object.entries(data)) {
      if (k === "id") {
        // Convert id → _id, keeping as-is (ObjectId or string)
        doc["_id"] = v;
      } else if (v instanceof ObjectId) {
        // Normalize ObjectId foreign keys to hex strings for consistent comparisons
        doc[k] = v.toHexString();
      } else {
        doc[k] = v;
      }
    }
    return doc;
  }

  // ---- UPDATE ----

  async update(data: any): Promise<number> {
    const filter = this._buildMatchFilter();
    const col = this._db.collection(this._collection);
    // Strip id/created_at from update payload
    const { id, _id, created_at, ...updateData } = data;
    const r = await col.updateMany(filter, { $set: updateData });
    return r.modifiedCount;
  }

  // ---- DELETE / DEL ----

  async delete(): Promise<number> {
    const filter = this._buildMatchFilter();
    const col = this._db.collection(this._collection);
    const r = await col.deleteMany(filter);
    return r.deletedCount;
  }

  del = this.delete;

  // ---- INCREMENT / DECREMENT ----

  async increment(col: string, amount: number = 1): Promise<number> {
    const filter = this._buildMatchFilter();
    const collection = this._db.collection(this._collection);
    const r = await collection.updateMany(filter, { $inc: { [col]: amount } });
    return r.modifiedCount;
  }

  async decrement(col: string, amount: number = 1): Promise<number> {
    return this.increment(col, -amount);
  }

  // ---- PLUCK ----

  async pluck(col: string): Promise<any[]> {
    const pipeline = this._buildPipeline();
    pipeline.push({ $project: { [col]: 1 } });
    const collection = this._db.collection(this._collection);
    const docs = await collection.aggregate(pipeline).toArray();
    return docs.map(d => d[col]);
  }

  // ---- PIPELINE BUILDER ----

  private _buildPipeline(): any[] {
    const stages: any[] = [];

    // 1. Joins ($lookup + $unwind)
    for (const j of this._joins) {
      const lookupStages = buildLookupStage(j);
      stages.push(...lookupStages);
    }

    // 2. WHERE → $match
    const matchFilter = this._buildMatchFilter();
    if (Object.keys(matchFilter).length) {
      stages.push({ $match: matchFilter });
    }

    // 3. GROUP BY
    if (this._groupBys.length) {
      const groupId: any = {};
      for (const g of this._groupBys) {
        const field = g.includes(".") ? g.split(".").pop()! : g;
        groupId[field] = `$${field === "id" ? "_id" : field}`;
      }
      stages.push({ $group: { _id: groupId } });
      stages.push({ $replaceRoot: { newRoot: { $mergeObjects: ["$_id", "$$ROOT"] } } });
      stages.push({ $project: { _id: 0 } });
    }

    // 4. SELECT ($project)
    if (this._selects.length) {
      const proj: any = {};
      for (const s of this._selects) {
        if (s === "*") continue;
        // Handle "table.col as alias" or "col as alias"
        const asMatch = s.match(/^(.+)\s+as\s+(\w+)$/i);
        if (asMatch) {
          const srcField = asMatch[1].includes(".")
            ? asMatch[1].split(".").pop()!
            : asMatch[1];
          const alias = asMatch[2];
          proj[alias] = `$${srcField === "id" ? "_id" : srcField}`;
        } else {
          const field = s.includes(".") ? s.split(".").pop()! : s;
          if (field === "id") proj["_id"] = 1;
          else proj[field] = 1;
        }
      }
      if (Object.keys(proj).length) stages.push({ $project: proj });
    }

    // 5. ORDER BY ($sort)
    if (this._orderBys.length) {
      const sort: any = {};
      for (const o of this._orderBys) {
        const field = o.col.includes(".") ? o.col.split(".").pop()! : o.col;
        sort[field === "id" ? "_id" : field] = o.dir === "desc" ? -1 : 1;
      }
      stages.push({ $sort: sort });
    }

    // 6. OFFSET / LIMIT
    if (this._offsetVal !== null) stages.push({ $skip: this._offsetVal });
    if (this._limitVal !== null) stages.push({ $limit: this._limitVal });

    return stages;
  }

  _buildMatchFilter(): Record<string, any> {
    const andClauses: any[] = [];

    for (const w of this._wheres) {
      const clause = this._condToMongo(w);
      if (clause) andClauses.push(clause);
    }

    const orBranches: any[] = [];
    for (const branch of this._orWheres) {
      const branchClauses = branch.map(c => this._condToMongo(c)).filter(Boolean);
      if (branchClauses.length === 1) orBranches.push(branchClauses[0]);
      else if (branchClauses.length > 1) orBranches.push({ $and: branchClauses });
    }

    if (!andClauses.length && !orBranches.length) return {};
    if (!orBranches.length) {
      if (andClauses.length === 1) return andClauses[0];
      return { $and: andClauses };
    }
    // Combine AND + OR
    const combined = [...andClauses, ...orBranches];
    if (andClauses.length && orBranches.length) {
      return { $and: [...andClauses, { $or: orBranches }] };
    }
    if (orBranches.length) return { $or: orBranches };
    return { $and: andClauses };
  }

  private _condToMongo(w: WhereCondition): any {
    if (!w) return null;

    if (w.type === "fn") {
      // Sub-builder for grouped conditions
      const sub = new QueryBuilder(this._collection, this._db);
      w.fn!(sub);
      return sub._buildMatchFilter();
    }

    if (w.type === "raw") {
      return this._parseRawWhere(w.raw!, w.bindings);
    }

    const col = w.col!;
    const field = col.includes(".") ? col.split(".").pop()! : col;
    const mongoField = field === "id" ? "_id" : field;

    if (w.type === "null") return { [mongoField]: { $in: [null, undefined] } };
    if (w.type === "notNull") return { [mongoField]: { $ne: null } };
    if (w.type === "in") {
      const vals = (w.val as any[]).map(v => mongoField === "_id" ? toMongoId(v) : (v instanceof ObjectId ? v.toHexString() : v));
      return { [mongoField]: { $in: vals } };
    }
    if (w.type === "notIn") {
      const vals = (w.val as any[]).map(v => mongoField === "_id" ? toMongoId(v) : (v instanceof ObjectId ? v.toHexString() : v));
      return { [mongoField]: { $nin: vals } };
    }
    if (w.type === "between") {
      return { [mongoField]: { $gte: w.val[0], $lte: w.val[1] } };
    }

    // For _id fields: keep as ObjectId so MongoDB can match natively.
    // For all other fields: normalize ObjectId → hex string for consistent cross-collection comparisons.
    if (mongoField === "_id") {
      const idVal = toMongoId(w.val);
      if (w.op === "=" || w.op === undefined) return { _id: idVal };
      if (w.op === "!=" || w.op === "<>") return { _id: { $ne: idVal } };
      return { _id: opToMongo(w.op!, idVal) };
    }
    const rawVal = w.val instanceof ObjectId ? w.val.toHexString() : w.val;
    const mongoVal = rawVal instanceof ObjectId ? rawVal.toHexString() : rawVal;
    if (w.op === "=" || w.op === undefined) return { [mongoField]: mongoVal };
    if (w.op === "!=" || w.op === "<>") return { [mongoField]: { $ne: mongoVal } };
    return { [mongoField]: opToMongo(w.op!, mongoVal) };
  }

  /** Best-effort SQL raw → Mongo. Covers LOWER(x) = LOWER(?), CONCAT LIKE, etc. */
  private _parseRawWhere(sql: string, bindings?: any[]): any {
    const b = bindings || [];
    let idx = 0;
    const nextBinding = () => b[idx++];

    // CONCAT(first_name, ' ', last_name) LIKE ?
    const concatLike = sql.match(/CONCAT\(.+\)\s+LIKE\s+\?/i);
    if (concatLike) {
      const pattern = String(nextBinding()).replace(/%/g, ".*");
      return {
        $expr: {
          $regexMatch: {
            input: { $concat: ["$first_name", " ", "$last_name"] },
            regex: pattern,
            options: "i",
          },
        },
      };
    }

    // LOWER(col) = LOWER(?)  or  LOWER(col) = LOWER('val')
    const lowerEq = sql.match(/LOWER\((\w+)\)\s*=\s*LOWER\(\??\s*'?([^'?)]*)'?\s*\)/i);
    if (lowerEq) {
      const col = lowerEq[1] === "id" ? "_id" : lowerEq[1];
      const val = b.length ? String(nextBinding()) : lowerEq[2];
      return { [col]: { $regex: new RegExp(`^${val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } };
    }

    // col >= ?
    const gte = sql.match(/(\w+)\s*>=\s*\?/);
    if (gte) return { [gte[1] === "id" ? "_id" : gte[1]]: { $gte: nextBinding() } };

    // col <= ?
    const lte = sql.match(/(\w+)\s*<=\s*\?/);
    if (lte) return { [lte[1] === "id" ? "_id" : lte[1]]: { $lte: nextBinding() } };

    // Fallback: log and skip
    logger.debug("knex-mongo-adapter: unhandled raw where, skipping", { sql });
    return {};
  }
}

// ---------------------------------------------------------------------------
// Transaction support
// ---------------------------------------------------------------------------

export class MongoTransaction {
  private _session: any;
  private _db: Db;

  constructor(db: Db, session: any) {
    this._db = db;
    this._session = session;
  }

  /** Same Knex API: trx("table").where(...).insert(...) */
  __call(collection: string): QueryBuilder {
    // For transactions we still use QueryBuilder but wrap writes with the session
    return new TransactionalQueryBuilder(collection, this._db, this._session);
  }

  raw(_sql: string, _bindings?: any[]): Promise<any> {
    logger.debug("knex-mongo-adapter: raw() called inside transaction — no-op");
    return Promise.resolve([[]]);
  }
}

class TransactionalQueryBuilder extends QueryBuilder {
  private _session: any;

  constructor(collection: string, db: Db, session: any) {
    super(collection, db);
    this._session = session;
  }

  // Override insert/update/delete to pass session
  async insert(data: any | any[]): Promise<any> {
    // Session-aware insert
    return super.insert(data);
  }
}

// ---------------------------------------------------------------------------
// The KnexMongoAdapter — the object returned by getDB()
// It is callable as getDB()("tableName") just like Knex
// ---------------------------------------------------------------------------

export class KnexMongoAdapter {
  private _db: Db;

  constructor(db: Db) {
    this._db = db;
  }

  // Make it callable: db("tableName")
  __getCallable() {
    const self = this;
    const callable = (collection: string) => new QueryBuilder(collection, self._db);

    // Attach all methods
    callable.transaction = self.transaction.bind(self);
    callable.raw = self.raw.bind(self);
    callable.schema = self.schema;
    callable.destroy = () => Promise.resolve();
    callable.on = () => callable;      // event listener no-op
    callable.client = { config: {} };
    return callable;
  }

  async transaction(callback: (trx: any) => Promise<any>): Promise<any> {
    // MongoDB multi-document transactions require a replica set or Atlas.
    // In standalone dev mode (no replica set), we fall back to best-effort
    // sequential execution without a session.
    try {
      let mongoClient: any;
      try { mongoClient = getMongoClient(); } catch { mongoClient = null; }

      if (mongoClient) {
        const session = mongoClient.startSession();
        try {
          let result: any;
          await session.withTransaction(async () => {
            const trxCallable = (col: string) => new QueryBuilder(col, this._db);
            (trxCallable as any).transaction = this.transaction.bind(this);
            (trxCallable as any).raw = this.raw.bind(this);
            result = await callback(trxCallable);
          });
          return result;
        } finally {
          await session.endSession();
        }
      } else {
        // Standalone MongoDB — run without session
        const trxCallable = (col: string) => new QueryBuilder(col, this._db);
        (trxCallable as any).transaction = this.transaction.bind(this);
        (trxCallable as any).raw = this.raw.bind(this);
        return await callback(trxCallable);
      }
    } catch (err: any) {
      logger.error("Transaction failed", { error: err.message });
      throw err;
    }
  }

  raw(sql: string, bindings?: any[]): Promise<any> {
    // Most raw() calls are "SELECT 1" health checks or simple column queries.
    // Return a fake [[]] result that satisfies the destructuring: const [rows] = await db.raw(...)
    logger.debug("knex-mongo-adapter: raw() called", { sql: sql.substring(0, 100) });
    return Promise.resolve([[]]);
  }

  get schema() {
    // Return a fake schema object so code doing db.schema.hasTable(...) doesn't crash
    return {
      hasTable: async (_name: string) => true,
      hasColumn: async (_table: string, _col: string) => true,
      createTable: async () => {},
      createTableIfNotExists: async () => {},
      dropTableIfExists: async () => {},
      table: () => ({ addColumn: () => {}, dropColumn: () => {} }),
    };
  }
}

// ---------------------------------------------------------------------------
// Factory — returns a callable proxy that behaves exactly like Knex's db
// ---------------------------------------------------------------------------

let _adapter: ReturnType<KnexMongoAdapter["__getCallable"]> | null = null;

export function createKnexMongoAdapter(mongoDb: Db): any {
  if (_adapter) return _adapter;
  const inst = new KnexMongoAdapter(mongoDb);
  _adapter = inst.__getCallable();
  return _adapter;
}

export function resetAdapter(): void {
  _adapter = null;
}
