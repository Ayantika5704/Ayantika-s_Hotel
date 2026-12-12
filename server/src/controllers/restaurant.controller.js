import { Restaurant } from '../models/restaurants.models.js';
import { COOKIE_OPTIONS } from '../constants.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteMediaFile, uploadMediaFile } from '../utils/imageKit.js';

function sanitizeRestaurant(restaurant) {
  return {
    _id: restaurant._id,
    name: restaurant.name,
    email: restaurant.email,
    address: restaurant.address,
    phone: restaurant.phone,
    opening_Time: restaurant.opening_Time,
    closing_Time: restaurant.closing_Time,
    description: restaurant.description,
    image: restaurant.image,
    role: 'restaurant',
    createdAt: restaurant.createdAt,
  };
}

export const loginRestaurant = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email?.trim() || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const restaurant = await Restaurant.findOne({ email: email.trim().toLowerCase() });
  if (!restaurant) {
    throw new ApiError(401, 'Invalid restaurant credentials.');
  }

  const valid = await restaurant.isPasswordCorrect(password);
  if (!valid) {
    throw new ApiError(401, 'Invalid restaurant credentials.');
  }

  const accessToken = restaurant.generateAccessToken();
  const refreshToken = restaurant.generateRefreshToken();
  restaurant.refreshToken = refreshToken;
  await restaurant.save({ validateBeforeSave: false });

  return res
    .status(200)
    .cookie('restaurantAccessToken', accessToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(
        200,
        { restaurant: sanitizeRestaurant(restaurant) },
        'Restaurant admin signed in'
      )
    );
});

export const logoutRestaurant = asyncHandler(async (req, res) => {
  await Restaurant.findByIdAndUpdate(req.restaurant._id, {
    $set: { refreshToken: '' },
  });

  return res
    .status(200)
    .clearCookie('restaurantAccessToken', { ...COOKIE_OPTIONS, maxAge: 0 })
    .json(new ApiResponse(200, null, 'Restaurant admin signed out'));
});

export const getCurrentRestaurant = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { restaurant: sanitizeRestaurant(req.restaurant) },
        'Current restaurant fetched'
      )
    );
});

export const getRestaurantInfo = asyncHandler(async (_req, res) => {
  const restaurant = await Restaurant.findOne().select('-password -refreshToken');
  if (!restaurant) {
    throw new ApiError(404, 'Restaurant profile not found.');
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { restaurant: sanitizeRestaurant(restaurant) },
        'Restaurant info fetched'
      )
    );
});

export const addRestaurantDetails = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.restaurant._id);
  if (!restaurant) {
    throw new ApiError(404, 'Restaurant not found.');
  }

  const { name, address, phone, opening_Time, closing_Time, description } = req.body || {};

  if (name !== undefined && name.trim()) restaurant.name = name.trim();
  if (address !== undefined) restaurant.address = address.trim();
  if (phone !== undefined) restaurant.phone = phone.trim();
  if (opening_Time !== undefined) restaurant.opening_Time = opening_Time.trim();
  if (closing_Time !== undefined) restaurant.closing_Time = closing_Time.trim();
  if (description !== undefined) restaurant.description = description.trim();

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, 'hart-and-olive/restaurant');
    if (uploaded) {
      await deleteMediaFile(restaurant.fileId);
      restaurant.image = uploaded.url;
      restaurant.fileId = uploaded.fileId;
    }
  }

  await restaurant.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { restaurant: sanitizeRestaurant(restaurant) },
        'Restaurant settings updated'
      )
    );
});
