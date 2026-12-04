// =============================================================================
// EMP CLOUD — Announcement Service
// =============================================================================

import { getDB } from "../../db/connection.js";
import { getDBType } from "../../db/connection.js";
import { NotFoundError } from "../../utils/errors.js";
import { sanitizeHtml } from "../../utils/sanitize-html.js";
import type { CreateAnnouncementInput } from "@empcloud/shared";

// Priority ordering for consistent sort across both DB backends
const PRIORITY_ORDER: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

export async function createAnnouncement(
  orgId: number,
  createdBy: number,
  data: CreateAnnouncementInput
) {
  const db = getDB();

  const [id] = await db("announcements").insert({
    organization_id: orgId,
    title: sanitizeHtml(data.title),
    content: sanitizeHtml(data.content),
    priority: data.priority || "normal",
    target_type: data.target_type || "all",
    target_ids: data.target_ids ? JSON.stringify(data.target_ids) : null,
    published_at: data.published_at ? new Date(data.published_at) : new Date(),
    expires_at: data.expires_at ? new Date(data.expires_at) : null,
    created_by: createdBy,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  });

  return db("announcements").where({ id }).first();
}

// ---------------------------------------------------------------------------
// List (with target filtering + read status)
// ---------------------------------------------------------------------------

export async function listAnnouncements(
  orgId: number,
  userId: number,
  params?: {
    page?: number;
    perPage?: number;
    userRole?: string;
    userDepartmentId?: number | null;
  }
) {
  const db = getDB();
  const page = params?.page || 1;
  const perPage = params?.perPage || 20;
  const now = new Date();

  if (getDBType() === "mongodb") {
    // MongoDB aggregation pipeline — replaces raw SQL JSON functions
    const { getMongoDB } = await import("../../db/mongo-connection.js");
    const mongoDb = getMongoDB();

    const matchFilter: any = {
      organization_id: orgId,
      is_active: true,
      $and: [
        { $or: [{ published_at: null }, { published_at: { $lte: now } }] },
        { $or: [{ expires_at: null }, { expires_at: { $gt: now } }] },
      ],
    };

    // Target filtering for department / role
    if (params?.userRole || params?.userDepartmentId) {
      const targetOr: any[] = [{ target_type: "all" }];

      if (params?.userDepartmentId) {
        targetOr.push({
          target_type: "department",
          target_ids: { $ne: null },
          $expr: {
            $in: [String(params.userDepartmentId), {
              $ifNull: [{ $objectToArray: { $literal: {} } }, "$target_ids_arr"]
            }]
          },
        });
        // Simpler: just check if the array field contains the id
        targetOr[targetOr.length - 1] = {
          target_type: "department",
          target_ids: { $elemMatch: { $eq: String(params.userDepartmentId) } },
        };
      }

      if (params?.userRole) {
        targetOr.push({
          target_type: "role",
          target_ids: { $elemMatch: { $eq: params.userRole } },
        });
      }

      matchFilter.$and.push({ $or: targetOr });
    }

    const total = await mongoDb.collection("announcements").countDocuments(matchFilter);

    const announcementsRaw = await mongoDb.collection("announcements")
      .find(matchFilter)
      .sort({ priority: 1, published_at: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .toArray();

    // Add priority sort by our mapping
    announcementsRaw.sort((a: any, b: any) => {
      const pa = PRIORITY_ORDER[a.priority] ?? 2;
      const pb = PRIORITY_ORDER[b.priority] ?? 2;
      return pa - pb;
    });

    // Attach read status
    const announcements = await Promise.all(
      announcementsRaw.map(async (ann: any) => {
        const readRecord = await mongoDb.collection("announcement_reads").findOne({
          announcement_id: ann._id,
          user_id: userId,
        });
        return { ...ann, id: ann._id, read_at: readRecord?.read_at || null };
      })
    );

    return { announcements, total };
  }

  // MySQL path (unchanged)
  let query = db("announcements")
    .where({ "announcements.organization_id": orgId, "announcements.is_active": true })
    .where(function (this: any) {
      this.whereNull("announcements.published_at").orWhere(
        "announcements.published_at", "<=", now
      );
    })
    .where(function (this: any) {
      this.whereNull("announcements.expires_at").orWhere(
        "announcements.expires_at", ">", now
      );
    });

  if (params?.userRole || params?.userDepartmentId) {
    query = query.where(function (this: any) {
      this.where("announcements.target_type", "all");
      if (params?.userDepartmentId) {
        this.orWhere(function (this: any) {
          this.where("announcements.target_type", "department")
            .whereNotNull("announcements.target_ids")
            .whereRaw("JSON_VALID(announcements.target_ids)")
            .whereRaw("JSON_CONTAINS(announcements.target_ids, ?)", [
              JSON.stringify(String(params.userDepartmentId)),
            ]);
        });
      }
      if (params?.userRole) {
        this.orWhere(function (this: any) {
          this.where("announcements.target_type", "role")
            .whereNotNull("announcements.target_ids")
            .whereRaw("JSON_VALID(announcements.target_ids)")
            .whereRaw("JSON_CONTAINS(announcements.target_ids, ?)", [
              JSON.stringify(params.userRole),
            ]);
        });
      }
    });
  }

  const [{ count }] = await query.clone().count("announcements.id as count");

  const announcements = await query
    .clone()
    .select(
      "announcements.*",
      db.raw(
        `(SELECT read_at FROM announcement_reads WHERE announcement_reads.announcement_id = announcements.id AND announcement_reads.user_id = ?) as read_at`,
        [userId]
      )
    )
    .orderByRaw(`FIELD(announcements.priority, 'urgent', 'high', 'normal', 'low')`)
    .orderBy("announcements.published_at", "desc")
    .limit(perPage)
    .offset((page - 1) * perPage);

  return { announcements, total: Number(count) };
}

// ---------------------------------------------------------------------------
// Get Single
// ---------------------------------------------------------------------------

export async function getAnnouncement(
  orgId: number,
  announcementId: number,
  userId?: number
) {
  const db = getDB();
  const announcement = await db("announcements")
    .where({ id: announcementId, organization_id: orgId, is_active: true })
    .first();
  if (!announcement) throw new NotFoundError("Announcement");

  if (userId) {
    const readRecord = await db("announcement_reads")
      .where({ announcement_id: announcementId, user_id: userId })
      .first();
    (announcement as any).read_at = readRecord?.read_at || null;
  }

  return announcement;
}

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------

export async function updateAnnouncement(
  orgId: number,
  announcementId: number,
  data: Partial<CreateAnnouncementInput>
) {
  const db = getDB();

  const existing = await db("announcements")
    .where({ id: announcementId, organization_id: orgId, is_active: true })
    .first();
  if (!existing) throw new NotFoundError("Announcement");

  const sanitizedData: Record<string, any> = { ...data };
  if (sanitizedData.title) sanitizedData.title = sanitizeHtml(sanitizedData.title);
  if (sanitizedData.content) sanitizedData.content = sanitizeHtml(sanitizedData.content);
  if (sanitizedData.expires_at) sanitizedData.expires_at = new Date(sanitizedData.expires_at);
  if (sanitizedData.published_at) sanitizedData.published_at = new Date(sanitizedData.published_at);
  if (sanitizedData.target_ids) sanitizedData.target_ids = JSON.stringify(sanitizedData.target_ids);

  await db("announcements")
    .where({ id: announcementId })
    .update({ ...sanitizedData, updated_at: new Date() });

  return db("announcements").where({ id: announcementId }).first();
}

// ---------------------------------------------------------------------------
// Soft Delete
// ---------------------------------------------------------------------------

export async function deleteAnnouncement(orgId: number, announcementId: number): Promise<void> {
  const db = getDB();
  const existing = await db("announcements")
    .where({ id: announcementId, organization_id: orgId, is_active: true })
    .first();
  if (!existing) throw new NotFoundError("Announcement");

  await db("announcements")
    .where({ id: announcementId })
    .update({ is_active: false, updated_at: new Date() });
}

// ---------------------------------------------------------------------------
// Mark as Read
// ---------------------------------------------------------------------------

export async function markAsRead(
  announcementId: number,
  userId: number,
  orgId: number
): Promise<void> {
  const db = getDB();

  const existing = await db("announcements")
    .where({ id: announcementId, organization_id: orgId, is_active: true })
    .first();
  if (!existing) throw new NotFoundError("Announcement");

  if (getDBType() === "mongodb") {
    const { getMongoDB } = await import("../../db/mongo-connection.js");
    const mongoDb = getMongoDB();
    // Upsert read record
    await mongoDb.collection("announcement_reads").updateOne(
      { announcement_id: announcementId, user_id: userId },
      { $setOnInsert: { announcement_id: announcementId, user_id: userId, read_at: new Date() } },
      { upsert: true }
    );
  } else {
    await db.raw(
      `INSERT IGNORE INTO announcement_reads (announcement_id, user_id, read_at) VALUES (?, ?, ?)`,
      [announcementId, userId, new Date()]
    );
  }
}

// ---------------------------------------------------------------------------
// Read Status
// ---------------------------------------------------------------------------

export async function getReadStatus(announcementId: number, orgId: number) {
  const db = getDB();

  const existing = await db("announcements")
    .where({ id: announcementId, organization_id: orgId, is_active: true })
    .first();
  if (!existing) throw new NotFoundError("Announcement");

  const reads = await db("announcement_reads")
    .join("users", "announcement_reads.user_id", "users.id")
    .where({ "announcement_reads.announcement_id": announcementId })
    .select(
      "announcement_reads.user_id",
      "announcement_reads.read_at",
      "users.first_name",
      "users.last_name",
      "users.email"
    );

  return reads;
}

// ---------------------------------------------------------------------------
// Unread Count
// ---------------------------------------------------------------------------

export async function getUnreadCount(
  orgId: number,
  userId: number,
  userRole?: string,
  userDepartmentId?: number | null
): Promise<number> {
  const db = getDB();
  const now = new Date();

  if (getDBType() === "mongodb") {
    const { getMongoDB } = await import("../../db/mongo-connection.js");
    const mongoDb = getMongoDB();

    // Get read announcement ids for this user
    const readRecords = await mongoDb
      .collection("announcement_reads")
      .find({ user_id: userId })
      .project({ announcement_id: 1 })
      .toArray();
    const readIds = readRecords.map((r: any) => r.announcement_id);

    const matchFilter: any = {
      organization_id: orgId,
      is_active: true,
      _id: { $nin: readIds },
      $and: [
        { $or: [{ published_at: null }, { published_at: { $lte: now } }] },
        { $or: [{ expires_at: null }, { expires_at: { $gt: now } }] },
      ],
    };

    if (userRole || userDepartmentId) {
      const targetOr: any[] = [{ target_type: "all" }];
      if (userDepartmentId) {
        targetOr.push({
          target_type: "department",
          target_ids: { $elemMatch: { $eq: String(userDepartmentId) } },
        });
      }
      if (userRole) {
        targetOr.push({
          target_type: "role",
          target_ids: { $elemMatch: { $eq: userRole } },
        });
      }
      matchFilter.$and.push({ $or: targetOr });
    }

    return mongoDb.collection("announcements").countDocuments(matchFilter);
  }

  // MySQL path
  let query = db("announcements")
    .where({ "announcements.organization_id": orgId, "announcements.is_active": true })
    .where(function (this: any) {
      this.whereNull("announcements.published_at").orWhere("announcements.published_at", "<=", now);
    })
    .where(function (this: any) {
      this.whereNull("announcements.expires_at").orWhere("announcements.expires_at", ">", now);
    })
    .whereNotExists(function (this: any) {
      this.select(db.raw(1))
        .from("announcement_reads")
        .whereRaw("announcement_reads.announcement_id = announcements.id")
        .where("announcement_reads.user_id", userId);
    });

  if (userRole || userDepartmentId) {
    query = query.where(function (this: any) {
      this.where("announcements.target_type", "all");
      if (userDepartmentId) {
        this.orWhere(function (this: any) {
          this.where("announcements.target_type", "department")
            .whereNotNull("announcements.target_ids")
            .whereRaw("JSON_VALID(announcements.target_ids)")
            .whereRaw("JSON_CONTAINS(announcements.target_ids, ?)", [
              JSON.stringify(String(userDepartmentId)),
            ]);
        });
      }
      if (userRole) {
        this.orWhere(function (this: any) {
          this.where("announcements.target_type", "role")
            .whereNotNull("announcements.target_ids")
            .whereRaw("JSON_VALID(announcements.target_ids)")
            .whereRaw("JSON_CONTAINS(announcements.target_ids, ?)", [
              JSON.stringify(userRole),
            ]);
        });
      }
    });
  }

  const [{ count }] = await query.count("announcements.id as count");
  return Number(count);
}
