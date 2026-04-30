import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Clientes cadastrados no hub da Zenix Segurança
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  birthDate: timestamp("birthDate").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 2 }).notNull(),
  address: text("address"),
  profilePhotoUrl: varchar("profilePhotoUrl", { length: 512 }),
  profilePhotoKey: varchar("profilePhotoKey", { length: 512 }),
  faceDescriptor: text("faceDescriptor"), // JSON array of 128 floats (face embedding)
  faceSnapshotUrl: varchar("faceSnapshotUrl", { length: 512 }), // webcam snapshot stored in S3
  faceSnapshotKey: varchar("faceSnapshotKey", { length: 512 }),
  termsAccepted: boolean("termsAccepted").default(false).notNull(),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  isDeleted: boolean("isDeleted").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

export const purchases = mysqlTable("purchases", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  marketName: varchar("marketName", { length: 255 }).notNull(),
  marketAddress: varchar("marketAddress", { length: 512 }).notNull(),
  itemsJson: text("itemsJson").notNull(), // JSON array of {name, price, quantity}
  totalValue: int("totalValue").notNull(), // em centavos
  cameraValidatedQty: int("cameraValidatedQty"), // Qtd validada pela câmera
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const fraudAlerts = mysqlTable("fraud_alerts", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("client_id").notNull(),
  clientName: varchar("client_name", { length: 255 }),
  productName: varchar("product_name", { length: 50 }).notNull(),
  purchasedQty: int("purchased_qty").notNull(),
  cameraQty: int("camera_qty").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FraudAlert = typeof fraudAlerts.$inferSelect;
export type InsertFraudAlert = typeof fraudAlerts.$inferInsert;

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;
