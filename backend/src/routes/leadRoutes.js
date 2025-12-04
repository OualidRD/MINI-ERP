import express from 'express';
import * as leadController from '../controllers/leadController.js';
import { authenticate, authorize, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Lead CRUD operations
router.post('/leads', authorize('admin', 'operator', 'supervisor'), leadController.createLead);
router.get('/leads', authorize('admin', 'operator', 'supervisor'), leadController.getAllLeads);
router.get('/leads/:id', authorize('admin', 'operator', 'supervisor'), leadController.getLeadById);
router.put('/leads/:id', authorize('admin', 'operator', 'supervisor'), leadController.updateLead);
router.delete('/leads/:id', isAdmin, leadController.deleteLead);

// Lead status operations
router.post('/leads/:id/assign', authorize('admin', 'supervisor'), leadController.assignLead);
router.post('/leads/:id/convert', isAdmin, leadController.convertLeadToClient);
router.post('/leads/:id/comment', authorize('admin', 'operator', 'supervisor'), leadController.addLeadComment);

// Filtered leads
router.get('/leads/operator/:operatorId', authorize('admin', 'supervisor', 'operator'), leadController.getLeadsByOperator);
router.get('/leads/status/:status', authorize('admin', 'operator', 'supervisor'), leadController.getLeadsByStatus);

export default router;
