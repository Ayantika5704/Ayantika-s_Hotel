import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './configs/env.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import userRouter from './routes/user.route.js';
import restaurantRouter from './routes/restaurants.route.js';
import foodRouter from './routes/food.route.js';
import tableRouter from './routes/table.route.js';
import reservationRouter from './routes/reservations.route.js';
import orderRouter from './routes/order.route.js';

const app = express();

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'saffron-and-olive-api' });
});

app.use('/api/user', userRouter);
app.use('/api/restaurant', restaurantRouter);
app.use('/api/food', foodRouter);
app.use('/api/table', tableRouter);
app.use('/api/reservation', reservationRouter);
app.use('/api/order', orderRouter);

app.use(errorMiddleware);

export { app };
