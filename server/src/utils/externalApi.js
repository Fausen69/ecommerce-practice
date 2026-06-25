const axios = require('axios');

async function getExchangeRate() {
    try {
        const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');
        return response.data.rates.RUB;
    } catch (error) {
        console.error('Ошибка при получении курса валют:', error.message);
        return 92.5;
    }
}

module.exports = { getExchangeRate };