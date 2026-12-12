import { Restaurant } from '../models/restaurants.models.js';
import { User } from '../models/user.models.js';
import { Food } from '../models/food.models.js';
import { Table } from '../models/tables.models.js';
import { Reservation } from '../models/reservations.models.js';
import { Order } from '../models/order.models.js';

export async function seedDefaults() {
  let restaurant = await Restaurant.findOne({ email: 'admin@restaurant.com' });

  if (!restaurant) {
    const existingAny = await Restaurant.findOne();
    if (existingAny) {
      restaurant = existingAny;
    } else {
      restaurant = await Restaurant.create({
        name: 'Saffron & Olive',
        email: 'admin@restaurant.com',
        password: 'adminpassword123',
        address: '14 Park Street, Heritage Courtyard, Kolkata, West Bengal 700016',
        phone: '+91 98300 41289',
        opening_Time: '12:00 PM',
        closing_Time: '11:30 PM',
        description:
          'A contemporary Indian botanical bistro celebrating heirloom spices, charcoal-hearth tandoor craft, coastal curries, and unhurried hospitality.',
        image: '/images/hero-bistro.jpg',
        fileId: 'seed-hero',
      });
      console.log('[seed] Created default restaurant admin (admin@restaurant.com / adminpassword123)');
    }
  }

  let demoUser = await User.findOne({ email: 'guest@saffronandolive.in' });
  if (!demoUser) {
    const anyUser = await User.findOne();
    if (!anyUser) {
      demoUser = await User.create({
        name: 'Ananya Chatterjee',
        email: 'guest@saffronandolive.in',
        password: 'guestpassword123',
      });
      console.log('[seed] Created demo customer (guest@saffronandolive.in / guestpassword123)');
    } else {
      demoUser = anyUser;
    }
  }

  const foodCount = await Food.countDocuments();
  let seededFoods = [];
  if (foodCount === 0) {
    seededFoods = await Food.insertMany([
      // Starters
      {
        name: 'Smoked Tandoori Paneer Tikka',
        description: 'Charcoal-roasted cottage cheese marinated in Kashmiri chilli, hung curd, and bell peppers.',
        category: 'starters',
        dietaryTags: ['V', 'GF'],
        price: 395,
        image: '/images/dish-burrata.jpg',
        fileId: 'seed-food-1',
        restaurant: restaurant._id,
      },
      {
        name: 'Kolkata Beetroot & Peanut Chop',
        description: 'Crisp spiced heirloom beetroot medallions served with Bengal kasundi mustard aioli.',
        category: 'starters',
        dietaryTags: ['VG'],
        price: 325,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-2',
        restaurant: restaurant._id,
      },
      {
        name: 'Awadhi Galouti Kebab',
        description: 'Melt-in-mouth clove-smoked minced lamb patties served over crisp saffron mini-parathas.',
        category: 'starters',
        dietaryTags: [],
        price: 495,
        image: '/images/dish-burrata.jpg',
        fileId: 'seed-food-3',
        restaurant: restaurant._id,
      },
      {
        name: 'Charred Corn & Coconut Shorba',
        description: 'Velvety roasted sweet corn and Malabar coconut broth finished with tempered curry leaf oil.',
        category: 'starters',
        dietaryTags: ['VG', 'GF'],
        price: 295,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-4',
        restaurant: restaurant._id,
      },
      // Mains
      {
        name: 'Malabar Moilee Wild Sea Bass',
        description: 'Pan-seared coastal sea bass in turmeric, ginger, and fresh coconut milk with mustard seeds.',
        category: 'main',
        dietaryTags: ['GF'],
        price: 795,
        image: '/images/dish-sea-bass.jpg',
        fileId: 'seed-food-5',
        restaurant: restaurant._id,
      },
      {
        name: 'Old Delhi Butter Chicken',
        description: 'Char-grilled chicken tikka simmered in heirloom tomato makhani gravy, kasuri methi, and white butter.',
        category: 'main',
        dietaryTags: ['GF'],
        price: 595,
        image: '/images/dish-gnocchi.jpg',
        fileId: 'seed-food-6',
        restaurant: restaurant._id,
      },
      {
        name: 'Dal Bukhara — 24-Hour Black Lentils',
        description: 'Slow-simmered whole urad lentils finished overnight over charcoal with ginger juliennes and cream.',
        category: 'main',
        dietaryTags: ['V', 'GF'],
        price: 465,
        image: '/images/dish-gnocchi.jpg',
        fileId: 'seed-food-7',
        restaurant: restaurant._id,
      },
      {
        name: 'Kashmiri Gucchi & Saffron Pulao',
        description: 'Aged Dehraduni basmati steamed with wild morel mushrooms, caramelized shallots, and saffron strands.',
        category: 'main',
        dietaryTags: ['V', 'GF'],
        price: 645,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-8',
        restaurant: restaurant._id,
      },
      {
        name: 'Smoked Baingan Bharta & Millet Bowl',
        description: 'Tandoor-charred heirloom aubergine mashed with roasted garlic, green peas, and crispy curry leaves.',
        category: 'main',
        dietaryTags: ['VG', 'GF'],
        price: 445,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-9',
        restaurant: restaurant._id,
      },
      // Sides
      {
        name: 'Burnt Garlic & Coriander Naan',
        description: 'Hand-stretched tandoor leavened flatbread brushed with roasted garlic and cultured A2 ghee.',
        category: 'sides',
        dietaryTags: ['V'],
        price: 145,
        image: '/images/dish-burrata.jpg',
        fileId: 'seed-food-10',
        restaurant: restaurant._id,
      },
      {
        name: 'Truffle & Ajwain Laccha Paratha',
        description: 'Flaky multi-layered whole-wheat flatbread kissed with carom seeds and flaky sea salt.',
        category: 'sides',
        dietaryTags: ['V'],
        price: 165,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-11',
        restaurant: restaurant._id,
      },
      {
        name: 'Pomegranate & Mint Boondi Raita',
        description: 'Whipped artisanal yogurt folded with roasted cumin, crisp gram pearls, and ruby pomegranate.',
        category: 'sides',
        dietaryTags: ['V', 'GF'],
        price: 155,
        image: '/images/auth-plate.jpg',
        fileId: 'seed-food-12',
        restaurant: restaurant._id,
      },
      // Desserts
      {
        name: 'Saffron & Pistachio Rasmalai',
        description: 'Chilled saffron-cardamom milk dumplings garnished with Iranian pistachios and dried rose petals.',
        category: 'desserts',
        dietaryTags: ['V', 'GF'],
        price: 295,
        image: '/images/dish-tart.jpg',
        fileId: 'seed-food-13',
        restaurant: restaurant._id,
      },
      {
        name: 'Warm Moong Dal & Jaggery Halwa',
        description: 'Slow-roasted split yellow lentil pudding cooked in organic palm jaggery and toasted cashews.',
        category: 'desserts',
        dietaryTags: ['V', 'GF'],
        price: 315,
        image: '/images/dish-tart.jpg',
        fileId: 'seed-food-14',
        restaurant: restaurant._id,
      },
      {
        name: 'Dark Chocolate & Filter Kaapi Tart',
        description: 'Chikmagalur estate espresso dark ganache in an almond-millet crust with flaky sea salt.',
        category: 'desserts',
        dietaryTags: ['VG', 'GF'],
        price: 345,
        image: '/images/dish-tart.jpg',
        fileId: 'seed-food-15',
        restaurant: restaurant._id,
      },
      // Beverages
      {
        name: 'Aam Panna & Mint Fizz',
        description: 'Charred raw mango nectar, roasted cumin, muddled pudina, and sparkling mineral water.',
        category: 'beverages',
        dietaryTags: ['VG', 'GF'],
        price: 225,
        image: '/images/dish-spritz.jpg',
        fileId: 'seed-food-16',
        restaurant: restaurant._id,
      },
      {
        name: 'Rose, Kokum & Basil Cooler',
        description: 'Sun-dried Konkan kokum infusion, damask rose water, and sweet garden basil over ice.',
        category: 'beverages',
        dietaryTags: ['VG', 'GF'],
        price: 245,
        image: '/images/dish-spritz.jpg',
        fileId: 'seed-food-17',
        restaurant: restaurant._id,
      },
    ]);
    console.log(`[seed] Seeded ${seededFoods.length} Indian seasonal dishes`);
  } else {
    seededFoods = await Food.find().limit(6);
  }

  const tableCount = await Table.countDocuments();
  let seededTables = [];
  if (tableCount === 0) {
    seededTables = await Table.insertMany([
      {
        tableNumber: 1,
        capacity: 2,
        floor: 1,
        status: 'available',
        image: '/images/hero-bistro.jpg',
        fileId: 'seed-table-1',
        restaurant: restaurant._id,
      },
      {
        tableNumber: 2,
        capacity: 4,
        floor: 1,
        status: 'available',
        image: '/images/table-banquette.jpg',
        fileId: 'seed-table-2',
        restaurant: restaurant._id,
      },
      {
        tableNumber: 3,
        capacity: 6,
        floor: 1,
        status: 'reserved',
        image: '/images/table-banquette.jpg',
        fileId: 'seed-table-3',
        restaurant: restaurant._id,
      },
      {
        tableNumber: 4,
        capacity: 2,
        floor: 2,
        status: 'available',
        image: '/images/hero-bistro.jpg',
        fileId: 'seed-table-4',
        restaurant: restaurant._id,
      },
      {
        tableNumber: 5,
        capacity: 4,
        floor: 2,
        status: 'available',
        image: '/images/table-banquette.jpg',
        fileId: 'seed-table-5',
        restaurant: restaurant._id,
      },
      {
        tableNumber: 6,
        capacity: 8,
        floor: 2,
        status: 'available',
        image: '/images/hero-bistro.jpg',
        fileId: 'seed-table-6',
        restaurant: restaurant._id,
      },
    ]);
    console.log(`[seed] Seeded ${seededTables.length} dining tables`);
  }

  const reservationCount = await Reservation.countDocuments();
  if (reservationCount === 0 && demoUser && seededTables.length >= 3) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await Reservation.create({
      user: demoUser._id,
      table: seededTables[2]._id,
      restaurant: restaurant._id,
      date: tomorrow,
      time: '08:30 PM',
      status: 'confirmed',
    });
    console.log('[seed] Seeded sample reservation for demo customer');
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && seededFoods.length >= 5) {
    await Order.create([
      {
        orderId: 'SO-2026-1041',
        restaurant: restaurant._id,
        customerName: 'Ananya Chatterjee',
        phone: '+91 98312 74501',
        address: '28B Ballygunge Circular Road, Flat 4A, Kolkata 700019',
        specialInstructions: 'Please pack extra mint chutney and keep naan wrapped warm.',
        items: [
          {
            food: seededFoods[0]._id,
            name: seededFoods[0].name,
            price: seededFoods[0].price,
            quantity: 1,
            image: seededFoods[0].image,
          },
          {
            food: seededFoods[5]?._id || seededFoods[1]._id,
            name: seededFoods[5]?.name || seededFoods[1].name,
            price: seededFoods[5]?.price || seededFoods[1].price,
            quantity: 2,
            image: seededFoods[5]?.image || seededFoods[1].image,
          },
        ],
        totalAmount:
          seededFoods[0].price + 2 * (seededFoods[5]?.price || seededFoods[1].price),
        status: 'preparing',
      },
      {
        orderId: 'SO-2026-1042',
        restaurant: restaurant._id,
        customerName: 'Rohan Kulkarni',
        phone: '+91 98204 51930',
        address: '19 Hindustan Park, Ground Floor, Kolkata 700029',
        specialInstructions: 'Medium spice level, ring the courtyard bell.',
        items: [
          {
            food: seededFoods[4]?._id || seededFoods[0]._id,
            name: seededFoods[4]?.name || seededFoods[0].name,
            price: seededFoods[4]?.price || seededFoods[0].price,
            quantity: 1,
            image: seededFoods[4]?.image || seededFoods[0].image,
          },
        ],
        totalAmount: seededFoods[4]?.price || seededFoods[0].price,
        status: 'placed',
      },
    ]);
    console.log('[seed] Seeded sample Indian food orders');
  }
}
