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

describe('GET /api/reviews', () => {
  it('returns 200 with data and meta', async () => {
    const res = await request(app).get('/api/reviews');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('meta');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('respects limit parameter', async () => {
    const res = await request(app).get('/api/reviews?limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(2);
  });

  it('meta contains page, limit, total, totalPages', async () => {
    const res = await request(app).get('/api/reviews?page=1&limit=5');
    expect(res.body.meta).toMatchObject({ page: 1, limit: 5 });
    expect(typeof res.body.meta.total).toBe('number');
    expect(typeof res.body.meta.totalPages).toBe('number');
  });

  it('defaults page to 1 for page=0', async () => {
    const res = await request(app).get('/api/reviews?page=0');
    expect(res.status).toBe(200);
    expect(res.body.meta.page).toBe(1);
  });

  it('defaults page to 1 for non-numeric page', async () => {
    const res = await request(app).get('/api/reviews?page=abc');
    expect(res.status).toBe(200);
    expect(res.body.meta.page).toBe(1);
  });

  it('defaults limit to 10 for limit=0', async () => {
    const res = await request(app).get('/api/reviews?limit=0');
    expect(res.status).toBe(200);
    expect(res.body.meta.limit).toBe(10);
  });

  it('defaults limit to 10 for limit > 100', async () => {
    const res = await request(app).get('/api/reviews?limit=101');
    expect(res.status).toBe(200);
    expect(res.body.meta.limit).toBe(10);
  });

  it('review fields include id, name, review', async () => {
    const res = await request(app).get('/api/reviews?limit=10');
    if (res.body.data.length > 0) {
      const r = res.body.data[0];
      expect(r).toHaveProperty('id');
      expect(r).toHaveProperty('name');
      expect(r).toHaveProperty('review');
    }
  });

  it('uses default limit=10 when not specified', async () => {
    const res = await request(app).get('/api/reviews');
    expect(res.body.meta.limit).toBe(10);
  });
});
