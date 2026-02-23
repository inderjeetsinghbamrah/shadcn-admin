import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import eventsRouter from '../routes/events.js';
import instituteDetailsRouter from '../routes/instituteDetailsRouter.js';
import * as path from 'node:path';
import clerkWebhook from '../api/webhooks/clerk.js';
import meRouter from '../routes/me.js';
import securityRouter from '../routes/security.js';
import adminRouter from '../routes/admin.js';
import logoutRouter from '../routes/logout.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// Clerk webhook needs raw body for verification. 
app.post("/api/webhooks/clerk", clerkWebhook);


app.use("/api/me", meRouter);
app.use("/api/security", securityRouter);
app.use("/api/admin", adminRouter);
app.use("/api/logout", logoutRouter);


app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});


app.use('/api/events', eventsRouter);

app.use('/api/instituteDetails', instituteDetailsRouter);

app.use(
  '/api/uploads',
  express.static(path.join(process.cwd(), 'uploads'))
);


app.use((err, req, res, next) => {
  console.error('ERROR STACK:', err.stack || err);
  console.error('ERROR MESSAGE:', err.message);
  console.error('ERROR NAME:', err.name);

  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    type: err.name || 'UnknownError'
  });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});