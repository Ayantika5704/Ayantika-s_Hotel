import { Router } from 'express';
import {
  createOrder,
  deleteOrder,
  getRestaurantOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { verifyRestaurants } from '../middlewares/restaurants.middleware.js';

const router = Router();

router.post('/create', createOrder);
router.get('/restaurant', verifyRestaurants, getRestaurantOrders);
router.patch('/:id/status', verifyRestaurants, updateOrderStatus);
router.delete('/:id', verifyRestaurants, deleteOrder);

export default router;
