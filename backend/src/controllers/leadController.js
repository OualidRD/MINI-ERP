import { db } from '../db/index.js';
import { leads, leadComments, clients } from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';

// Create a new lead
export const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, source, estimatedValue, notes } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const [newLead] = await db.insert(leads).values({
      name,
      email,
      phone: phone || null,
      company: company || null,
      source: source || null,
      estimatedValue: estimatedValue ? parseFloat(estimatedValue) : null,
      notes: notes || null,
    }).returning();

    res.status(201).json({
      message: 'Lead created successfully',
      lead: newLead,
    });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ error: 'Failed to create lead' });
  }
};

// Get all leads
export const getAllLeads = async (req, res) => {
  try {
    const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
    res.json(allLeads);
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
};

// Get lead by ID with comments
export const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    const [lead] = await db.select().from(leads).where(eq(leads.id, parseInt(id)));

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const comments = await db.select().from(leadComments).where(eq(leadComments.leadId, parseInt(id)));

    res.json({
      ...lead,
      comments,
    });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ error: 'Failed to fetch lead' });
  }
};

// Update lead
export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company, source, status, estimatedValue, notes, assignedToId } = req.body;

    const [updatedLead] = await db.update(leads)
      .set({
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
        company: company || undefined,
        source: source || undefined,
        status: status || undefined,
        estimatedValue: estimatedValue ? parseFloat(estimatedValue) : undefined,
        notes: notes || undefined,
        assignedToId: assignedToId || undefined,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, parseInt(id)))
      .returning();

    if (!updatedLead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({
      message: 'Lead updated successfully',
      lead: updatedLead,
    });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ error: 'Failed to update lead' });
  }
};

// Delete lead
export const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    const [deletedLead] = await db.delete(leads)
      .where(eq(leads.id, parseInt(id)))
      .returning();

    if (!deletedLead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ error: 'Failed to delete lead' });
  }
};

// Add comment to lead
export const addLeadComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.userId;

    if (!comment) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    // Check if lead exists
    const [lead] = await db.select().from(leads).where(eq(leads.id, parseInt(id)));
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const [newComment] = await db.insert(leadComments).values({
      leadId: parseInt(id),
      userId,
      comment,
    }).returning();

    res.status(201).json({
      message: 'Comment added successfully',
      comment: newComment,
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
};

// Assign lead to operator
export const assignLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedToId } = req.body;

    if (!assignedToId) {
      return res.status(400).json({ error: 'Assigned operator ID is required' });
    }

    const [updatedLead] = await db.update(leads)
      .set({
        assignedToId: parseInt(assignedToId),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, parseInt(id)))
      .returning();

    if (!updatedLead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({
      message: 'Lead assigned successfully',
      lead: updatedLead,
    });
  } catch (error) {
    console.error('Assign lead error:', error);
    res.status(500).json({ error: 'Failed to assign lead' });
  }
};

// Convert lead to client
export const convertLeadToClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { address, city, country } = req.body;

    // Get the lead
    const [lead] = await db.select().from(leads).where(eq(leads.id, parseInt(id)));
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Create client from lead data
    const [newClient] = await db.insert(clients).values({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      address: address || null,
      city: city || null,
      country: country || null,
      convertedFromLeadId: parseInt(id),
      totalIncome: 0,
    }).returning();

    // Update lead status to "converted"
    await db.update(leads)
      .set({
        status: 'converted',
        updatedAt: new Date(),
      })
      .where(eq(leads.id, parseInt(id)));

    res.json({
      message: 'Lead converted to client successfully',
      client: newClient,
    });
  } catch (error) {
    console.error('Convert lead error:', error);
    res.status(500).json({ error: 'Failed to convert lead' });
  }
};

// Get leads by operator
export const getLeadsByOperator = async (req, res) => {
  try {
    const { operatorId } = req.params;

    const operatorLeads = await db.select()
      .from(leads)
      .where(eq(leads.assignedToId, parseInt(operatorId)))
      .orderBy(desc(leads.updatedAt));

    res.json(operatorLeads);
  } catch (error) {
    console.error('Get operator leads error:', error);
    res.status(500).json({ error: 'Failed to fetch operator leads' });
  }
};

// Get leads by status
export const getLeadsByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const statusLeads = await db.select()
      .from(leads)
      .where(eq(leads.status, status))
      .orderBy(desc(leads.createdAt));

    res.json(statusLeads);
  } catch (error) {
    console.error('Get status leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads by status' });
  }
};
