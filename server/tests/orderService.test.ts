import { describe, it, expect, beforeEach } from 'vitest';
import { OrderService } from '../src/services/OrderService';
import { OrderRepository } from '../src/repositories/OrderRepository';
import { OrderRequest } from '../src/types';

describe('OrderService', () => {
  let service: OrderService;
  let repository: OrderRepository;

  beforeEach(() => {
    repository = new OrderRepository();
    service = new OrderService(repository);
  });

  describe('calculateTotal', () => {
    it('should calculate total for a single item', () => {
      // item_1 = 75000 centavos (PHP 750.00) × 2 = 150000 centavos
      const total = service.calculateTotal([{ id: 'item_1', quantity: 2 }]);
      expect(total).toBe(150000);
    });

    it('should calculate total for multiple items', () => {
      // item_1 × 1 = 75000 + item_2 × 1 = 250000 = 325000 centavos (PHP 3,250.00)
      const total = service.calculateTotal([
        { id: 'item_1', quantity: 1 },
        { id: 'item_2', quantity: 1 },
      ]);
      expect(total).toBe(325000);
    });

    it('should throw for unknown item ID', () => {
      expect(() => service.calculateTotal([{ id: 'unknown', quantity: 1 }])).toThrow('Unknown item ID');
    });
  });

  describe('processOrder', () => {
    it('should CONFIRM an order under the threshold', () => {
      const request: OrderRequest = {
        items: [{ id: 'item_1', quantity: 1 }], // PHP 750.00
        customer: { name: 'Juan Dela Cruz', email: 'juan@example.com' },
      };
      const result = service.processOrder(request);

      expect(result.status).toBe('CONFIRMED');
      expect(result.orderId).toMatch(/^ord_/);
      expect((result as any).total).toBe(75000);
    });

    it('should REJECT an order above the threshold', () => {
      const request: OrderRequest = {
        items: [{ id: 'item_5', quantity: 5 }], // PHP 3,500 × 5 = PHP 17,500
        customer: { name: 'Juan Dela Cruz', email: 'juan@example.com' },
      };
      const result = service.processOrder(request);

      expect(result.status).toBe('REJECTED');
      expect((result as any).reason).toBe('ORDER_TOTAL_TOO_HIGH');
    });

    it('should CONFIRM an order exactly at the threshold', () => {
      // item_2 × 4 = 250000 × 4 = 1,000,000 centavos = PHP 10,000 (exactly at threshold)
      const request: OrderRequest = {
        items: [{ id: 'item_2', quantity: 4 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      };
      const result = service.processOrder(request);

      expect(result.status).toBe('CONFIRMED');
    });

    it('should persist the order in the repository', () => {
      const request: OrderRequest = {
        items: [{ id: 'item_1', quantity: 1 }],
        customer: { name: 'Juan', email: 'juan@example.com' },
      };
      service.processOrder(request);

      const allOrders = repository.findAll();
      expect(allOrders).toHaveLength(1);
      expect(allOrders[0].customer.name).toBe('Juan');
    });
  });


  describe('getItemCatalog', () => {
    it('should return the item catalog', () => {
      const catalog = service.getItemCatalog();
      expect(catalog).toHaveProperty('item_1');
      expect(catalog.item_1.name).toBe('Wireless Mouse');
      expect(catalog.item_1.price).toBe(75000);
    });
  });
});
