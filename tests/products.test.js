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

describe('GET /api/products', () => {
  it('returns 200 with data and meta', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('meta');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('returns at most 8 products per page', async () => {
    const res = await request(app).get('/api/products?page=1');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(8);
  });

  it('meta contains page, pageSize, total, totalPages', async () => {
    const res = await request(app).get('/api/products?page=1');
    expect(res.body.meta).toMatchObject({
      page: 1,
      pageSize: 8,
    });
    expect(typeof res.body.meta.total).toBe('number');
    expect(typeof res.body.meta.totalPages).toBe('number');
  });

  it('returns second page correctly', async () => {
    const res1 = await request(app).get('/api/products?page=1');
    const res2 = await request(app).get('/api/products?page=2');
    expect(res2.status).toBe(200);
    if (res1.body.meta.totalPages > 1) {
      const ids1 = res1.body.data.map((p) => p.id);
      const ids2 = res2.body.data.map((p) => p.id);
      const overlap = ids1.filter((id) => ids2.includes(id));
      expect(overlap.length).toBe(0);
    }
  });

  it('defaults to page 1 for invalid page (page=0)', async () => {
    const res = await request(app).get('/api/products?page=0');
    expect(res.status).toBe(200);
    expect(res.body.meta.page).toBe(1);
  });

  it('defaults to page 1 for non-numeric page', async () => {
    const res = await request(app).get('/api/products?page=abc');
    expect(res.status).toBe(200);
    expect(res.body.meta.page).toBe(1);
  });

  it('defaults to page 1 when page is not provided', async () => {
    const res = await request(app).get('/api/products');
    expect(res.body.meta.page).toBe(1);
  });

  it('product fields include id, name, description, price, image', async () => {
    const res = await request(app).get('/api/products?page=1');
    if (res.body.data.length > 0) {
      const p = res.body.data[0];
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('name');
      expect(p).toHaveProperty('description');
      expect(p).toHaveProperty('price');
      expect(p).toHaveProperty('image');
    }
  });
});
