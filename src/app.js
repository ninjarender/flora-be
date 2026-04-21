require('dotenv').config();

const express = require('express');
const cors = require('cors');
const ejsLayouts = require('express-ejs-layouts');
const session = require('express-session');
const methodOverride = require('method-override');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const adminAuthRouter = require('./routes/admin/index');
const adminProductsRouter = require('./routes/admin/products');
const adminOrdersRouter = require('./routes/admin/orders');
const adminReviewsRouter = require('./routes/admin/reviews');

const apiProductsRouter = require('./routes/api/products');
const apiReviewsRouter = require('./routes/api/reviews');
const apiBestsellersRouter = require('./routes/api/bestsellers');
const apiOrdersRouter = require('./routes/api/orders');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin "${origin}" is not allowed`));
      }
    },
    credentials: true,
  })
);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(ejsLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.use((req, res, next) => {
  res.locals.currentPath = req.originalUrl.split('?')[0];
  next();
});

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'fallback_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 },
  })
);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/products', apiProductsRouter);
app.use('/api/reviews', apiReviewsRouter);
app.use('/api/bestsellers', apiBestsellersRouter);
app.use('/api/orders', apiOrdersRouter);

app.use('/admin', adminAuthRouter);
app.use('/admin/products', adminProductsRouter);
app.use('/admin/orders', adminOrdersRouter);
app.use('/admin/reviews', adminReviewsRouter);

app.get('/', (req, res) => res.redirect('/admin/login'));

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  const server = app.listen(PORT, () => {
    console.log(`Flora server running on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = app;
