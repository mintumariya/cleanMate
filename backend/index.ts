import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import Routes
import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import bookingRoutes from './routes/bookings.js';
import agentRoutes from './routes/agents.js';
import supportRoutes from './routes/support.js';
import welcomeRoutes from './routes/welcome.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
// For local testing, we'll use a local MongoDB instance. 
// If the user doesn't have MongoDB installed locally, they can swap this URI for a MongoDB Atlas connection string.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cleanmate';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/welcome', welcomeRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
