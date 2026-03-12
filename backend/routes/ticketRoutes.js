import express from 'express';
import { createTicket, getTickets, getTicketById, updateTicket, addMessage } from '../controllers/ticketController.js';
import { protect, agentOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createTicket)
    .get(protect, getTickets);

router.route('/:id')
    .get(protect, getTicketById)
    .put(protect, agentOrAdmin, updateTicket);

router.route('/:id/messages')
    .post(protect, addMessage);

export default router;
