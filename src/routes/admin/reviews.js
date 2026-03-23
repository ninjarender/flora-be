const express = require('express');
const prisma = require('../../config/prisma');
const { requireAdmin } = require('../../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({ orderBy: { createdAt: 'desc' } });
    res.render('admin/reviews/index', {
      title: 'Reviews',
      reviews,
      error: null,
      success: req.query.success || null,
    });
  } catch (err) {
    console.error(err);
    res.render('admin/reviews/index', { title: 'Reviews', reviews: [], error: 'Failed to load reviews', success: null });
  }
});

router.get('/new', (req, res) => {
  res.render('admin/reviews/new', { title: 'New Review', error: null, body: {} });
});

router.post('/', async (req, res) => {
  const { name, review } = req.body;
  if (!name || !review) {
    return res.render('admin/reviews/new', { title: 'New Review', error: 'Name and review are required', body: req.body });
  }
  try {
    await prisma.review.create({ data: { name, review } });
    res.redirect('/admin/reviews?success=Review+created');
  } catch (err) {
    console.error(err);
    res.render('admin/reviews/new', { title: 'New Review', error: 'Failed to create review', body: req.body });
  }
});

router.get('/:id/edit', async (req, res) => {
  try {
    const rev = await prisma.review.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!rev) return res.redirect('/admin/reviews');
    res.render('admin/reviews/edit', { title: 'Edit Review', review: rev, error: null });
  } catch (err) {
    console.error(err);
    res.redirect('/admin/reviews');
  }
});

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, review } = req.body;

  if (!name || !review) {
    const rev = await prisma.review.findUnique({ where: { id } });
    return res.render('admin/reviews/edit', { title: 'Edit Review', review: rev, error: 'Name and review are required' });
  }

  try {
    await prisma.review.update({ where: { id }, data: { name, review } });
    res.redirect('/admin/reviews?success=Review+updated');
  } catch (err) {
    console.error(err);
    res.redirect('/admin/reviews');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.review.delete({ where: { id: parseInt(req.params.id) } });
    res.redirect('/admin/reviews?success=Review+deleted');
  } catch (err) {
    console.error(err);
    res.redirect('/admin/reviews');
  }
});

module.exports = router;
