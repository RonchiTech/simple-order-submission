import { Request, Response, NextFunction } from 'express';
import { OrderRequest, ValidationError } from '../types';

// Hard-coded catalog item IDs — kept in sync with OrderService
const VALID_ITEM_IDS = ['item_1', 'item_2', 'item_3', 'item_4', 'item_5'];

export function validateOrderRequest(req: Request, res: Response, next: NextFunction): void {
  const errors: ValidationError[] = [];
  const body = req.body as Partial<OrderRequest>;

  if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
    errors.push({ field: 'items', message: 'At least one item must be provided' });
  } else {
    body.items.forEach((item, index) => {
      if (!item.id || typeof item.id !== 'string') {
        errors.push({
          field: `items[${index}].id`,
          message: 'Item ID is required',
        });
      } else if (!VALID_ITEM_IDS.includes(item.id)) {
        errors.push({
          field: `items[${index}].id`,
          message: `Unknown item ID: ${item.id}`,
        });
      }

      if (item.quantity === undefined || item.quantity === null || item.quantity <= 0) {
        errors.push({
          field: `items[${index}].quantity`,
          message: 'Item quantity must be greater than 0',
        });
      }

      if (item.quantity !== undefined && !Number.isInteger(item.quantity)) {
        errors.push({
          field: `items[${index}].quantity`,
          message: 'Item quantity must be a whole number',
        });
      }
    });
  }

  if (!body.customer) {
    errors.push({ field: 'customer', message: 'Customer information is required' });
  } else {
    if (!body.customer.name || typeof body.customer.name !== 'string' || body.customer.name.trim() === '') {
      errors.push({ field: 'customer.name', message: 'Customer name is required' });
    }

    if (!body.customer.email || typeof body.customer.email !== 'string' || body.customer.email.trim() === '') {
      errors.push({ field: 'customer.email', message: 'Customer email is required' });
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  next();
}
