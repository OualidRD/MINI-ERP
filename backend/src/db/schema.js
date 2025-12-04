import { pgTable, text, serial, timestamp, integer, decimal, varchar, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Note: Enums will be created at database level, but we use varchar for schema compatibility

// Users Table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  password: text('password').notNull(),
  role: varchar('role', { length: 50 }).notNull().default('operator'),
  supervisorId: integer('supervisor_id'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Leads Table
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  company: varchar('company', { length: 255 }),
  source: varchar('source', { length: 100 }),
  status: varchar('status', { length: 50 }).notNull().default('new'),
  assignedToId: integer('assigned_to_id'),
  estimatedValue: decimal('estimated_value', { precision: 12, scale: 2 }),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Leads Comments
export const leadComments = pgTable('lead_comments', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').notNull(),
  userId: integer('user_id').notNull(),
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Clients Table
export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  company: varchar('company', { length: 255 }),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  country: varchar('country', { length: 100 }),
  totalIncome: decimal('total_income', { precision: 12, scale: 2 }).default('0'),
  notes: text('notes'),
  convertedFromLeadId: integer('converted_from_lead_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Client Comments
export const clientComments = pgTable('client_comments', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull(),
  userId: integer('user_id').notNull(),
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Activity History
export const activityHistory = pgTable('activity_history', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull(),
  userId: integer('user_id'),
  action: varchar('action', { length: 255 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Products/Services Table (Generic)
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  type: varchar('type', { length: 100 }).notNull(), // e.g., 'insurance', 'real_estate', 'service'
  category: varchar('category', { length: 100 }), // e.g., 'health', 'property', 'consulting'
  basePrice: decimal('base_price', { precision: 12, scale: 2 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Client Products Assignment
export const clientProducts = pgTable('client_products', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull(),
  productId: integer('product_id').notNull(),
  assignedPrice: decimal('assigned_price', { precision: 12, scale: 2 }).notNull(),
  assignedAt: timestamp('assigned_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Claims Table
export const claims = pgTable('claims', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('submitted'),
  assignedToId: integer('assigned_to_id'),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Claims Attachments
export const claimAttachments = pgTable('claim_attachments', {
  id: serial('id').primaryKey(),
  claimId: integer('claim_id').notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  filePath: text('file_path').notNull(),
  fileType: varchar('file_type', { length: 50 }),
  fileSize: integer('file_size'),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

// Claims Comments
export const claimComments = pgTable('claim_comments', {
  id: serial('id').primaryKey(),
  claimId: integer('claim_id').notNull(),
  userId: integer('user_id').notNull(),
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  leads: many(leads),
  claims: many(claims),
  leadComments: many(leadComments),
  clientComments: many(clientComments),
  claimComments: many(claimComments),
  supervisor: one(users, {
    fields: [users.supervisorId],
    references: [users.id],
  }),
  subordinates: many(users),
  activityHistory: many(activityHistory),
}));

export const leadsRelations = relations(leads, ({ many, one }) => ({
  assignedTo: one(users, {
    fields: [leads.assignedToId],
    references: [users.id],
  }),
  comments: many(leadComments),
}));

export const leadCommentsRelations = relations(leadComments, ({ one }) => ({
  lead: one(leads, {
    fields: [leadComments.leadId],
    references: [leads.id],
  }),
  user: one(users, {
    fields: [leadComments.userId],
    references: [users.id],
  }),
}));

export const clientsRelations = relations(clients, ({ many, one }) => ({
  comments: many(clientComments),
  products: many(clientProducts),
  claims: many(claims),
  activityHistory: many(activityHistory),
}));

export const clientCommentsRelations = relations(clientComments, ({ one }) => ({
  client: one(clients, {
    fields: [clientComments.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [clientComments.userId],
    references: [users.id],
  }),
}));

export const clientProductsRelations = relations(clientProducts, ({ one }) => ({
  client: one(clients, {
    fields: [clientProducts.clientId],
    references: [clients.id],
  }),
  product: one(products, {
    fields: [clientProducts.productId],
    references: [products.id],
  }),
}));

export const productsRelations = relations(products, ({ many }) => ({
  clientProducts: many(clientProducts),
}));

export const claimsRelations = relations(claims, ({ many, one }) => ({
  client: one(clients, {
    fields: [claims.clientId],
    references: [clients.id],
  }),
  assignedTo: one(users, {
    fields: [claims.assignedToId],
    references: [users.id],
  }),
  attachments: many(claimAttachments),
  comments: many(claimComments),
}));

export const claimAttachmentsRelations = relations(claimAttachments, ({ one }) => ({
  claim: one(claims, {
    fields: [claimAttachments.claimId],
    references: [claims.id],
  }),
}));

export const claimCommentsRelations = relations(claimComments, ({ one }) => ({
  claim: one(claims, {
    fields: [claimComments.claimId],
    references: [claims.id],
  }),
  user: one(users, {
    fields: [claimComments.userId],
    references: [users.id],
  }),
}));

export const activityHistoryRelations = relations(activityHistory, ({ one }) => ({
  client: one(clients, {
    fields: [activityHistory.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [activityHistory.userId],
    references: [users.id],
  }),
}));
