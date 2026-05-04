import path from 'node:path';

import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';

import { resolveCorsOrigin } from './env';
import { kemErrorHandler, kemRouter } from './routes/kem-routes';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT ?? 3000);

const app = express();
app.use(express.json({ limit: '400kb' }));
app.use(
  cors({
    origin: resolveCorsOrigin(process.env.ALLOWED_ORIGINS),
  }),
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/kem', kemRouter);

app.use(kemErrorHandler);

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: 'InternalServerError' });
  },
);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

export { app };
