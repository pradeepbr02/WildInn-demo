import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../../shared/errors.js';

const subscriptionBody = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
}).strict();

const NewsletterSubscription = mongoose.model('NewsletterSubscription', new mongoose.Schema({
  _id: { type: String, required: true },
  subscribedAt: { type: Date, required: true },
}, { versionKey: false }));

export const newsletterRouter = Router();

newsletterRouter.post('/newsletter/subscribe', async (req, res) => {
  const { email } = subscriptionBody.parse(req.body);
  if (mongoose.connection.readyState !== 1)
    throw new AppError(503, 'NEWSLETTER_UNAVAILABLE', 'Signups are temporarily unavailable. Please try again.');

  // The normalized address is the document key, including during concurrent signups.
  await NewsletterSubscription.updateOne(
    { _id: email },
    { $setOnInsert: { subscribedAt: new Date() } },
    { upsert: true },
  ).catch((error: unknown) => {
    if (!(error instanceof mongoose.mongo.MongoServerError) || error.code !== 11000) throw error;
  });
  res.status(204).end();
});
