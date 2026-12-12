import { Router } from 'express';
import {
  createFood,
  deleteFood,
  getAllFood,
  updateFood,
} from '../controllers/food.controller.js';
import { verifyRestaurants } from '../middlewares/restaurants.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router();

router.get('/all', getAllFood);
router.post('/create', verifyRestaurants, upload.single('image'), createFood);
router.patch('/update/:id', verifyRestaurants, upload.single('image'), updateFood);
router.delete('/delete/:id', verifyRestaurants, deleteFood);

export default router;
