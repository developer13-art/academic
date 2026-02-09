import { db } from "./db";
import {
  users, projects, transactions,
  type User, type InsertUser,
  type Project, type InsertProject, type UpdateProjectRequest,
  type Transaction, type InsertTransaction
} from "@shared/schema";
import { eq, and, or, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { isVerified?: boolean, balance?: string }): Promise<User>;
  updateUserBalance(userId: number, newBalance: string): Promise<User>;

  // Projects
  getProject(id: number): Promise<Project | undefined>;
  listProjects(filters?: { department?: string, status?: string, authorId?: number, buyerId?: number }): Promise<Project[]>;
  createProject(project: InsertProject & { authorId: number, status?: string }): Promise<Project>;
  updateProject(id: number, updates: UpdateProjectRequest): Promise<Project>;
  
  // Wallet
  getTransactions(userId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser & { isVerified?: boolean, balance?: string }): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserBalance(userId: number, newBalance: string): Promise<User> {
    const [user] = await db.update(users)
      .set({ balance: newBalance })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async listProjects(filters?: { department?: string, status?: string, authorId?: number, buyerId?: number }): Promise<Project[]> {
    let query = db.select().from(projects);
    const conditions = [];

    if (filters?.department) conditions.push(eq(projects.department, filters.department));
    if (filters?.status) conditions.push(eq(projects.status, filters.status as any));
    if (filters?.authorId) conditions.push(eq(projects.authorId, filters.authorId));
    if (filters?.buyerId) conditions.push(eq(projects.buyerId, filters.buyerId));

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }

    return await query;
  }

  async createProject(project: InsertProject & { authorId: number, status?: string }): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project as any).returning();
    return newProject;
  }

  async updateProject(id: number, updates: UpdateProjectRequest): Promise<Project> {
    const [updated] = await db.update(projects)
      .set(updates as any)
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async getTransactions(userId: number): Promise<Transaction[]> {
    return await db.select().from(transactions).where(
      or(
        eq(transactions.fromUserId, userId),
        eq(transactions.toUserId, userId)
      )
    ).orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }
}

export const storage = new DatabaseStorage();
