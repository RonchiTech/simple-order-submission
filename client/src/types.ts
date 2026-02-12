export interface OrderItem {
  id: string;
  quantity: number;
}

export interface Customer {
  name: string;
  email: string;
}

export interface OrderRequest {
  items: OrderItem[];
  customer: Customer;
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

export interface ValidationErrorResponse {
  errors: Array<{
    field: string;
    message: string;
  }>;
}

export interface CatalogItem {
  name: string;
  price: number;
}

export type Catalog = Record<string, CatalogItem>;
