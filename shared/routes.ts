import { z } from 'zod';
import { insertUserSchema, insertProjectSchema, users, projects, transactions } from './schema';

export { type InsertUser, type InsertProject } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  paymentRequired: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects',
      input: z.object({
        department: z.string().optional(),
        status: z.enum(["draft", "pending_approval", "approved", "rejected", "sold"]).optional(),
        mine: z.boolean().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id',
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects',
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/projects/:id',
      input: insertProjectSchema.partial().extend({
        status: z.enum(["draft", "pending_approval", "approved", "rejected", "sold"]).optional(),
        buyerId: z.number().optional(),
        licenseKey: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        403: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    purchase: {
      method: 'POST' as const,
      path: '/api/projects/:id/purchase',
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.paymentRequired,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  wallet: {
    get: {
      method: 'GET' as const,
      path: '/api/wallet',
      responses: {
        200: z.object({
          balance: z.string(),
          transactions: z.array(z.custom<typeof transactions.$inferSelect>())
        }),
        401: errorSchemas.unauthorized,
      },
    },
    fund: {
      method: 'POST' as const,
      path: '/api/wallet/fund',
      input: z.object({
        amount: z.number().min(1),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  admin: {
    pendingProjects: {
      method: 'GET' as const,
      path: '/api/admin/projects/pending',
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
        403: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
