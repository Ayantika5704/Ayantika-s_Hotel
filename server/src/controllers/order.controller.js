import { Order } from '../models/order.models.js';
import { Food } from '../models/food.models.js';
import { Restaurant } from '../models/restaurants.models.js';
import { ORDER_STATUSES } from '../constants.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function generateOrderCode() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `SO-${year}-${suffix}`;
}

function formatIndianPhone(raw) {
  const cleaned = String(raw || '').trim();
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return cleaned;
}

export const createOrder = asyncHandler(async (req, res) => {
  const { customerName, phone, address, specialInstructions, items } = req.body || {};

  if (!customerName?.trim() || !phone?.trim() || !address?.trim()) {
    throw new ApiError(400, 'Customer name, phone number, and delivery address are required.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your order must include at least one dish.');
  }

  const restaurant = await Restaurant.findOne();
  if (!restaurant) {
    throw new ApiError(404, 'Restaurant profile not found.');
  }

  const foodIds = items.map((i) => i.food || i._id).filter(Boolean);
  const dbFoods = await Food.find({ _id: { $in: foodIds } });
  const foodMap = new Map(dbFoods.map((f) => [f._id.toString(), f]));

  const normalizedItems = items.map((item) => {
    const id = (item.food || item._id || '').toString();
    const matched = foodMap.get(id);
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));

    if (matched) {
      return {
        food: matched._id,
        name: matched.name,
        price: matched.price,
        quantity,
        image: matched.image,
      };
    }

    if (!item.name || item.price === undefined) {
      throw new ApiError(400, 'Each order item must reference a valid dish.');
    }

    return {
      name: String(item.name).trim(),
      price: Math.max(0, Number(item.price)),
      quantity,
      image: item.image || '',
    };
  });

  const totalAmount = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let orderId = generateOrderCode();
  while (await Order.exists({ orderId })) {
    orderId = generateOrderCode();
  }

  const order = await Order.create({
    orderId,
    restaurant: restaurant._id,
    customerName: customerName.trim(),
    phone: formatIndianPhone(phone),
    address: address.trim(),
    specialInstructions: specialInstructions?.trim() || '',
    items: normalizedItems,
    totalAmount,
    status: 'placed',
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { order }, 'Order placed successfully'));
});

export const getRestaurantOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ restaurant: req.restaurant._id }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { orders }, 'Restaurant orders fetched'));
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`);
  }

  const order = await Order.findOneAndUpdate(
    { _id: id, restaurant: req.restaurant._id },
    { $set: { status } },
    { new: true }
  );

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { order }, 'Order status updated'));
});

export const deleteOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findOneAndDelete({
    _id: id,
    restaurant: req.restaurant._id,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { deletedId: id }, 'Order deleted'));
});
