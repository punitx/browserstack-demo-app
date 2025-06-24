import ordersData from '../../src/constants/orders.json';
const { getOrdersByUser, getAllOrders } = require('../../src/services/database');

/**
 * @swagger
 * /api/orders:
 *   get:
 *     description: Returns all orders associated with the logged in user.
 *     parameters:
 *     - in: query
 *       name: userName
 *       required: false
 *       description:  Name of the signed in user. If the user name is set to existing_orders_user, the response returns all orders.
 *     responses:
 *       200:
 *         description: List of all orders.
 *       404:
 *         description: No orders found
 */
export default async (req, res) => {
  const userName = req.query['userName'];

  try {
    if (userName === 'existing_orders_user') {
      // Return demo orders for existing_orders_user
      const orders = ordersData.orders;
      res.statusCode = 200;
      res.json({ orders });
    } else if (userName) {
      // Get orders from SQLite database for the specific user
      const userOrders = await getOrdersByUser(userName);
      
      if (userOrders && userOrders.length > 0) {
        res.statusCode = 200;
        res.json({ orders: userOrders });
      } else {
        res.statusCode = 404;
        res.json({ message: 'No orders found' });
      }
    } else {
      res.statusCode = 400;
      res.json({ message: 'Username is required' });
    }
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.statusCode = 500;
    res.json({ message: 'Internal server error' });
  }
};
