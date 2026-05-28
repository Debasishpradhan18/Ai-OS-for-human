const express = require('express');
const dotenv = require('dotenv');

// Load env vars before anything else
dotenv.config();

const http = require('http');
const { initSocketServer } = require('./sockets/socketServer');

const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const aiRoutes = require('./routes/aiRoutes');
const memoryRoutes = require('./routes/memoryRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const automationRoutes = require('./routes/automationRoutes');
const vaultRoutes = require('./routes/vaultRoutes');
const userRoutes = require('./routes/userRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const { startScheduler } = require('./services/automation/scheduler');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/memory', memoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/vault', vaultRoutes);
app.use('/api/user', userRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.send('AI OS API is running...');
});

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Initialize the background task scheduler
startScheduler();

// Wrap Express in HTTP server for Socket.IO
const server = http.createServer(app);
initSocketServer(server);

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
