import { Router, Request, Response } from 'express';
import { OrderService } from '../services/OrderService';
import { validateOrderRequest } from '../middleware/validateOrderRequest';
import { OrderRequest } from '../types';

export class OrderController {
  public readonly router: Router;

  constructor(private readonly orderService: OrderService) {
    this.router = Router();
    this.registerRoutes();
  }

  private registerRoutes(): void {
    // Validation middleware runs before the handler
    this.router.post('/orders', validateOrderRequest, this.handleCreateOrder.bind(this));
    this.router.get('/orders/catalog', this.handleGetCatalog.bind(this));
  }

  private handleCreateOrder(req: Request, res: Response): void {
    try {
      const orderRequest: OrderRequest = req.body;
      const result = this.orderService.processOrder(orderRequest);

      if (result.status === 'REJECTED') {
        res.status(200).json(result);
        return;
      }

      res.status(200).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: message });
    }
  }

  private handleGetCatalog(_req: Request, res: Response): void {
    const catalog = this.orderService.getItemCatalog();
    res.status(200).json(catalog);
  }
}
