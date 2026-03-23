const express = require('express');
const multer = require('multer');
const prisma = require('../../config/prisma');
const { requireAdmin } = require('../../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(requireAdmin);

router.get('/', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, price: true, createdAt: true },
    });
    res.render('admin/products/index', {
      title: 'Products',
      products,
      error: null,
      success: req.query.success || null,
    });
  } catch (err) {
    console.error(err);
    res.render('admin/products/index', { title: 'Products', products: [], error: 'Failed to load products', success: null });
  }
});

router.get('/new', (req, res) => {
  res.render('admin/products/new', { title: 'New Product', error: null, body: {} });
});

router.post('/', upload.single('image'), async (req, res) => {
  const { name, description, price } = req.body;

  if (!name || !description || !price) {
    return res.render('admin/products/new', { title: 'New Product', error: 'All fields are required', body: req.body });
  }

  const priceInt = parseInt(price, 10);
  if (isNaN(priceInt) || priceInt < 0) {
    return res.render('admin/products/new', { title: 'New Product', error: 'Price must be a non-negative integer (cents)', body: req.body });
  }

  let image = '';
  if (req.file) {
    image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  }

  try {
    await prisma.product.create({ data: { name, description, price: priceInt, image } });
    res.redirect('/admin/products?success=Product+created');
  } catch (err) {
    console.error(err);
    res.render('admin/products/new', { title: 'New Product', error: 'Failed to create product', body: req.body });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!product) return res.redirect('/admin/products');
    res.render('admin/products/show', { title: product.name, product, error: null, success: req.query.success || null });
  } catch (err) {
    console.error(err);
    res.redirect('/admin/products');
  }
});

router.get('/:id/edit', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!product) return res.redirect('/admin/products');
    res.render('admin/products/edit', { title: 'Edit Product', product, error: null });
  } catch (err) {
    console.error(err);
    res.redirect('/admin/products');
  }
});

router.put('/:id', upload.single('image'), async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, price } = req.body;

  if (!name || !description || !price) {
    const product = await prisma.product.findUnique({ where: { id } });
    return res.render('admin/products/edit', { title: 'Edit Product', product, error: 'All fields are required' });
  }

  const priceInt = parseInt(price, 10);
  if (isNaN(priceInt) || priceInt < 0) {
    const product = await prisma.product.findUnique({ where: { id } });
    return res.render('admin/products/edit', { title: 'Edit Product', product, error: 'Price must be a non-negative integer (cents)' });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.redirect('/admin/products');

    let image = existing.image;
    if (req.file) {
      image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    await prisma.product.update({ where: { id }, data: { name, description, price: priceInt, image } });
    res.redirect(`/admin/products/${id}?success=Product+updated`);
  } catch (err) {
    console.error(err);
    res.redirect('/admin/products');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: parseInt(req.params.id) } });
    res.redirect('/admin/products?success=Product+deleted');
  } catch (err) {
    console.error(err);
    res.redirect('/admin/products');
  }
});

module.exports = router;
