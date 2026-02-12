const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/database');
const { sequelize } = require('./models'); // Will create models/index.js next
const { initScheduledJobs } = require('./scheduler');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
const authRoutes = require('./routes/authRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const livestockRoutes = require('./routes/livestockRoutes');
const diseaseRoutes = require('./routes/diseaseRoutes');
const vaccinationRoutes = require('./routes/vaccinationRoutes');
const aiRoutes = require('./routes/aiRoutes');
const adminRoutes = require('./routes/adminRoutes'); // Admin routes
const weatherRoutes = require('./routes/weatherRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/livestock', livestockRoutes);
app.use('/api/disease', diseaseRoutes);
app.use('/api/vaccination', vaccinationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes); // Mount admin routes
app.use('/api/weather', weatherRoutes);
app.use("/api/test", require("./routes/testRoutes"));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Livestock Health Management API' });
});

// Health check endpoint for quick connectivity tests
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const startServer = async () => {
    try {
        await testConnection();
        // Sync models (force: false ensures we don't drop tables on restart unless specified)
        // In production, use migrations instead of sync
        // Using alter: false to avoid constraint conflicts with existing tables
        await sequelize.sync({ alter: false });
        console.log('Database synced successfully.');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Access from network: http://192.168.2.31:${PORT}`);
            
            // Initialize scheduled notification jobs
            initScheduledJobs();
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = app;
