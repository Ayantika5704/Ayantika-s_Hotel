import { beforeEach, describe, expect, it } from 'vitest';
import { orderStore } from './order.store';
import { Food } from '../core/models';

const sampleDish: Food = {
  _id: 'dish-1',
  name: 'Smoked Tandoori Paneer Tikka',
  description: 'Charcoal-roasted cottage cheese with Kashmiri chilli.',
  category: 'starters',
  dietaryTags: ['V', 'GF'],
  price: 395,
  image: '/images/dish-burrata.jpg',
  restaurant: 'rest-1',
};

const secondDish: Food = {
  _id: 'dish-2',
  name: 'Malabar Moilee Wild Sea Bass',
  description: 'Coastal sea bass in turmeric coconut milk.',
  category: 'main',
  dietaryTags: ['GF'],
  price: 795,
  image: '/images/dish-sea-bass.jpg',
  restaurant: 'rest-1',
};

describe('orderStore', () => {
  beforeEach(() => {
    orderStore.getState().clearCart();
    orderStore.getState().clearLastOrder();
  });

  it('adds items and increments quantity for duplicate dishes', () => {
    orderStore.getState().addItem(sampleDish);
    orderStore.getState().addItem(sampleDish);
    orderStore.getState().addItem(secondDish);

    const items = orderStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0].quantity).toBe(2);
    expect(items[1].quantity).toBe(1);
  });

  it('decrements and removes items when quantity reaches zero', () => {
    orderStore.getState().addItem(sampleDish);
    orderStore.getState().addItem(sampleDish);
    orderStore.getState().decrementItem(sampleDish._id);
    expect(orderStore.getState().items[0].quantity).toBe(1);

    orderStore.getState().decrementItem(sampleDish._id);
    expect(orderStore.getState().items).toHaveLength(0);
  });

  it('clears all items from cart', () => {
    orderStore.getState().addItem(sampleDish);
    orderStore.getState().addItem(secondDish);
    orderStore.getState().clearCart();
    expect(orderStore.getState().items).toEqual([]);
  });
});
