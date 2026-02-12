import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { validateOrderRequest } from '../src/middleware/validateOrderRequest';

function mockReqResNext(body: unknown) {
  const req = { body } as Request;
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  } as unknown as Response;
  const next = vi.fn() as NextFunction;
  return { req, res, next };
}

describe('validateOrderRequest middleware', () => {
  describe('valid requests', () => {
    it('should call next() for a valid request', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should call next() for multiple valid items', () => {
      const { req, res, next } = mockReqResNext({
        items: [
          { id: 'item_1', quantity: 1 },
          { id: 'item_5', quantity: 10 },
        ],
        customer: { name: 'Maria', email: 'maria@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('items validation', () => {
    it('should reject missing items', () => {
      const { req, res, next } = mockReqResNext({
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'items' }),
        ]),
      });
    });

    it('should reject empty items array', () => {
      const { req, res, next } = mockReqResNext({
        items: [],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should reject item with missing id', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ quantity: 1 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'items[0].id' }),
        ]),
      });
    });

    it('should reject unknown item id', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_999', quantity: 1 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({
            field: 'items[0].id',
            message: expect.stringContaining('Unknown item ID'),
          }),
        ]),
      });
    });

    it('should reject zero quantity', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 0 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'items[0].quantity' }),
        ]),
      });
    });

    it('should reject negative quantity', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: -5 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });

    it('should reject non-integer quantity', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1.5 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'items[0].quantity' }),
        ]),
      });
    });
  });

  describe('customer validation', () => {
    it('should reject missing customer object', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'customer' }),
        ]),
      });
    });

    it('should reject empty customer name', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: '', email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'customer.name' }),
        ]),
      });
    });

    it('should reject empty customer email', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Juan', email: '' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'customer.email' }),
        ]),
      });
    });

    it('should reject missing customer name', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { email: 'juan@example.com' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });

    it('should reject missing customer email', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Juan' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('multiple errors', () => {
    it('should return all errors at once', () => {
      const { req, res, next } = mockReqResNext({
        items: [{ id: 'item_999', quantity: 0 }],
        customer: { name: '', email: '' },
      });

      validateOrderRequest(req, res, next);

      expect(next).not.toHaveBeenCalled();
      const errors = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0].errors;
      expect(errors.length).toBeGreaterThanOrEqual(3);
    });
  });
});
