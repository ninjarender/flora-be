require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { faker } = require('@faker-js/faker');

const prisma = new PrismaClient();

const FLOWER_NAMES = [
  'Red Rose Bouquet', 'White Lily Arrangement', 'Sunflower Bundle',
  'Pink Peony Collection', 'Lavender Dreams', 'Tulip Medley',
  'Orchid Elegance', 'Daisy Fresh Mix', 'Carnation Cascade',
  'Iris Garden Set', 'Chrysanthemum Crown', 'Gerbera Sunrise',
  'Freesia Fantasy', 'Ranunculus Romance', 'Hydrangea Heaven',
  'Alstroemeria Bliss', 'Daffodil Delight', 'Magnolia Magic',
  'Eustoma Grace', 'Wax Flower Charm', 'Phlox Pastel Mix',
  'Snapdragon Vivid', 'Statice Coastal Blue', 'Lisianthus Luxury',
  'Protea Wild Exotic',
];

const FLOWER_DESCRIPTIONS = [
  'A stunning arrangement of fresh blooms handpicked from local gardens, perfect for any occasion.',
  'Elegant and fragrant flowers carefully selected to brighten any room and lift the spirits.',
  'A classic bouquet featuring premium-quality petals with long-lasting freshness guaranteed.',
  'An exquisite floral composition that combines beauty and fragrance in perfect harmony.',
  'Vibrant and cheerful flowers that make an ideal gift for loved ones or a lovely home decoration.',
  'Meticulously crafted arrangement of seasonal blooms to celebrate special moments.',
  'A breathtaking mix of colors and textures that adds a touch of nature to any space.',
  'Handcrafted with love using the finest flowers sourced from sustainable flower farms.',
];

const SMALL_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const POSITIVE_REVIEWS = [
  {
    name: 'Emily Johnson',
    review:
      'Absolutely stunning flowers! The bouquet arrived fresh and beautifully arranged. My wife was over the moon. Will definitely order again!',
  },
  {
    name: 'Michael Thompson',
    review:
      'Fast delivery and the flowers were even more gorgeous in person than in the photos. The packaging was perfect — not a single petal was damaged.',
  },
  {
    name: 'Sarah Williams',
    review:
      'I ordered the Pink Peony Collection for my mom\'s birthday and she loved it! The quality is exceptional and the scent is incredible. Highly recommend Flora!',
  },
  {
    name: 'David Brown',
    review:
      'Outstanding service from start to finish. The florists clearly put so much care into every arrangement. These are the best flowers I\'ve ever gifted.',
  },
  {
    name: 'Olivia Martinez',
    review:
      'Flora never disappoints! I\'ve ordered multiple times and the quality is always top-notch. The sunflower bundle was absolutely breathtaking. Five stars!',
  },
];

async function main() {
  console.log('🌱 Starting seed...');

  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.admin.deleteMany();

  const adminLogin = process.env.ADMIN_LOGIN || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'secret123';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.admin.create({
    data: { login: adminLogin, password: hashedPassword },
  });
  console.log(`✅ Admin created: ${adminLogin}`);

  const productCount = faker.number.int({ min: 20, max: 25 });
  const products = [];

  for (let i = 0; i < productCount; i++) {
    const name = FLOWER_NAMES[i % FLOWER_NAMES.length];
    const description = FLOWER_DESCRIPTIONS[i % FLOWER_DESCRIPTIONS.length];
    const price = faker.number.int({ min: 500, max: 15000 });

    const product = await prisma.product.create({
      data: { name: i < FLOWER_NAMES.length ? name : `${name} #${i + 1}`, description, price, image: SMALL_PNG_BASE64 },
    });
    products.push(product);
  }
  console.log(`✅ ${productCount} products created`);

  const statuses = ['new', 'open', 'done'];
  const orderCount = faker.number.int({ min: 30, max: 50 });

  for (let i = 0; i < orderCount; i++) {
    const product = faker.helpers.arrayElement(products);
    const quantity = faker.number.int({ min: 1, max: 5 });
    await prisma.order.create({
      data: {
        recipient: faker.person.fullName(),
        phone: faker.phone.number(),
        address: `${faker.location.city()}, ${faker.location.streetAddress()}`,
        notes: faker.datatype.boolean() ? faker.lorem.sentence() : null,
        status: faker.helpers.arrayElement(statuses),
        quantity,
        totalPrice: product.price * quantity,
        productId: product.id,
      },
    });
  }
  console.log(`✅ ${orderCount} orders created`);

  for (const r of POSITIVE_REVIEWS) {
    await prisma.review.create({ data: r });
  }
  console.log(`✅ ${POSITIVE_REVIEWS.length} reviews created`);

  console.log('🌸 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
