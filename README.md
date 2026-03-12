# MERN AI Support Ticketing System Setup Guide

## Requirements
1. **MongoDB**: You need a running MongoDB instance or a MongoDB Atlas URI.
2. **Google Gemini API Key**: Needed for the AI auto-categorization and reply generation.

## 1. Environment Setup (Backend)

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_gemini_api_key_here
```

## 2. Running the Application

You will need two terminals to run the app concurrently.

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend strictly at `http://localhost:5000`.

## 3. Features Overview
- **Role-based Auth**: Register as a `customer` or `agent`.
- **Customer Portal**: Create tickets. The Gemini AI will *automatically categorize and prioritize* them based on your description.
- **Agent Dashboard**: View all tickets across the system. Agents can update statuses.
- **AI Assist**: Inside a ticket view, Agents have a "Generate AI Reply" button which uses the ticket context to draft a professional response.
