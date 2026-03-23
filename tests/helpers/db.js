const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedTestDb() {
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();

  const products = await Promise.all([
    prisma.product.create({ data: { name: 'Test Rose', description: 'Beautiful rose', price: 1000, image: '' } }),
    prisma.product.create({ data: { name: 'Test Lily', description: 'Fresh lily', price: 1500, image: '' } }),
    prisma.product.create({ data: { name: 'Test Tulip', description: 'Spring tulip', price: 800, image: '' } }),
    prisma.product.create({ data: { name: 'Test Orchid', description: 'Elegant orchid', price: 3000, image: '' } }),
    prisma.product.create({ data: { name: 'Test Daisy', description: 'Wild daisy', price: 600, image: '' } }),
    prisma.product.create({ data: { name: 'Test Peony', description: 'Pink peony', price: 2000, image: '' } }),
    prisma.product.create({ data: { name: 'Test Iris', description: 'Purple iris', price: 1200, image: '' } }),
    prisma.product.create({ data: { name: 'Test Sunflower', description: 'Golden sunflower', price: 900, image: '' } }),
    prisma.product.create({ data: { name: 'Test Lavender', description: 'Fragrant lavender', price: 700, image: '' } }),
    prisma.product.create({ data: { name: 'Test Carnation', description: 'Colorful carnation', price: 500, image: '' } }),
  ]);

  await prisma.order.createMany({
    data: [
      { recipient: 'Alice', phone: '+1111111111', address: 'Addr 1', quantity: 3, totalPrice: 3000, productId: products[0].id, status: 'done' },
      { recipient: 'Bob', phone: '+2222222222', address: 'Addr 2', quantity: 2, totalPrice: 3000, productId: products[0].id, status: 'done' },
      { recipient: 'Carol', phone: '+3333333333', address: 'Addr 3', quantity: 1, totalPrice: 1500, productId: products[1].id, status: 'new' },
      { recipient: 'Dan', phone: '+4444444444', address: 'Addr 4', quantity: 4, totalPrice: 3200, productId: products[2].id, status: 'open' },
      { recipient: 'Eve', phone: '+5555555555', address: 'Addr 5', quantity: 1, totalPrice: 3000, productId: products[3].id, status: 'done' },
      { recipient: 'Frank', phone: '+6666666666', address: 'Addr 6', quantity: 2, totalPrice: 1200, productId: products[0].id, status: 'open' },
    ],
  });

  await prisma.review.createMany({
    data: [
      { name: 'Anna', review: 'Great flowers!' },
      { name: 'Ben', review: 'Amazing quality.' },
      { name: 'Chloe', review: 'Fast delivery.' },
    ],
  });

  return products;
}

async function cleanTestDb() {
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
}

module.exports = { prisma, seedTestDb, cleanTestDb };
