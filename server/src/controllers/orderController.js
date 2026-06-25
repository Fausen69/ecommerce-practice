const pool = require('../config/db');
const { getExchangeRate } = require('../utils/externalApi');

exports.getMyOrders = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        const result = await pool.query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const orderResult = await pool.query(
            'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }

        const itemsResult = await pool.query(
            'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1',
            [id]
        );

        res.json({
            order: orderResult.rows[0],
            items: itemsResult.rows
        });
    } catch (error) {
        console.error('Ошибка получения заказа:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

exports.createOrder = async (req, res) => {
    const { items } = req.body;
    const userId = req.user.userId;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: 'Заказ должен содержать хотя бы один товар' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        let totalAmount = 0;
        const exchangeRate = await getExchangeRate();

        const orderRes = await client.query(
            'INSERT INTO orders (user_id, total_amount) VALUES ($1, $2) RETURNING id',
            [userId, 0]
        );
        const orderId = orderRes.rows[0].id;

        for (const item of items) {
            const productRes = await client.query(
                'SELECT price, stock_quantity, name FROM products WHERE id = $1',
                [item.productId]
            );
            const product = productRes.rows[0];
            
            if (!product) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: `Товар с ID ${item.productId} не найден` });
            }
            
            if (product.stock_quantity < item.quantity) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: `Недостаточно товара на складе: ${product.name}` });
            }

            const itemTotal = product.price * item.quantity;
            totalAmount += itemTotal;

            await client.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES ($1, $2, $3, $4)',
                [orderId, item.productId, item.quantity, product.price]
            );
        }

        await client.query('UPDATE orders SET total_amount = $1 WHERE id = $2', [totalAmount, orderId]);

        await client.query('COMMIT');
        
        res.status(201).json({ 
            message: 'Заказ успешно создан', 
            orderId, 
            totalAmount,
            exchangeRateUsed: exchangeRate
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Ошибка создания заказа:', error);
        res.status(400).json({ error: error.message });
    } finally {
        client.release();
    }
};