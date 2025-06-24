import { isValidUser } from '../../src/constants/users';
const { saveOrder } = require('../../src/services/database');

/**
 * @swagger
 * /api/checkout:
 *   post:
 *     description: Process checkout and save order to database.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userName:
 *                 type: string
 *               orderData:
 *                 type: object
 *     responses:
 *       200:
 *         description: Order processed successfully.
 *       422:
 *         description: Invalid user or order data.
 */
export default async (req, res) => {
  if (req.method === 'POST') {
    const { userName, orderData } = req.body;
    
    if (isValidUser(userName)) {
      try {
        // Save order to SQLite database
        const savedOrder = await saveOrder({
          userName,
          orderDate: orderData.orderDate,
          deliveryDate: orderData.deliveryDate,
          total: orderData.total,
          items: orderData.items
        });
        
        res.statusCode = 200;
        res.json({ order: savedOrder });
      } catch (error) {
        console.error('Error saving order:', error);
        res.statusCode = 500;
        res.json({ error: 'Failed to save order' });
      }
    } else {
      res.statusCode = 422;
      res.json({ error: 'Invalid user' });
    }
  } else {
    // Handle GET request for validation (backward compatibility)
    const userName = req.query['userName'] || req.body['userName'];
    if (isValidUser(userName)) {
      res.statusCode = 200;
      res.json({});
    } else {
      res.statusCode = 422;
      res.json({ });
    }
  }
};
