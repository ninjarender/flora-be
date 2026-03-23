const express = require('express');
const prisma = require('../../config/prisma');
const { requireAdmin } = require('../../middleware/auth');

const router = express.Router();
const PAGE_SIZE = 15;
const STATUSES = ['new', 'open', 'done'];

router.use(requireAdmin);

router.get('/', async (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : null;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  const where = status ? { status } : {};

  try {
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        orderBy: { createdAt: 'desc' },
        include: { product: { select: { id: true, name: true } } },
      }),
      prisma.order.count({ where }),
    ]);

    res.render('admin/orders/index', {
      title: 'Orders',
      orders,
      status,
      statuses: STATUSES,
      page,
      totalPages: Math.ceil(total / PAGE_SIZE),
      total,
      error: null,
      success: req.query.success || null,
    });
  } catch (err) {
    console.error(err);
    res.render('admin/orders/index', {
      title: 'Orders',
      orders: [],
      status: null,
      statuses: STATUSES,
      page: 1,
      totalPages: 1,
      total: 0,
      error: 'Failed to load orders',
      success: null,
    });
  }
});

router.get('/:id/edit', async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { product: { select: { id: true, name: true } } },
    });
    if (!order) return res.redirect('/admin/orders');

    res.render('admin/orders/edit', { title: 'Edit Order', order, statuses: STATUSES, error: null });
  } catch (err) {
    console.error(err);
    res.redirect('/admin/orders');
  }
});

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { recipient, phone, address, notes, status, quantity } = req.body;

  if (!recipient || !phone || !address || !status || !quantity) {
    const order = await prisma.order.findUnique({ where: { id }, include: { product: { select: { id: true, name: true } } } });
    return res.render('admin/orders/edit', { title: 'Edit Order', order, statuses: STATUSES, error: 'All required fields must be filled' });
  }

  if (!STATUSES.includes(status)) {
    const order = await prisma.order.findUnique({ where: { id }, include: { product: { select: { id: true, name: true } } } });
    return res.render('admin/orders/edit', { title: 'Edit Order', order, statuses: STATUSES, error: 'Invalid status' });
  }

  const qty = parseInt(quantity, 10);
  if (isNaN(qty) || qty < 1) {
    const order = await prisma.order.findUnique({ where: { id }, include: { product: { select: { id: true, name: true } } } });
    return res.render('admin/orders/edit', { title: 'Edit Order', order, statuses: STATUSES, error: 'Quantity must be a positive integer' });
  }

  try {
    const existing = await prisma.order.findUnique({ where: { id }, include: { product: true } });
    if (!existing) return res.redirect('/admin/orders');

    await prisma.order.update({
      where: { id },
      data: { recipient, phone, address, notes: notes || null, status, quantity: qty, totalPrice: existing.product.price * qty },
    });
    res.redirect('/admin/orders?success=Order+updated');
  } catch (err) {
    console.error(err);
    res.redirect('/admin/orders');
  }
});

module.exports = router;
