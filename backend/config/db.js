import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('username:password')) {
            console.error('⚠️ ERROR: Invalid or missing MONGO_URI in .env file.');
            process.exit(1);
        }
        
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected successfully to host: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        console.error('⚠️ Please ensure:');
        console.error('  1. Your MongoDB credentials in .env are correct.');
        console.error('  2. Your IP is whitelisted in MongoDB Atlas (Network Access -> 0.0.0.0/0).');
        console.error('  3. Your cluster URL in your .env contains the unique hash (e.g. cluster0.xxxxx.mongodb.net).');
        process.exit(1); // Properly exit process on critical DB failure
    }
};

export default connectDB;
