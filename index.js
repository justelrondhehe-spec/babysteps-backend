// index.js

require('dotenv').config();

// --- SERVER STARTUP LOGS ---
console.log('--- SERVER STARTING ---');
console.log('My MONGO_URI is:', process.env.MONGO_URI ? 'FOUND' : 'MISSING');
console.log('My JWT_SECRET is:', process.env.JWT_SECRET ? 'FOUND' : 'MISSING');
console.log('-----------------------');
// ------------------------

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import ALL your routes
const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');
const userRoutes = require('./routes/users'); // <-- IMPORT USER ROUTES

const app = express();
const port = 4000;

// --- Connect to MongoDB ---
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  console.error('FATAL ERROR: MONGO_URI is not defined in .env file');
  process.exit(1); // Stop the app
}
mongoose.connect(mongoURI)
  .then(() => console.log('✅ Successfully connected to MongoDB Atlas!'))
  .catch(err => console.error('❌ Database connection error:', err));
// --------------------------

// --- Middlewares ---
app.use(express.json());
app.use(cors());
// -------------------

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/users', userRoutes); // <-- USE USER ROUTES
// ------------------

// Start the server
app.listen(port, () => {
  console.log(`✅ Server is running on http://localhost:${port}`);
});