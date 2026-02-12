import { OrderData, IOrderRepository } from '../types';

export class OrderRepository implements IOrderRepository {
  private orders: Map<string, OrderData> = new Map();

  save(order: OrderData): OrderData {
    this.orders.set(order.orderId, order);
    return order;
  }

  findById(id: string): OrderData | undefined {
    return this.orders.get(id);
  }

  findAll(): OrderData[] {
    return Array.from(this.orders.values());
  }
}
