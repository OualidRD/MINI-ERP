import { db } from '../db/index.js';
import { claims, claimAttachments, claimComments, clients } from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import path from 'path';

// Create a new claim (client)
export const createClaim = async (req, res) => {
  try {
    const { clientId, title, description } = req.body;

    if (!clientId || !title || !description) {
      return res.status(400).json({ error: 'Client ID, title, and description are required' });
    }

    // Check if client exists
    const [client] = await db.select().from(clients).where(eq(clients.id, parseInt(clientId)));
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const [newClaim] = await db.insert(claims).values({
      clientId: parseInt(clientId),
      title,
      description,
    }).returning();

    res.status(201).json({
      message: 'Claim created successfully',
      claim: newClaim,
    });
  } catch (error) {
    console.error('Create claim error:', error);
    res.status(500).json({ error: 'Failed to create claim' });
  }
};

// Get all claims
export const getAllClaims = async (req, res) => {
  try {
    const allClaims = await db.select().from(claims).orderBy(desc(claims.createdAt));
    res.json(allClaims);
  } catch (error) {
    console.error('Get claims error:', error);
    res.status(500).json({ error: 'Failed to fetch claims' });
  }
};

// Get claim by ID with attachments and comments
export const getClaimById = async (req, res) => {
  try {
    const { id } = req.params;

    const [claim] = await db.select().from(claims).where(eq(claims.id, parseInt(id)));

    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    const attachments = await db.select().from(claimAttachments).where(eq(claimAttachments.claimId, parseInt(id)));
    const comments = await db.select().from(claimComments).where(eq(claimComments.claimId, parseInt(id)));

    res.json({
      ...claim,
      attachments,
      comments,
    });
  } catch (error) {
    console.error('Get claim error:', error);
    res.status(500).json({ error: 'Failed to fetch claim' });
  }
};

// Update claim status
export const updateClaimStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updateData = {
      status,
      updatedAt: new Date(),
    };

    // Set resolved time if status is resolved
    if (status === 'resolved') {
      updateData.resolvedAt = new Date();
    }

    const [updatedClaim] = await db.update(claims)
      .set(updateData)
      .where(eq(claims.id, parseInt(id)))
      .returning();

    if (!updatedClaim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    res.json({
      message: 'Claim status updated successfully',
      claim: updatedClaim,
    });
  } catch (error) {
    console.error('Update claim status error:', error);
    res.status(500).json({ error: 'Failed to update claim status' });
  }
};

// Assign claim to operator/supervisor
export const assignClaim = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedToId } = req.body;

    if (!assignedToId) {
      return res.status(400).json({ error: 'Assigned user ID is required' });
    }

    const [updatedClaim] = await db.update(claims)
      .set({
        assignedToId: parseInt(assignedToId),
        updatedAt: new Date(),
      })
      .where(eq(claims.id, parseInt(id)))
      .returning();

    if (!updatedClaim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    res.json({
      message: 'Claim assigned successfully',
      claim: updatedClaim,
    });
  } catch (error) {
    console.error('Assign claim error:', error);
    res.status(500).json({ error: 'Failed to assign claim' });
  }
};

// Add comment to claim
export const addClaimComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.userId;

    if (!comment) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    // Check if claim exists
    const [claim] = await db.select().from(claims).where(eq(claims.id, parseInt(id)));
    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    const [newComment] = await db.insert(claimComments).values({
      claimId: parseInt(id),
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

// Upload file attachment to claim
export const uploadClaimAttachment = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if claim exists
    const [claim] = await db.select().from(claims).where(eq(claims.id, parseInt(id)));
    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Store file info in database
    const [attachment] = await db.insert(claimAttachments).values({
      claimId: parseInt(id),
      fileName: req.file.originalname,
      filePath: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    }).returning();

    res.status(201).json({
      message: 'File uploaded successfully',
      attachment,
    });
  } catch (error) {
    console.error('Upload attachment error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
};

// Get claims by client
export const getClaimsByClient = async (req, res) => {
  try {
    const { clientId } = req.params;

    const clientClaims = await db.select()
      .from(claims)
      .where(eq(claims.clientId, parseInt(clientId)))
      .orderBy(desc(claims.createdAt));

    res.json(clientClaims);
  } catch (error) {
    console.error('Get client claims error:', error);
    res.status(500).json({ error: 'Failed to fetch client claims' });
  }
};

// Get claims by status
export const getClaimsByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const statusClaims = await db.select()
      .from(claims)
      .where(eq(claims.status, status))
      .orderBy(desc(claims.createdAt));

    res.json(statusClaims);
  } catch (error) {
    console.error('Get status claims error:', error);
    res.status(500).json({ error: 'Failed to fetch claims by status' });
  }
};

// Get claims assigned to user
export const getClaimsByAssignee = async (req, res) => {
  try {
    const { assigneeId } = req.params;

    const assigneeClaims = await db.select()
      .from(claims)
      .where(eq(claims.assignedToId, parseInt(assigneeId)))
      .orderBy(desc(claims.updatedAt));

    res.json(assigneeClaims);
  } catch (error) {
    console.error('Get assignee claims error:', error);
    res.status(500).json({ error: 'Failed to fetch assignee claims' });
  }
};

// Get claims analytics
export const getClaimsAnalytics = async (req, res) => {
  try {
    const allClaims = await db.select().from(claims);

    const analytics = {
      total: allClaims.length,
      byStatus: {
        submitted: allClaims.filter(c => c.status === 'submitted').length,
        in_review: allClaims.filter(c => c.status === 'in_review').length,
        resolved: allClaims.filter(c => c.status === 'resolved').length,
      },
      averageResolutionTime: calculateAverageResolutionTime(allClaims),
    };

    res.json(analytics);
  } catch (error) {
    console.error('Get claims analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch claims analytics' });
  }
};

function calculateAverageResolutionTime(claims) {
  const resolvedClaims = claims.filter(c => c.resolvedAt);
  if (resolvedClaims.length === 0) return 0;

  const totalTime = resolvedClaims.reduce((sum, claim) => {
    const submittedTime = new Date(claim.submittedAt).getTime();
    const resolvedTime = new Date(claim.resolvedAt).getTime();
    return sum + (resolvedTime - submittedTime);
  }, 0);

  return Math.round(totalTime / resolvedClaims.length / (1000 * 60 * 60 * 24)); // Return in days
}

// Delete claim (only if no attachments/comments)
export const deleteClaim = async (req, res) => {
  try {
    const { id } = req.params;

    const [deletedClaim] = await db.delete(claims)
      .where(eq(claims.id, parseInt(id)))
      .returning();

    if (!deletedClaim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    res.json({ message: 'Claim deleted successfully' });
  } catch (error) {
    console.error('Delete claim error:', error);
    res.status(500).json({ error: 'Failed to delete claim' });
  }
};
