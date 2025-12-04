const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middlewares/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 6000;

// --- Database Connection ---
connectDB();

// --- Middlewares ---
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Routes ---
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/courses', require('./src/routes/courseRoutes'));
app.use('/api/enroll', require('./src/routes/enrollmentRoutes'));     
app.use('/api/progress', require('./src/routes/progressRoutes'));    
app.use('/api/reports', require('./src/routes/reportRoutes'));        

// --- Default Route ---
app.get('/', (req, res) => {
    res.send('Course Management API is running...');
});

// --- Error Handler (must be last) ---
app.use(errorHandler);

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
