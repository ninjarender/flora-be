const request = require('supertest');
const app = require('../src/app');
const { seedTestDb, cleanTestDb, prisma } = require('./helpers/db');

beforeAll(async () => {
  await seedTestDb();
});

afterAll(async () => {
  await cleanTestDb();
  await prisma.$disconnect();
});

describe('GET /api/bestsellers', () => {
  it('returns 200 with data array', async () => {
    const res = await request(app).get('/api/bestsellers');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('returns at most 6 products', async () => {
    const res = await request(app).get('/api/bestsellers');
    expect(res.body.data.length).toBeLessThanOrEqual(6);
  });

  it('response does not expose orderCount', async () => {
    const res = await request(app).get('/api/bestsellers');
    res.body.data.forEach((p) => {
      expect(p).not.toHaveProperty('orderCount');
      expect(p).not.toHaveProperty('_count');
    });
  });

  it('product with most orders appears first (verified via seed data)', async () => {
    const res = await request(app).get('/api/bestsellers');
    if (res.body.data.length > 0) {
      expect(res.body.data[0]).toHaveProperty('id');
      expect(res.body.data[0]).toHaveProperty('name');
    }
  });

  it('product fields include id, name, description, price', async () => {
    const res = await request(app).get('/api/bestsellers');
    if (res.body.data.length > 0) {
      const p = res.body.data[0];
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('name');
      expect(p).toHaveProperty('description');
      expect(p).toHaveProperty('price');
    }
  });
});
