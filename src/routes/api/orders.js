const express = require('express');
const prisma = require('../../config/prisma');

const router = express.Router();

/**
 * @openapi
 * /orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipient, phone, address, quantity, productId]
 *             properties:
 *               recipient:
 *                 type: string
 *                 example: John Doe
 *               phone:
 *                 type: string
 *                 example: '+380501234567'
 *               address:
 *                 type: string
 *                 example: 'Kyiv, Khreshchatyk 1'
 *               notes:
 *                 type: string
 *                 example: 'Please wrap nicely'
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               productId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       400:
 *         description: Missing required fields or product not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         recipient: { type: string }
 *         phone: { type: string }
 *         address: { type: string }
 *         notes: { type: string, nullable: true }
 *         status: { type: string, enum: [new, open, done] }
 *         quantity: { type: integer }
 *         totalPrice: { type: integer, description: 'Total price in cents' }
 *         productId: { type: integer }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 */
router.post('/', async (req, res) => {
  const { recipient, phone, address, notes, quantity, productId } = req.body;

  if (!recipient || !phone || !address || !quantity || !productId) {
    return res.status(400).json({ error: 'Fields recipient, phone, address, quantity, productId are required' });
  }

  const qty = parseInt(quantity, 10);
  const pid = parseInt(productId, 10);

  if (isNaN(qty) || qty < 1) {
    return res.status(400).json({ error: 'quantity must be a positive integer' });
  }
  if (isNaN(pid)) {
    return res.status(400).json({ error: 'productId must be a valid integer' });
  }

  try {
    const product = await prisma.product.findUnique({ where: { id: pid } });
    if (!product) {
      return res.status(400).json({ error: 'Product not found' });
    }

    const order = await prisma.order.create({
      data: {
        recipient,
        phone,
        address,
        notes: notes || null,
        quantity: qty,
        totalPrice: product.price * qty,
        productId: pid,
      },
    });

    res.status(201).json({ data: order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
