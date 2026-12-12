import { Reservation } from '../models/reservations.models.js';
import { Table } from '../models/tables.models.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createReservation = asyncHandler(async (req, res) => {
  const { tableId, table: tableParam, date, time } = req.body || {};
  const resolvedTableId = tableId || tableParam;

  if (!resolvedTableId || !date || !time?.trim()) {
    throw new ApiError(400, 'Table, date, and time are required.');
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid reservation date.');
  }

  const table = await Table.findById(resolvedTableId);
  if (!table) {
    throw new ApiError(404, 'Dining table not found.');
  }

  if (table.status === 'reserved') {
    throw new ApiError(409, `Table #${table.tableNumber} is already reserved.`);
  }

  const reservation = await Reservation.create({
    user: req.user._id,
    table: table._id,
    restaurant: table.restaurant,
    date: parsedDate,
    time: time.trim(),
    status: 'confirmed',
  });

  table.status = 'reserved';
  await table.save();

  const populated = await Reservation.findById(reservation._id)
    .populate('table')
    .populate('restaurant', 'name address phone opening_Time closing_Time');

  return res
    .status(201)
    .json(new ApiResponse(201, { reservation: populated }, 'Table reserved successfully'));
});

export const deleteReservation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const reservation = await Reservation.findOne({
    _id: id,
    user: req.user._id,
  });

  if (!reservation) {
    throw new ApiError(404, 'Reservation not found.');
  }

  const tableId = reservation.table;
  await Reservation.deleteOne({ _id: reservation._id });

  const otherActive = await Reservation.findOne({
    table: tableId,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (!otherActive) {
    await Table.findByIdAndUpdate(tableId, { $set: { status: 'available' } });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { deletedId: id, tableId }, 'Reservation cancelled'));
});

export const getUserReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ user: req.user._id })
    .populate('table')
    .populate('restaurant', 'name address phone opening_Time closing_Time')
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { reservations }, 'Customer reservations fetched'));
});

export const getRestaurantReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ restaurant: req.restaurant._id })
    .populate('user', 'name email')
    .populate('table', 'tableNumber capacity floor status image')
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { reservations }, 'Restaurant reservations fetched'));
});
