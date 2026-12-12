import { Router } from 'express';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../controllers/user.controller.js';
import { verifyUser } from '../middlewares/oauth.middleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', verifyUser, logoutUser);
router.get('/current', verifyUser, getCurrentUser);

export default router;
