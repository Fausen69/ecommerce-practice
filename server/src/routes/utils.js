const express = require('express');
const router = express.Router();
const { getExchangeRate } = require('../utils/externalApi');

router.get('/exchange-rate', async (req, res) => {
    try {
        const rate = await getExchangeRate();
        res.json({ rate, base: 'USD', target: 'RUB' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка получения курса валют' });
    }
});

module.exports = router;