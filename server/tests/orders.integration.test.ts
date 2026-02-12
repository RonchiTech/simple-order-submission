import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { OrderRepository } from '../src/repositories/OrderRepository';
import { OrderService } from '../src/services/OrderService';
import { OrderController } from '../src/controllers/OrderController';

function createApp() {
  const repository = new OrderRepository();
  const service = new OrderService(repository);
  const controller = new OrderController(service);

  const app = express();
  app.use(express.json());
  app.use('/', controller.router);
  return app;
}

describe('POST /orders (Integration)', () => {
  it('should return 200 with CONFIRMED for a valid order under threshold', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Maria Santos', email: 'maria@example.com' },
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CONFIRMED');
    expect(res.body.orderId).toMatch(/^ord_/);
    expect(res.body.total).toBe(75000);
  });

  it('should return 200 with REJECTED for an order above threshold', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_2', quantity: 10 }], // PHP 2,500 × 10 = PHP 25,000
        customer: { name: 'Pedro Reyes', email: 'pedro@example.com' },
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('REJECTED');
    expect(res.body.reason).toBe('ORDER_TOTAL_TOO_HIGH');
  });

  it('should return 400 for empty items array', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [],
        customer: { name: 'Ana', email: 'ana@example.com' },
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({ field: 'items' })
    );
  });

  it('should return 400 for missing customer name', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: '', email: 'test@example.com' },
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({ field: 'customer.name' })
    );
  });

  it('should return 400 for missing customer email', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Test', email: '' },
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({ field: 'customer.email' })
    );
  });

  it('should return 400 for zero quantity', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_1', quantity: 0 }],
        customer: { name: 'Test', email: 'test@example.com' },
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({ field: 'items[0].quantity' })
    );
  });

  it('should return 400 for unknown item ID', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_unknown', quantity: 1 }],
        customer: { name: 'Test', email: 'test@example.com' },
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({
        field: 'items[0].id',
        message: expect.stringContaining('Unknown item ID'),
      })
    );
  });

  it('should return 400 for missing customer object', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/orders')
      .send({
        items: [{ id: 'item_1', quantity: 1 }],
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toContainEqual(
      expect.objectContaining({ field: 'customer' })
    );
  });

  // ── Catalog endpoint ──────────────────────
  it('should return the item catalog via GET /orders/catalog', async () => {
    const app = createApp();
    const res = await request(app).get('/orders/catalog');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('item_1');
    expect(res.body.item_1).toHaveProperty('name');
    expect(res.body.item_1).toHaveProperty('price');
  });
});
