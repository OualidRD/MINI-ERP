import express from 'express';
import * as clientController from '../controllers/clientController.js';
import { authenticate, authorize, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Client CRUD operations
router.get('/clients', authorize('admin', 'operator', 'supervisor'), clientController.getAllClients);
router.get('/clients/:id', authorize('admin', 'operator', 'supervisor', 'client'), clientController.getClientById);
router.put('/clients/:id', authorize('admin', 'operator', 'supervisor'), clientController.updateClient);

// Client operations
router.post('/clients/:id/comment', authorize('admin', 'operator', 'supervisor'), clientController.addClientComment);
router.post('/clients/:id/activity', authorize('admin', 'operator', 'supervisor'), clientController.logActivity);
router.post('/clients/:id/products', authorize('admin', 'supervisor'), clientController.assignProductToClient);
router.delete('/clients/:clientId/products/:assignmentId', isAdmin, clientController.removeProductFromClient);

// Analytics
router.get('/clients/analytics/income', isAdmin, clientController.getClientIncomeBreakdown);

export default router;
