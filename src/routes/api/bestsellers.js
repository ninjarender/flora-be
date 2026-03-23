const express = require('express');
const prisma = require('../../config/prisma');

const router = express.Router();

/**
 * @openapi
 * /bestsellers:
 *   get:
 *     summary: Get top 6 bestselling products by order count
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of up to 6 bestselling products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   maxItems: 6
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', async (req, res) => {
  try {
    const bestsellers = await prisma.product.findMany({
      take: 6,
      orderBy: {
        orders: { _count: 'desc' },
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        image: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { orders: true } },
      },
    });

    const data = bestsellers.map(({ _count, ...product }) => product);

    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
