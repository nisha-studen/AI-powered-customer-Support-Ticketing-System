import connectDB from './config/db.js';

console.log("Checking MongoDB connection...");
connectDB().then(() => {
    console.log("TEST_SUCCESS");
    process.exit(0);
}).catch((err) => {
    console.error("TEST_FAILED", err);
    process.exit(1);
});
