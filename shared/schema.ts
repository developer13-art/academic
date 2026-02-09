import { pgTable, text, serial, integer, boolean, timestamp, decimal, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const roleEnum = pgEnum("role", ["student", "provider", "admin"]);
export const projectStatusEnum = pgEnum("project_status", ["draft", "pending_approval", "approved", "rejected", "sold"]);
export const transactionTypeEnum = pgEnum("transaction_type", ["deposit", "withdrawal", "payment", "commission", "refund"]);

// === TABLE DEFINITIONS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull().default("student"),
  name: text("name").notNull(),
  bio: text("bio"),
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull().default("0.00"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  department: text("department").notNull(),
  objectives: text("objectives"),
  methodology: text("methodology"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  status: projectStatusEnum("status").notNull().default("pending_approval"),
  content: text("content"),
  authorId: integer("author_id").notNull(),
  buyerId: integer("buyer_id"),
  licenseKey: text("license_key"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  type: transactionTypeEnum("type").notNull(),
  fromUserId: integer("from_user_id"),
  toUserId: integer("to_user_id"),
  projectId: integer("project_id"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const usersRelations = relations(users, ({ many }) => ({
  projectsAuthored: many(projects, { relationName: "author" }),
  projectsBought: many(projects, { relationName: "buyer" }),
  transactionsSent: many(transactions, { relationName: "sender" }),
  transactionsReceived: many(transactions, { relationName: "receiver" }),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  author: one(users, {
    fields: [projects.authorId],
    references: [users.id],
    relationName: "author",
  }),
  buyer: one(users, {
    fields: [projects.buyerId],
    references: [users.id],
    relationName: "buyer",
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  sender: one(users, {
    fields: [transactions.fromUserId],
    references: [users.id],
    relationName: "sender",
  }),
  receiver: one(users, {
    fields: [transactions.toUserId],
    references: [users.id],
    relationName: "receiver",
  }),
  project: one(projects, {
    fields: [transactions.projectId],
    references: [projects.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, balance: true, isVerified: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, status: true, authorId: true, buyerId: true, licenseKey: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

// Request types
export type CreateProjectRequest = InsertProject;
export type UpdateProjectRequest = Partial<InsertProject> & { 
  status?: "draft" | "pending_approval" | "approved" | "rejected" | "sold";
  buyerId?: number;
  licenseKey?: string;
};
export type PurchaseProjectRequest = { projectId: number };
export type WalletFundRequest = { amount: number };

// Response types
export type AuthResponse = User;
export type ProjectResponse = Project & { authorName?: string };
export type WalletResponse = { balance: string; transactions: Transaction[] };
