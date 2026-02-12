export interface OrderItemRequest {
  id: string;
  quantity: number;
}

export interface CustomerRequest {
  name: string;
  email: string;
}

export interface OrderRequest {
  items: OrderItemRequest[];
  customer: CustomerRequest;
}

export type OrderStatus = 'CONFIRMED' | 'REJECTED';

export interface OrderData {
  orderId: string;
  items: OrderItemRequest[];
  customer: CustomerRequest;
  total: number;
  status: OrderStatus;
  reason?: string;
  createdAt: Date;
}

export interface OrderConfirmedResponse {
  orderId: string;
  status: 'CONFIRMED';
  total: number;
}

export interface OrderRejectedResponse {
  orderId: string;
  status: 'REJECTED';
  reason: string;
}

export type OrderResponse = OrderConfirmedResponse | OrderRejectedResponse;

export interface ValidationError {
  field: string;
  message: string;
}

export interface IOrderRepository {
  save(order: OrderData): OrderData;
  findById(id: string): OrderData | undefined;
  findAll(): OrderData[];
}
