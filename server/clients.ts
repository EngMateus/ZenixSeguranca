import { eq, like, desc, asc, and, or, isNotNull, sql } from "drizzle-orm";
import { clients, InsertClient, Client, purchases, InsertPurchase, Purchase, fraudAlerts, InsertFraudAlert } from "../drizzle/schema";
import { getDb } from "./db";

// In-memory store for camera counts (reset every few seconds)
let cameraCount = { productName: "Nutren", count: 0, updatedAt: new Date() };

export async function updateCameraCount(productName: string, count: number) {
  cameraCount = { productName, count, updatedAt: new Date() };
  return { success: true };
}

export async function getLatestCameraCount() {
  return cameraCount;
}

export async function createFraudAlert(alertData: InsertFraudAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(fraudAlerts).values(alertData);
  return result;
}

export async function getAllFraudAlerts() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(fraudAlerts)
    .orderBy(desc(fraudAlerts.createdAt));
  return result;
}

export async function updatePurchaseCameraValidatedQty(purchaseId: number, cameraValidatedQty: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .update(purchases)
    .set({ cameraValidatedQty })
    .where(eq(purchases.id, purchaseId));
  return result;
}

export async function createClient(clientData: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(clients).values(clientData);
  return result;
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(clients)
    .where(and(eq(clients.id, id), eq(clients.isDeleted, false)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getClientByCPF(cpf: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(clients)
    .where(and(eq(clients.cpf, cpf), eq(clients.isDeleted, false)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export interface ListClientsOptions {
  search?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  sortBy?: "createdAt" | "fullName";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export async function listClients(options: ListClientsOptions = {}): Promise<Client[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { search, approvalStatus, sortBy = "createdAt", sortOrder = "desc", limit = 20, offset = 0 } = options;

  const conditions: any[] = [eq(clients.isDeleted, false)];

  if (search) {
    conditions.push(
      or(
        like(clients.fullName, `%${search}%`),
        like(clients.cpf, `%${search}%`),
        like(clients.phone, `%${search}%`),
        like(clients.email, `%${search}%`)
      )
    );
  }

  if (approvalStatus) {
    conditions.push(eq(clients.approvalStatus, approvalStatus));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderColumn = sortBy === "fullName" ? clients.fullName : clients.createdAt;
  const orderFn = sortOrder === "asc" ? asc : desc;

  const result = await db
    .select()
    .from(clients)
    .where(whereClause)
    .orderBy(orderFn(orderColumn))
    .limit(limit)
    .offset(offset);

  return result;
}

export async function countClients(options: Omit<ListClientsOptions, "limit" | "offset" | "sortBy" | "sortOrder"> = {}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { search, approvalStatus } = options;

  const conditions: any[] = [eq(clients.isDeleted, false)];

  if (search) {
    conditions.push(
      or(
        like(clients.fullName, `%${search}%`),
        like(clients.cpf, `%${search}%`),
        like(clients.phone, `%${search}%`),
        like(clients.email, `%${search}%`)
      )
    );
  }

  if (approvalStatus) {
    conditions.push(eq(clients.approvalStatus, approvalStatus));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const result = await db.select().from(clients).where(whereClause);
  return result.length;
}

export async function updateClientApprovalStatus(id: number, status: "pending" | "approved" | "rejected") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .update(clients)
    .set({ approvalStatus: status, updatedAt: new Date() })
    .where(eq(clients.id, id));

  return result;
}

export async function softDeleteClient(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(clients).where(eq(clients.id, id));
}

export async function getClientStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const allClients = await db.select().from(clients).where(eq(clients.isDeleted, false));
  const totalClients = allClients.length;
  const approvedClients = allClients.filter(c => c.approvalStatus === "approved").length;
  const pendingClients = allClients.filter(c => c.approvalStatus === "pending").length;
  const rejectedClients = allClients.filter(c => c.approvalStatus === "rejected").length;

  return {
    total: totalClients,
    approved: approvedClients,
    pending: pendingClients,
    rejected: rejectedClients,
  };
}

export async function getAllFaceDescriptors() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({
      id: clients.id,
      fullName: clients.fullName,
      city: clients.city,
      state: clients.state,
      faceDescriptor: clients.faceDescriptor,
      profilePhotoUrl: clients.profilePhotoUrl,
      faceSnapshotUrl: clients.faceSnapshotUrl,
      approvalStatus: clients.approvalStatus,
    })
    .from(clients)
    .where(and(eq(clients.isDeleted, false), isNotNull(clients.faceDescriptor)));

  return result.filter(c => c.faceDescriptor != null);
}

export async function createPurchase(purchaseData: InsertPurchase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(purchases).values(purchaseData);
  return { insertId: result.lastInsertId };
}

export async function getPurchasesByClientId(clientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(purchases)
    .where(eq(purchases.clientId, clientId))
    .orderBy(desc(purchases.createdAt));
  return result;
}

export async function getAllPurchases() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select()
    .from(purchases)
    .orderBy(desc(purchases.createdAt));
  return result;
}

