import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';

// The app is built separately from server.js so tests can import it without
// opening a port or connecting to a real database.
export const app = express();

// Hosting platforms put one proxy in front of the app. Trusting it gives the rate limiter the
// visitor's address instead of the proxy's.
if (env.nodeEnv === 'production') app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '100kb' }));
if (env.nodeEnv === 'development') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// In production one server hosts both the API and the built React app.
if (env.nodeEnv === 'production') {
  const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
  app.use(express.static(clientDist));
  app.get(/^\/(?!api\/)/, (_req, res) => res.sendFile('index.html', { root: clientDist }));
}

app.use(notFound);
app.use(errorHandler);
