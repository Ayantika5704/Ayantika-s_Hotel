import { Router } from 'express';
import {
  createTable,
  deleteTable,
  getAllTables,
} from '../controllers/tables.controller.js';
import { verifyRestaurants } from '../middlewares/restaurants.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router();

router.get('/all', getAllTables);
router.post('/create', verifyRestaurants, upload.single('image'), createTable);
router.delete('/delete/:id', verifyRestaurants, deleteTable);

export default router;
