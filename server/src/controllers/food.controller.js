import { Food } from '../models/food.models.js';
import { DIETARY_TAGS, FOOD_CATEGORIES } from '../constants.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteMediaFile, uploadMediaFile } from '../utils/imageKit.js';

function parseDietaryTags(raw) {
  if (!raw) return [];
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        list = Array.isArray(parsed) ? parsed : [];
      } catch {
        list = [];
      }
    } else if (trimmed.length > 0) {
      list = trimmed.split(',').map((s) => s.trim());
    }
  }
  return [...new Set(list.filter((tag) => DIETARY_TAGS.includes(tag)))];
}

export const getAllFood = asyncHandler(async (req, res) => {
  const { category, search, dietary } = req.query || {};
  const filter = {};

  if (category && FOOD_CATEGORIES.includes(category)) {
    filter.category = category;
  }
  if (dietary && DIETARY_TAGS.includes(dietary)) {
    filter.dietaryTags = dietary;
  }
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const foods = await Food.find(filter).sort({ createdAt: 1 });
  return res
    .status(200)
    .json(new ApiResponse(200, { foods }, 'Menu dishes fetched'));
});

export const createFood = asyncHandler(async (req, res) => {
  const { name, description, category, price, dietaryTags, imageUrl } = req.body || {};

  if (!name?.trim() || !description?.trim() || !category || price === undefined) {
    throw new ApiError(400, 'Name, description, category, and price are required.');
  }

  if (!FOOD_CATEGORIES.includes(category)) {
    throw new ApiError(400, `Invalid category. Must be one of: ${FOOD_CATEGORIES.join(', ')}`);
  }

  const parsedPrice = Number(price);
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw new ApiError(400, 'Price must be a valid non-negative number.');
  }

  let image = imageUrl?.trim() || '/images/dish-burrata.jpg';
  let fileId = '';

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, 'hart-and-olive/dishes');
    if (uploaded) {
      image = uploaded.url;
      fileId = uploaded.fileId;
    }
  }

  const food = await Food.create({
    name: name.trim(),
    description: description.trim(),
    category,
    dietaryTags: parseDietaryTags(dietaryTags),
    price: parsedPrice,
    image,
    fileId,
    restaurant: req.restaurant._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { food }, 'Dish added to menu'));
});

export const updateFood = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const food = await Food.findOne({ _id: id, restaurant: req.restaurant._id });
  if (!food) {
    throw new ApiError(404, 'Dish not found.');
  }

  const { name, description, category, price, dietaryTags, imageUrl } = req.body || {};

  if (name !== undefined && name.trim()) food.name = name.trim();
  if (description !== undefined && description.trim()) food.description = description.trim();
  if (category !== undefined) {
    if (!FOOD_CATEGORIES.includes(category)) {
      throw new ApiError(400, `Invalid category. Must be one of: ${FOOD_CATEGORIES.join(', ')}`);
    }
    food.category = category;
  }
  if (price !== undefined) {
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      throw new ApiError(400, 'Price must be a valid non-negative number.');
    }
    food.price = parsedPrice;
  }
  if (dietaryTags !== undefined) {
    food.dietaryTags = parseDietaryTags(dietaryTags);
  }
  if (imageUrl !== undefined && imageUrl.trim() && !req.file) {
    food.image = imageUrl.trim();
  }

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, 'hart-and-olive/dishes');
    if (uploaded) {
      await deleteMediaFile(food.fileId);
      food.image = uploaded.url;
      food.fileId = uploaded.fileId;
    }
  }

  await food.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { food }, 'Dish updated successfully'));
});

export const deleteFood = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const food = await Food.findOneAndDelete({
    _id: id,
    restaurant: req.restaurant._id,
  });

  if (!food) {
    throw new ApiError(404, 'Dish not found.');
  }

  await deleteMediaFile(food.fileId);

  return res
    .status(200)
    .json(new ApiResponse(200, { deletedId: id }, 'Dish removed from menu'));
});
