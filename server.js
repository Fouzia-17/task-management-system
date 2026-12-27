require('dotenv').config({ quiet: true });
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const connectDB = require('./config/db');
const openapiDocument = require('./docs/openapi.json');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
const { routeNotFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Management API is running',
    version: '2.0.0',
    documentation: '/api-docs',
  });
});

// Interactive Swagger documentation (does not need a database connection).
app.get('/api-docs.json', (req, res) => res.json(openapiDocument));
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    customSiteTitle: 'Task Management API Docs',
    swaggerOptions: { persistAuthorization: true },
  })
);

// Make sure MongoDB is connected before any API route runs. The connection is
// cached, so on serverless platforms (Vercel) later requests reuse it.
const ensureDatabase = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
};

app.use('/api/auth', ensureDatabase, authRoutes);
app.use('/api/tasks', ensureDatabase, taskRoutes);

app.use(routeNotFound);
app.use(errorHandler);

// Locally (npm start / npm run dev) connect first and start the HTTP server.
// On Vercel the exported app is invoked as a serverless function instead.
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
      process.exit(1);
    });
}

module.exports = app;
