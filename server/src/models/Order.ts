import { OrderData } from '../types';

export class Order {
  public readonly orderId: string;
  public readonly items: OrderData['items'];
  public readonly customer: OrderData['customer'];
  public readonly total: number;
  public readonly status: OrderData['status'];
  public readonly reason?: string;
  public readonly createdAt: Date;

  private constructor(data: OrderData) {
    this.orderId = data.orderId;
    this.items = data.items;
    this.customer = data.customer;
    this.total = data.total;
    this.status = data.status;
    this.reason = data.reason;
    this.createdAt = data.createdAt;
  }

  static create(data: OrderData): Order {
    return new Order(data);
  }

  toData(): OrderData {
    return {
      orderId: this.orderId,
      items: this.items,
      customer: this.customer,
      total: this.total,
      status: this.status,
      reason: this.reason,
      createdAt: this.createdAt,
    };
  }
}
