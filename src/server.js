const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// --- REPLACE EVERYTHING BELOW THE ERROR HANDLING MIDDLEWARE WITH THIS ---

const PORT = process.env.PORT || 5000;

// We import from './models' because that's where index.js sets up the relationships
const { sequelize } = require('./models');

async function startServer() {
  try {
    // 1. Test the connection
    await sequelize.authenticate();
    console.log('✅ Connection to PostgreSQL has been established successfully.');

    // 2. Sync the models (Creates the tables in vtop_db)
    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synced.');

    // 3. Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;