import { Router } from 'express';
import {
  addRestaurantDetails,
  getCurrentRestaurant,
  getRestaurantInfo,
  loginRestaurant,
  logoutRestaurant,
} from '../controllers/restaurant.controller.js';
import { verifyRestaurants } from '../middlewares/restaurants.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router();

router.post('/login', loginRestaurant);
router.get('/info', getRestaurantInfo);
router.post('/logout', verifyRestaurants, logoutRestaurant);
router.get('/current', verifyRestaurants, getCurrentRestaurant);
router.post('/addDetails', verifyRestaurants, upload.single('image'), addRestaurantDetails);

export default router;
