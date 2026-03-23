const request = require('supertest');
const app = require('../src/app');
const { seedTestDb, cleanTestDb, prisma } = require('./helpers/db');

let testProductId;

beforeAll(async () => {
  const products = await seedTestDb();
  testProductId = products[0].id;
});

afterAll(async () => {
  await cleanTestDb();
  await prisma.$disconnect();
});

describe('POST /api/orders', () => {
  const validPayload = () => ({
    recipient: 'John Doe',
    phone: '+380501234567',
    address: 'Kyiv, Khreshchatyk 1',
    quantity: 2,
    productId: testProductId,
  });

  it('creates order and returns 201 with data', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(validPayload());
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('id');
  });

  it('calculates totalPrice as price * quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload(), quantity: 3 });
    expect(res.status).toBe(201);
    expect(res.body.data.totalPrice).toBe(1000 * 3);
  });

  it('default status is new', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(validPayload());
    expect(res.body.data.status).toBe('new');
  });

  it('accepts optional notes field', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload(), notes: 'Please wrap nicely' });
    expect(res.status).toBe(201);
    expect(res.body.data.notes).toBe('Please wrap nicely');
  });

  it('returns 400 when recipient is missing', async () => {
    const { recipient, ...rest } = validPayload();
    const res = await request(app).post('/api/orders').send(rest);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when phone is missing', async () => {
    const { phone, ...rest } = validPayload();
    const res = await request(app).post('/api/orders').send(rest);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when address is missing', async () => {
    const { address, ...rest } = validPayload();
    const res = await request(app).post('/api/orders').send(rest);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when quantity is missing', async () => {
    const { quantity, ...rest } = validPayload();
    const res = await request(app).post('/api/orders').send(rest);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when productId is missing', async () => {
    const { productId, ...rest } = validPayload();
    const res = await request(app).post('/api/orders').send(rest);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when productId does not exist', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload(), productId: 999999 });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for quantity < 1', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...validPayload(), quantity: 0 });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
