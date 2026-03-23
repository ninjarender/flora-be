const express = require('express');
const bcrypt = require('bcrypt');
const prisma = require('../../config/prisma');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.adminId) return res.redirect('/admin/products');
  res.render('admin/login', { title: 'Login', error: null });
});

router.post('/login', async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res.render('admin/login', { error: 'Login and password are required', body: req.body });
  }

  try {
    const admin = await prisma.admin.findUnique({ where: { login } });
    if (!admin) {
      return res.render('admin/login', { error: 'Invalid credentials', body: req.body });
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return res.render('admin/login', { error: 'Invalid credentials', body: req.body });
    }

    req.session.adminId = admin.id;
    req.session.adminLogin = admin.login;
    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    res.render('admin/login', { error: 'Server error, try again', body: req.body });
  }
});

router.delete('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

module.exports = router;
