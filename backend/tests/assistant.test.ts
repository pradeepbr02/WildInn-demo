import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

const app = () => createApp({ corsOrigin: 'http://localhost:3000', logRequests: false });
const orderId = '4bc32bc9-b456-42e3-88ca-8f0d4216edec';

afterEach(() => vi.unstubAllGlobals());

describe('store assistant', () => {
  it('answers FAQ shortcuts without Gemini and keeps the orders API private', async () => {
    const store = request(app());
    const shipping = await store.post('/api/v1/assistant/chat').send({ topic: 'shipping' });
    expect(shipping.body.data.message).toContain('₹999');
    const status = await store.post('/api/v1/assistant/chat').send({ topic: 'order' });
    expect(status.body.data).toEqual({ topic: 'order', action: 'order' });
    await store.get(`/api/v1/orders/${orderId}`).expect(401);
  });

  it('routes an order lookup locally, without sending the message to Gemini', async () => {
    const gemini = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({
        candidates: [{ content: { parts: [{ text: '{"topic":"order"}' }] } }],
      }),
    );
    vi.stubGlobal('fetch', gemini);
    const result = await request(
      createApp({
        corsOrigin: 'http://localhost:3000',
        logRequests: false,
        gemini: { apiKey: 'fake-key', model: 'gemini-3.1-flash-lite' },
      }),
    )
      .post('/api/v1/assistant/chat')
      .send({ question: `Has ${orderId} shipped? me@example.com` });
    expect(result.status).toBe(200);
    expect(result.body.data).toEqual({ topic: 'order', action: 'order', orderId });
    expect(gemini).not.toHaveBeenCalled();
  });

  it('answers typical typed questions without a Gemini key', async () => {
    const store = request(app());
    const prompts = [
      [
        { question: 'How much to ship?' },
        { topic: 'shipping', message: expect.stringContaining('₹999') },
      ],
      [
        { question: 'What is your conservation mission?' },
        { topic: 'about', message: expect.stringContaining('seed pack') },
      ],
      [
        { question: 'What does the Tiger Trails Tee cost?' },
        { topic: 'product', action: 'product' },
      ],
      [
        { question: 'And medium?', previousTopic: 'product', productContext: true },
        { topic: 'product', action: 'product' },
      ],
      [
        { question: 'How much did I pay?', previousTopic: 'order' },
        { topic: 'order', action: 'order' },
      ],
    ];
    for (const [question, expected] of prompts) {
      const response = await store.post('/api/v1/assistant/chat').send(question).expect(200);
      expect(response.body.data).toEqual(expected);
    }
  });

  it('redacts contact details in ambiguous prompts before optional Gemini classification', async () => {
    const gemini = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ candidates: [{ content: { parts: [{ text: '{"topic":"other"}' }] } }] }),
    );
    vi.stubGlobal('fetch', gemini);
    await request(
      createApp({
        corsOrigin: 'http://localhost:3000',
        logRequests: false,
        gemini: { apiKey: 'fake-key', model: 'gemini-3.1-flash-lite' },
      }),
    )
      .post('/api/v1/assistant/chat')
      .send({ question: 'Can you follow up with me@example.com or +91 9876543210?' })
      .expect(200);
    expect(gemini).toHaveBeenCalledOnce();
    const body = String(gemini.mock.calls[0]?.[1].body);
    expect(body).not.toContain('me@example.com');
    expect(body).not.toContain('9876543210');
  });

  it('rejects oversized messages and gives guidance for unrelated questions', async () => {
    const store = request(app());
    await store
      .post('/api/v1/assistant/chat')
      .send({ question: 'x'.repeat(501) })
      .expect(400);
    const response = await store
      .post('/api/v1/assistant/chat')
      .send({ question: 'What is the weather?' })
      .expect(200);
    expect(response.body.data.topic).toBe('other');
  });
});
