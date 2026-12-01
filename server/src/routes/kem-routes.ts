import express from 'express';
import { z } from 'zod';
import { runKemBenchmark } from '../kem-benchmark';
import { kemModeSchema } from '../kem-modes';
import {
  kemCourseworkComputation,
  kemDecapsulate,
  kemEncapsulate,
  kemKeygen,
  KemInputError,
} from '../kem-service';

const bodyKeygen = z.object({ mode: kemModeSchema });
const bodyEnc = z.object({
  mode: kemModeSchema,
  publicKey: z.string().min(1),
});
const bodyDec = z.object({
  mode: kemModeSchema,
  ciphertext: z.string().min(1),
  secretKey: z.string().min(1),
});

export const kemRouter = express.Router();

kemRouter.post('/keygen', (req, res, next) => {
  try {
    const { mode } = bodyKeygen.parse(req.body);
    res.json(kemKeygen(mode));
  } catch (e) {
    next(e);
  }
});

kemRouter.post('/encapsulate', (req, res, next) => {
  try {
    const { mode, publicKey } = bodyEnc.parse(req.body);
    res.json(kemEncapsulate(mode, publicKey));
  } catch (e) {
    next(e);
  }
});

kemRouter.post('/decapsulate', (req, res, next) => {
  try {
    const { mode, ciphertext, secretKey } = bodyDec.parse(req.body);
    res.json(kemDecapsulate(mode, ciphertext, secretKey));
  } catch (e) {
    next(e);
  }
});

kemRouter.post('/benchmark', (_req, res, next) => {
  try {
    res.json(runKemBenchmark());
  } catch (e) {
    next(e);
  }
});

kemRouter.post('/coursework', (req, res, next) => {
  try {
    const { mode } = bodyKeygen.parse(req.body);
    res.json(kemCourseworkComputation(mode));
  } catch (e) {
    next(e);
  }
});

export function kemErrorHandler(
  err: unknown,
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: 'ValidationError', details: err.flatten() });
    return;
  }
  if (err instanceof KemInputError) {
    res.status(400).json({ error: err.name, message: err.message });
    return;
  }
  next(err);
}
