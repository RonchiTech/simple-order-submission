import express from 'express';
import cors from 'cors';
import { OrderRepository } from './repositories/OrderRepository';
import { OrderService } from './services/OrderService';
import { OrderController } from './controllers/OrderController';

const PORT = process.env.PORT || 3001;

const orderRepository = new OrderRepository();
const orderService = new OrderService(orderRepository);
const orderController = new OrderController(orderService);

const app = express();

app.use(cors());
app.use(express.json());

app.use('/', orderController.router);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export { app };
