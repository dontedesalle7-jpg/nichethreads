import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Import DB and routes
import db from './db/index.js';
import designsRouter from './routes/designs.js';
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import settingsRouter from './routes/settings.js';
import printifyRouter from './routes/printify.js';
import publishRouter from './routes/publish.js';
import webhookRouter from './services/webhook.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static public folder (uploads, designs, etc.)
app.use(express.static(path.join(__dirname, '../public')));

// Serve frontend static build from '../frontend/out' in production
const frontendOutPath = path.join(__dirname, '../../frontend/out');
app.use(express.static(frontendOutPath));

// Mount standard routes
app.use('/api/designs', designsRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/printify', printifyRouter);
app.use('/api/publish', publishRouter);

// Webhook route handler (supports both root and relative routing)
app.use('/', webhookRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0'
  });
});

// Root index / API fallback route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the NicheThreads Hyper-Niche apparel POD API Backend!',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      designs: '/api/designs',
      products: '/api/products',
      orders: '/api/orders',
      settings: '/api/settings',
      webhook: '/api/webhook/order-fulfilled'
    }
  });
});

// Single Page Application (SPA) Router Fallback for Frontend Static Files
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(frontendOutPath, 'index.html'), (err) => {
    if (err) {
      // If index.html is missing or frontend is not yet built, respond with API fallback or 404
      res.status(404).json({ error: 'Not found', message: 'Requested path does not exist on this server.' });
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Express Server Error]', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Bind server on all interfaces (0.0.0.0) so it's accessible!
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[NicheThreads Backend] Server is running on port ${PORT}`);
  console.log(`[NicheThreads Backend] Bound publicly on http://0.0.0.0:${PORT}`);
});

export default app;
