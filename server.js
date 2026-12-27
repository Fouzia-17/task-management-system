require('dotenv').config({ quiet: true });
const express = require('express');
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
// The UI assets are loaded from the pinned swagger-ui-dist CDN so the page works
// both locally and inside a Vercel serverless function without extra bundling.
const SWAGGER_VERSION = '5.36.0';
const swaggerPage = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Task Management API Docs</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_VERSION}/swagger-ui.css" />
  <style>body { margin: 0; background: #fafafa; }</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_VERSION}/swagger-ui-bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_VERSION}/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/api-docs.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        plugins: [SwaggerUIBundle.plugins.DownloadUrl],
        layout: 'StandaloneLayout'
      });
    };
  </script>
</body>
</html>`;
app.get('/api-docs.json', (req, res) => res.json(openapiDocument));
app.get('/api-docs', (req, res) => res.type('html').send(swaggerPage));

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
