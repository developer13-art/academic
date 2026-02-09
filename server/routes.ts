import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import pgSession from "connect-pg-simple";
import { pool } from "./db";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedPasswordBuf = Buffer.from(hashed, "hex");
  const suppliedPasswordBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedPasswordBuf, suppliedPasswordBuf);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === AUTH SETUP ===
  const PostgresStore = pgSession(session);
  const sessionStore = new PostgresStore({
    pool,
    createTableIfMissing: true,
  });

  app.use(
    session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "acadbridge_secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Incorrect username." });
        }
        const isValid = await comparePasswords(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Incorrect password." });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // === AUTH ROUTES ===
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({
        ...input,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      next(err);
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }
    res.json(req.user);
  });

  // === PROJECT ROUTES ===
  app.get(api.projects.list.path, async (req, res) => {
    const filters: any = {};
    if (req.query.department) filters.department = req.query.department;
    if (req.query.status) filters.status = req.query.status;
    
    if (req.query.mine === 'true') {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      filters.authorId = (req.user as any).id; 
    }

    const projects = await storage.listProjects(filters);
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject({
        ...input,
        authorId: (req.user as any).id,
        status: "pending_approval",
      });
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.projects.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const projectId = Number(req.params.id);
    const project = await storage.getProject(projectId);
    
    if (!project) return res.status(404).json({ message: "Project not found" });
    
    if (project.authorId !== (req.user as any).id && (req.user as any).role !== 'admin') {
      return res.sendStatus(403);
    }

    const input = api.projects.update.input.parse(req.body);
    const updated = await storage.updateProject(projectId, input);
    res.json(updated);
  });

  app.post(api.projects.purchase.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const projectId = Number(req.params.id);
    const project = await storage.getProject(projectId);
    
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.status !== 'approved') return res.status(400).json({ message: "Project not available for sale" });
    
    const buyer = req.user as any;
    const price = Number(project.price);
    const balance = Number(buyer.balance);

    if (balance < price) {
      return res.status(400).json({ message: "Insufficient funds" });
    }

    const newBalance = (balance - price).toFixed(2);
    await storage.updateUserBalance(buyer.id, newBalance);

    await storage.createTransaction({
      amount: project.price,
      type: "payment",
      fromUserId: buyer.id,
      toUserId: project.authorId,
      projectId: project.id,
      description: `Purchase of project: ${project.title}`
    });

    const updatedProject = await storage.updateProject(projectId, {
      status: "sold",
      buyerId: buyer.id,
      licenseKey: `LIC-${Date.now()}-${buyer.id}`,
    });

    const author = await storage.getUser(project.authorId);
    if (author) {
      const authorNewBalance = (Number(author.balance) + price).toFixed(2);
      await storage.updateUserBalance(author.id, authorNewBalance);
    }

    res.json(updatedProject);
  });

  // === WALLET ROUTES ===
  app.get(api.wallet.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).id;
    const balance = (req.user as any).balance;
    const transactions = await storage.getTransactions(userId);
    res.json({ balance, transactions });
  });

  app.post(api.wallet.fund.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { amount } = req.body;
    
    const userId = (req.user as any).id;
    const currentBalance = Number((req.user as any).balance);
    const newBalance = (currentBalance + amount).toFixed(2);

    const user = await storage.updateUserBalance(userId, newBalance);
    
    await storage.createTransaction({
      amount: amount.toFixed(2),
      type: "deposit",
      toUserId: userId,
      description: "Wallet funding",
      fromUserId: null,
      projectId: null
    });

    res.json(user);
  });

  // === ADMIN ROUTES ===
  app.get(api.admin.pendingProjects.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if ((req.user as any).role !== 'admin') return res.sendStatus(403);
    
    const projects = await storage.listProjects({ status: 'pending_approval' });
    res.json(projects);
  });

  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const adminUser = await storage.getUserByUsername("admin");
  if (!adminUser) {
    const hashedPassword = await hashPassword("admin123");
    await storage.createUser({
      username: "admin",
      password: hashedPassword,
      role: "admin",
      name: "System Admin",
      bio: "Platform Administrator",
    });
    console.log("Admin user created: admin / admin123");
  }

  const providerUser = await storage.getUserByUsername("provider");
  if (!providerUser) {
    const hashedPassword = await hashPassword("provider123");
    await storage.createUser({
      username: "provider",
      password: hashedPassword,
      role: "provider",
      name: "Dr. Academic Provider",
      bio: "Expert in Computer Science and Engineering projects.",
      isVerified: true,
    });
    console.log("Provider user created: provider / provider123");
  }

  const studentUser = await storage.getUserByUsername("student");
  if (!studentUser) {
    const hashedPassword = await hashPassword("student123");
    await storage.createUser({
      username: "student",
      password: hashedPassword,
      role: "student",
      name: "Jane Student",
      bio: "Final year CS student.",
      balance: "100.00",
    });
    console.log("Student user created: student / student123");
  }

  const provider = await storage.getUserByUsername("provider");
  if (provider) {
    const projectsList = await storage.listProjects({ authorId: provider.id });
    if (projectsList.length === 0) {
      await storage.createProject({
        title: "AI-Based Traffic Management System",
        description: "A complete system for managing urban traffic using computer vision and AI algorithms.",
        department: "Computer Science",
        objectives: "1. Detect vehicles\n2. Optimize traffic light timing",
        methodology: "Python, OpenCV, TensorFlow",
        price: "50.00",
        authorId: provider.id,
        status: "approved",
        content: "http://example.com/project-content",
      });

      await storage.createProject({
        title: "Blockchain for Supply Chain",
        description: "Decentralized application to track supply chain items securely.",
        department: "Information Technology",
        objectives: "1. Create smart contracts\n2. Build frontend dashboard",
        methodology: "Solidity, React, Ethereum",
        price: "75.00",
        authorId: provider.id,
        status: "approved",
        content: "http://example.com/project-content-2",
      });

      await storage.createProject({
        title: "Smart Home Automation via IoT",
        description: "Control home appliances remotely using IoT devices and a mobile app.",
        department: "Electrical Engineering",
        objectives: "1. Circuit design\n2. Mobile app integration",
        methodology: "Arduino, Flutter, MQTT",
        price: "40.00",
        authorId: provider.id,
        status: "pending_approval",
        content: "http://example.com/project-content-3",
      });
      console.log("Sample projects created.");
    }
  }
}
