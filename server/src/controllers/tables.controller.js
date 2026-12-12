import { Table } from '../models/tables.models.js';
import { Reservation } from '../models/reservations.models.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteMediaFile, uploadMediaFile } from '../utils/imageKit.js';

export const getAllTables = asyncHandler(async (_req, res) => {
  const tables = await Table.find().sort({ floor: 1, tableNumber: 1 });
  return res
    .status(200)
    .json(new ApiResponse(200, { tables }, 'Dining tables fetched'));
});

export const createTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity, floor, imageUrl } = req.body || {};

  const num = Number(tableNumber);
  const cap = Number(capacity);
  const flr = Number(floor);

  if (!num || num < 1 || !cap || cap < 1 || !flr || flr < 1) {
    throw new ApiError(400, 'Valid table number, capacity, and floor are required.');
  }

  const existing = await Table.findOne({
    restaurant: req.restaurant._id,
    tableNumber: num,
  });
  if (existing) {
    throw new ApiError(409, `Table #${num} already exists.`);
  }

  let image = imageUrl?.trim() || '/images/table-banquette.jpg';
  let fileId = '';

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, 'hart-and-olive/tables');
    if (uploaded) {
      image = uploaded.url;
      fileId = uploaded.fileId;
    }
  }

  const table = await Table.create({
    tableNumber: num,
    capacity: cap,
    floor: flr,
    status: 'available',
    image,
    fileId,
    restaurant: req.restaurant._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { table }, 'Dining table created'));
});

export const deleteTable = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const table = await Table.findOneAndDelete({
    _id: id,
    restaurant: req.restaurant._id,
  });

  if (!table) {
    throw new ApiError(404, 'Dining table not found.');
  }

  await deleteMediaFile(table.fileId);
  await Reservation.updateMany(
    { table: id, status: { $ne: 'cancelled' } },
    { $set: { status: 'cancelled' } }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, { deletedId: id }, 'Dining table removed'));
});
