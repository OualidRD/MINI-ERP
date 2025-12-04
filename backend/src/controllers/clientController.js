import { db } from '../db/index.js';
import { clients, clientComments, activityHistory, clientProducts, products } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';

// Get all clients
export const getAllClients = async (req, res) => {
  try {
    const allClients = await db.select().from(clients).orderBy(desc(clients.createdAt));
    res.json(allClients);
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
};

// Get client by ID with full details
export const getClientById = async (req, res) => {
  try {
    const { id } = req.params;

    const [client] = await db.select().from(clients).where(eq(clients.id, parseInt(id)));

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Get client products
    const clientProds = await db.select({
      id: clientProducts.id,
      productId: clientProducts.productId,
      assignedPrice: clientProducts.assignedPrice,
      assignedAt: clientProducts.assignedAt,
      product: {
        id: products.id,
        name: products.name,
        type: products.type,
        basePrice: products.basePrice,
      },
    })
      .from(clientProducts)
      .leftJoin(products, eq(clientProducts.productId, products.id))
      .where(eq(clientProducts.clientId, parseInt(id)));

    // Get client comments
    const comments = await db.select().from(clientComments).where(eq(clientComments.clientId, parseInt(id)));

    // Get activity history
    const history = await db.select().from(activityHistory).where(eq(activityHistory.clientId, parseInt(id)));

    res.json({
      ...client,
      products: clientProds,
      comments,
      activityHistory: history,
    });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
};

// Update client
export const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company, address, city, country, notes } = req.body;

    const [updatedClient] = await db.update(clients)
      .set({
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
        company: company || undefined,
        address: address || undefined,
        city: city || undefined,
        country: country || undefined,
        notes: notes || undefined,
        updatedAt: new Date(),
      })
      .where(eq(clients.id, parseInt(id)))
      .returning();

    if (!updatedClient) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json({
      message: 'Client updated successfully',
      client: updatedClient,
    });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Failed to update client' });
  }
};

// Add comment to client
export const addClientComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.userId;

    if (!comment) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    // Check if client exists
    const [client] = await db.select().from(clients).where(eq(clients.id, parseInt(id)));
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const [newComment] = await db.insert(clientComments).values({
      clientId: parseInt(id),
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

// Log activity
export const logActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, description } = req.body;
    const userId = req.user.userId;

    if (!action) {
      return res.status(400).json({ error: 'Action is required' });
    }

    const [activity] = await db.insert(activityHistory).values({
      clientId: parseInt(id),
      userId,
      action,
      description: description || null,
    }).returning();

    res.status(201).json({
      message: 'Activity logged successfully',
      activity,
    });
  } catch (error) {
    console.error('Log activity error:', error);
    res.status(500).json({ error: 'Failed to log activity' });
  }
};

// Assign product/service to client
export const assignProductToClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { productId, assignedPrice } = req.body;

    if (!productId || !assignedPrice) {
      return res.status(400).json({ error: 'Product ID and assigned price are required' });
    }

    // Check if client exists
    const [client] = await db.select().from(clients).where(eq(clients.id, parseInt(id)));
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Check if product exists
    const [product] = await db.select().from(products).where(eq(products.id, parseInt(productId)));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [assignment] = await db.insert(clientProducts).values({
      clientId: parseInt(id),
      productId: parseInt(productId),
      assignedPrice: parseFloat(assignedPrice),
    }).returning();

    // Update client total income
    const newTotalIncome = parseFloat(client.totalIncome || 0) + parseFloat(assignedPrice);
    await db.update(clients)
      .set({
        totalIncome: newTotalIncome,
        updatedAt: new Date(),
      })
      .where(eq(clients.id, parseInt(id)));

    res.status(201).json({
      message: 'Product assigned to client successfully',
      assignment,
    });
  } catch (error) {
    console.error('Assign product error:', error);
    res.status(500).json({ error: 'Failed to assign product' });
  }
};

// Remove product from client
export const removeProductFromClient = async (req, res) => {
  try {
    const { clientId, assignmentId } = req.params;

    const [assignment] = await db.select().from(clientProducts).where(eq(clientProducts.id, parseInt(assignmentId)));
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    await db.delete(clientProducts).where(eq(clientProducts.id, parseInt(assignmentId)));

    // Update client total income
    const [client] = await db.select().from(clients).where(eq(clients.id, parseInt(clientId)));
    const newTotalIncome = parseFloat(client.totalIncome || 0) - parseFloat(assignment.assignedPrice);
    await db.update(clients)
      .set({
        totalIncome: Math.max(0, newTotalIncome),
        updatedAt: new Date(),
      })
      .where(eq(clients.id, parseInt(clientId)));

    res.json({ message: 'Product removed from client successfully' });
  } catch (error) {
    console.error('Remove product error:', error);
    res.status(500).json({ error: 'Failed to remove product' });
  }
};

// Get client income breakdown
export const getClientIncomeBreakdown = async (req, res) => {
  try {
    const allClients = await db.select({
      id: clients.id,
      name: clients.name,
      company: clients.company,
      totalIncome: clients.totalIncome,
      email: clients.email,
    }).from(clients).orderBy(desc(clients.totalIncome));

    res.json(allClients);
  } catch (error) {
    console.error('Get income breakdown error:', error);
    res.status(500).json({ error: 'Failed to fetch income breakdown' });
  }
};
