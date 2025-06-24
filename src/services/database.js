const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(process.cwd(), 'data', 'orders.db');

// Initialize database connection
let db = null;

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    // Create data directory if it doesn't exist
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        reject(err);
        return;
      }

      // Create orders table if it doesn't exist
      db.run(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userName TEXT NOT NULL,
          orderDate TEXT NOT NULL,
          deliveryDate TEXT NOT NULL,
          total REAL NOT NULL,
          items TEXT NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('Error creating table:', err);
          reject(err);
        } else {
          console.log('Database initialized successfully');
          resolve(db);
        }
      });
    });
  });
};

// Get all orders for a specific user
const getOrdersByUser = (userName) => {
  return new Promise(async (resolve, reject) => {
    try {
      await initDatabase();
      
      db.all(
        'SELECT * FROM orders WHERE userName = ? ORDER BY createdAt DESC',
        [userName],
        (err, rows) => {
          if (err) {
            console.error('Error fetching orders:', err);
            reject(err);
          } else {
            // Parse items JSON for each order
            const orders = rows.map(row => ({
              ...row,
              items: JSON.parse(row.items)
            }));
            resolve(orders);
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
};

// Save a new order
const saveOrder = (orderData) => {
  return new Promise(async (resolve, reject) => {
    try {
      await initDatabase();
      
      const { userName, orderDate, deliveryDate, total, items } = orderData;
      
      db.run(
        `INSERT INTO orders (userName, orderDate, deliveryDate, total, items)
         VALUES (?, ?, ?, ?, ?)`,
        [userName, orderDate, deliveryDate, total, JSON.stringify(items)],
        function(err) {
          if (err) {
            console.error('Error saving order:', err);
            reject(err);
          } else {
            // Return the created order with the new ID
            const newOrder = {
              id: this.lastID,
              userName,
              orderDate,
              deliveryDate,
              total,
              items,
              createdAt: new Date().toISOString()
            };
            resolve(newOrder);
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
};

// Get all orders (for admin purposes)
const getAllOrders = () => {
  return new Promise(async (resolve, reject) => {
    try {
      await initDatabase();
      
      db.all(
        'SELECT * FROM orders ORDER BY createdAt DESC',
        (err, rows) => {
          if (err) {
            console.error('Error fetching all orders:', err);
            reject(err);
          } else {
            const orders = rows.map(row => ({
              ...row,
              items: JSON.parse(row.items)
            }));
            resolve(orders);
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
};

// Delete an order
const deleteOrder = (orderId) => {
  return new Promise(async (resolve, reject) => {
    try {
      await initDatabase();
      
      db.run(
        'DELETE FROM orders WHERE id = ?',
        [orderId],
        function(err) {
          if (err) {
            console.error('Error deleting order:', err);
            reject(err);
          } else {
            resolve(this.changes > 0);
          }
        }
      );
    } catch (error) {
      reject(error);
    }
  });
};

// Close database connection
const closeDatabase = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed.');
        db = null;
      }
    });
  }
};

module.exports = {
  getOrdersByUser,
  saveOrder,
  getAllOrders,
  deleteOrder,
  closeDatabase
};
