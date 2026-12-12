import { Router } from 'express';
import {
  createReservation,
  deleteReservation,
  getRestaurantReservations,
  getUserReservations,
} from '../controllers/reservations.controller.js';
import { verifyUser } from '../middlewares/oauth.middleware.js';
import { verifyRestaurants } from '../middlewares/restaurants.middleware.js';

const router = Router();

router.post('/create', verifyUser, createReservation);
router.delete('/delete/:id', verifyUser, deleteReservation);
router.get('/user', verifyUser, getUserReservations);
router.get('/restaurant', verifyRestaurants, getRestaurantReservations);

export default router;
