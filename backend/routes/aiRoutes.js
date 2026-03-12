import express from 'express';
import { generateAiReply, categorizeTicket } from '../controllers/aiController.js';
import { protect, agentOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate-reply', protect, agentOrAdmin, generateAiReply);
router.post('/categorize', protect, categorizeTicket);

export default router;
