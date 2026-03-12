import Ticket from '../models/Ticket.js';

// @desc    Create new ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
    const { title, description, category, priority } = req.body;

    if (!title || !description) {
        res.status(400).json({ message: 'Title and description are required' });
        return;
    }

    const ticket = new Ticket({
        user: req.user._id,
        title,
        description,
        category: category || 'General',
        priority: priority || 'Medium'
    });

    try {
        const createdTicket = await ticket.save();
        res.status(201).json(createdTicket);
    } catch (error) {
        res.status(400).json({ message: 'Invalid ticket data' });
    }
};

// @desc    Get user tickets (or all for agents)
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res) => {
    try {
        if (req.user.role === 'agent' || req.user.role === 'admin') {
            const tickets = await Ticket.find({}).populate('user', 'name email').sort({ createdAt: -1 });
            res.json(tickets);
        } else {
            const tickets = await Ticket.find({ user: req.user._id }).sort({ createdAt: -1 });
            res.json(tickets);
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
const getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate('user', 'name email')
            .populate('messages.sender', 'name');

        if (ticket) {
            // Check authorization
            if (req.user.role === 'customer' && ticket.user._id.toString() !== req.user._id.toString()) {
                res.status(401).json({ message: 'Not authorized for this ticket' });
                return;
            }
            res.json(ticket);
        } else {
            res.status(404).json({ message: 'Ticket not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update ticket status/priority
// @route   PUT /api/tickets/:id
// @access  Private (Agent/Admin)
const updateTicket = async (req, res) => {
    try {
        const { status, priority, category } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (ticket) {
            ticket.status = status || ticket.status;
            ticket.priority = priority || ticket.priority;
            ticket.category = category || ticket.category;
            
            const updatedTicket = await ticket.save();
            res.json(updatedTicket);
        } else {
            res.status(404).json({ message: 'Ticket not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add message to ticket
// @route   POST /api/tickets/:id/messages
// @access  Private
const addMessage = async (req, res) => {
    try {
        const { content, isAiGenerated } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            res.status(404).json({ message: 'Ticket not found' });
            return;
        }

        if (req.user.role === 'customer' && ticket.user.toString() !== req.user._id.toString()) {
            res.status(401).json({ message: 'Not authorized for this ticket' });
            return;
        }

        const message = {
            sender: req.user._id,
            senderRole: req.user.role,
            content,
            isAiGenerated: isAiGenerated || false
        };

        ticket.messages.push(message);
        
        if(req.user.role === 'customer' && ticket.status === 'Resolved') {
            ticket.status = 'Open'; // reopen if customer replies
        } else if (req.user.role === 'agent' && ticket.status === 'Open') {
             ticket.status = 'In Progress';
        }

        await ticket.save();
        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export { createTicket, getTickets, getTicketById, updateTicket, addMessage };
