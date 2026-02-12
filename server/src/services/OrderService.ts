import { v4 as uuidv4 } from 'uuid';
import {
  OrderRequest,
  OrderResponse,
  OrderItemRequest,
  IOrderRepository,
} from '../types';
import { Order } from '../models/Order';

// Hard-coded item catalog with prices in PHP centavos
// e.g., 75000 centavos = PHP 750.00
const ITEM_PRICES: Record<string, { name: string; price: number }> = {
  item_1: { name: 'Wireless Mouse', price: 75000 },       // PHP 750.00
  item_2: { name: 'Mechanical Keyboard', price: 250000 },  // PHP 2,500.00
  item_3: { name: 'USB-C Hub', price: 150000 },            // PHP 1,500.00
  item_4: { name: 'Monitor Stand', price: 180000 },        // PHP 1,800.00
  item_5: { name: 'Webcam HD', price: 350000 },            // PHP 3,500.00
};

// Orders above this threshold (in centavos) are REJECTED
// PHP 10,000.00 = 1,000,000 centavos
const REJECTION_THRESHOLD = 1_000_000;

export class OrderService {
  constructor(private readonly orderRepository: IOrderRepository) { }

  getItemCatalog(): Record<string, { name: string; price: number }> {
    return { ...ITEM_PRICES };
  }

  calculateTotal(items: OrderItemRequest[]): number {
    return items.reduce((sum, item) => {
      const catalogItem = ITEM_PRICES[item.id];
      if (!catalogItem) {
        throw new Error(`Unknown item ID: ${item.id}`);
      }
      return sum + catalogItem.price * item.quantity;
    }, 0);
  }

  processOrder(request: OrderRequest): OrderResponse {
    // 1. Calculate total
    const total = this.calculateTotal(request.items);

    // 2. Determine status
    const orderId = `ord_${uuidv4().split('-')[0]}`;
    const isRejected = total > REJECTION_THRESHOLD;

    // 3. Create and persist order
    const order = Order.create({
      orderId,
      items: request.items,
      customer: request.customer,
      total,
      status: isRejected ? 'REJECTED' : 'CONFIRMED',
      reason: isRejected ? 'ORDER_TOTAL_TOO_HIGH' : undefined,
      createdAt: new Date(),
    });

    this.orderRepository.save(order.toData());

    // 4. Return response
    if (isRejected) {
      return {
        orderId,
        status: 'REJECTED',
        reason: 'ORDER_TOTAL_TOO_HIGH',
      };
    }

    return {
      orderId,
      status: 'CONFIRMED',
      total,
    };
  }
}
