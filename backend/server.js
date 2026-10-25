
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const carRoutes = require('./routes/carRoutes');

const app = express();

// ================================
// MIDDLEWARE
// ================================

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use("/api/cars", require("./routes/carRoutes"));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));    

// ================================
// HOME ROUTE
// ================================

app.get('/', (req, res) => {
    res.status(200).send('DriveMart API is running!');
});

// ================================
// HEALTH CHECK ROUTES
// ================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'DriveMart backend is working',
        database:
            mongoose.connection.readyState === 1
                ? 'Connected'
                : 'Disconnected'
    });
});

app.get('/api/test-health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'DriveMart test health route is working',
        database:
            mongoose.connection.readyState === 1
                ? 'Connected'
                : 'Disconnected'
    });
});

// ================================
// API ROUTES
// ================================

app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/cars', carRoutes);

// ================================
// 404 HANDLER
// ================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// ================================
// SERVER CONFIGURATION
// ================================

const PORT = process.env.PORT || 5000;

// ================================
// CONNECT DATABASE AND START SERVER
// ================================

async function startServer() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error(
                'MONGO_URI is missing from the backend .env file'
            );
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log(
            'MongoDB Atlas Database Connected Successfully!'
        );

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Home: http://localhost:${PORT}/`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log(
                `Test Health: http://localhost:${PORT}/api/test-health`
            );
        });
    } catch (error) {
        console.error('Server startup error:', error.message);
        process.exit(1);
    }
}

startServer();
