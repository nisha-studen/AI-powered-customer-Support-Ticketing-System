import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
    try {
        if (process.env.MONGO_URI.includes('username:password')) {
            console.warn('⚠️ WARNING: Using placeholder MongoDB URI. Database connection skipped.');
            console.warn('⚠️ Please update MONGO_URI in your .env file with your actual credentials.');
            return;
        }
        
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        console.error('⚠️ Please ensure your MongoDB credentials in .env are correct and your IP is whitelisted.');
        // Don't crash immediately, allow server to run so frontend can at least hit endpoints (even if they fail later)
    }
};

export default connectDB;
