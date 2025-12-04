import express from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, authorize, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/login', userController.login);

// All authenticated routes
router.use(authenticate);

// Admin only routes
router.post('/users', isAdmin, userController.createUser);
router.get('/users', isAdmin, userController.getAllUsers);
router.get('/users/:id', isAdmin, userController.getUserById);
router.put('/users/:id', isAdmin, userController.updateUser);
router.post('/users/:id/reset-password', isAdmin, userController.resetUserPassword);
router.post('/users/:id/deactivate', isAdmin, userController.deactivateUser);

// Supervisor routes
router.get('/supervisors/:supervisorId/operators', authorize('admin', 'supervisor'), userController.getSupervisorOperators);

export default router;
