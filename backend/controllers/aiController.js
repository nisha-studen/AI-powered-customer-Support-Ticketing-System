import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// @desc    Generate AI reply for a ticket
// @route   POST /api/ai/generate-reply
// @access  Private (Agent/Admin)
export const generateAiReply = async (req, res) => {
    try {
        const { ticketContext, previousMessages } = req.body;
        
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'AI is not configured appropriately.' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        You are an elite, highly professional AI customer support agent. 
        Ticket context: ${JSON.stringify(ticketContext)}
        Previous messages: ${JSON.stringify(previousMessages)}
        
        Write a concise, empathetic, and highly professional reply to the customer to help resolve their issue or provide the next steps. Address the customer respectfully. Keep it under 150 words. Do not include signature placeholders like "[Your Name]".
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        res.json({ reply: responseText });
    } catch (error) {
        console.error('AI Reply Error:', error);
        res.status(500).json({ message: 'Failed to generate AI reply' });
    }
};

// @desc    Auto-categorize ticket via AI
// @route   POST /api/ai/categorize
// @access  Private
export const categorizeTicket = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.json({ category: 'General', priority: 'Medium' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        Analyze the following IT/Customer Support ticket:
        Title: ${title}
        Description: ${description}

        Categorize it into one of these strict categories: Technical, Billing, General, Account.
        Assign a priority: Low, Medium, High, Critical.

        Return ONLY a JSON object (no markdown, no backticks) with keys "category" and "priority", like:
        {"category": "Technical", "priority": "High"}
        `;

        const result = await model.generateContent(prompt);
        let responseText = result.response.text().trim();
        
        // Remove markdown block if model included it
        if(responseText.startsWith('\`\`\`json')) {
            responseText = responseText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
        }

        const parsed = JSON.parse(responseText);
        res.json(parsed);

    } catch (error) {
        console.error('AI Categorization Error:', error);
        res.json({ category: 'General', priority: 'Medium' }); // Fallback
    }
};
