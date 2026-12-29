import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './src/config/env.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorMiddleware.js';
import authRoutes from './src/routes/authRoutes.js';
import forensicExpertRoutes from './src/routes/forensicExpertRoutes.js';
import healthRoutes from './src/routes/healthRoutes.js';
import investigationOfficerRoutes from './src/routes/investigationOfficerRoutes.js';
import itOfficerRoutes from './src/routes/itOfficerRoutes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.frontendOrigin.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/it-officer', itOfficerRoutes);
app.use('/api/investigation-officer', investigationOfficerRoutes);
app.use('/api/forensic-expert', forensicExpertRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`ForenIX backend listening on http://localhost:${env.port}`);
});
