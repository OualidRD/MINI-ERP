import express from 'express';
import multer from 'multer';
import path from 'path';
import * as claimController from '../controllers/claimController.js';
import { authenticate, authorize, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, and PNG allowed.'));
    }
  }
});

router.use(authenticate);

// Claim CRUD operations
router.post('/claims', authorize('admin', 'operator', 'supervisor', 'client'), claimController.createClaim);
router.get('/claims', authorize('admin', 'operator', 'supervisor'), claimController.getAllClaims);
router.get('/claims/:id', authorize('admin', 'operator', 'supervisor', 'client'), claimController.getClaimById);
router.put('/claims/:id/status', authorize('admin', 'operator', 'supervisor'), claimController.updateClaimStatus);
router.delete('/claims/:id', isAdmin, claimController.deleteClaim);

// Claim operations
router.post('/claims/:id/assign', authorize('admin', 'supervisor'), claimController.assignClaim);
router.post('/claims/:id/comment', authorize('admin', 'operator', 'supervisor', 'client'), claimController.addClaimComment);
router.post('/claims/:id/upload', upload.single('file'), claimController.uploadClaimAttachment);

// Filtered claims
router.get('/claims/client/:clientId', authorize('admin', 'operator', 'supervisor', 'client'), claimController.getClaimsByClient);
router.get('/claims/status/:status', authorize('admin', 'operator', 'supervisor'), claimController.getClaimsByStatus);
router.get('/claims/assignee/:assigneeId', authorize('admin', 'operator', 'supervisor'), claimController.getClaimsByAssignee);

// Analytics
router.get('/claims/analytics/overview', isAdmin, claimController.getClaimsAnalytics);

export default router;
