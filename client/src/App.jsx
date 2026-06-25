import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'https://techstore-backend-8m5t.onrender.com/api';

function App() {
  const [products, setProducts] = useState([]);
  const [exchangeRate, setExchangeRate] = useState(null);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [authForm, setAuthForm] = useState({ email: '', password: '', isLogin: true });
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadProducts();
    loadExchangeRate();
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const loadProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products`);
      setProducts(res.data);
    } catch (error) {
      console.error('Ошибка загрузки товаров:', error);
    }
  };

  const loadExchangeRate = async () => {
    try {
      const res = await axios.get(`${API_URL}/utils/exchange-rate`);
      setExchangeRate(res.data.rate);
    } catch (error) {
      console.error('Ошибка загрузки курса:', error);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const endpoint = authForm.isLogin ? '/auth/login' : '/auth/register';
      const res = await axios.post(`${API_URL}${endpoint}`, {
        email: authForm.email,
        password: authForm.password
      });
      
      if (authForm.isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        setMessage('Успешный вход!');
      } else {
        setMessage('Регистрация успешна! Теперь войдите.');
        setAuthForm({ ...authForm, isLogin: true });
      }
      setShowAuth(false);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Ошибка авторизации');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCart([]);
    setMessage('Вы вышли из системы');
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setMessage(`${product.name} добавлен в корзину`);
  };

  const createOrder = async () => {
    if (!user) {
      setMessage('Сначала войдите в систему');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const items = cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }));

      const res = await axios.post(`${API_URL}/orders`, { items }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage(`Заказ #${res.data.orderId} создан! Сумма: $${res.data.totalAmount}`);
      setCart([]);
      setShowCart(false);
      loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Ошибка создания заказа');
    }
  };

  const loadOrders = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
      setShowOrders(true);
    } catch (error) {
      setMessage('Ошибка загрузки заказов');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>TechStore</h1>
        
        {exchangeRate && (
          <div className="external-api-badge">
            Курс USD = {exchangeRate} RUB
          </div>
        )}

        <nav>
          <button onClick={() => setShowAuth(!showAuth)}>
            {user ? `${user.email} (${user.role})` : 'Войти'}
          </button>
          {user && <button onClick={handleLogout}>Выйти</button>}
          <button onClick={() => setShowCart(!showCart)}>
            Корзина ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
          {user && <button onClick={loadOrders}>Мои заказы</button>}
        </nav>
      </header>

      {message && <div className="message">{message}</div>}

      {showAuth && !user && (
        <div className="auth-modal">
          <h2>{authForm.isLogin ? 'Вход' : 'Регистрация'}</h2>
          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Пароль"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button type="submit">{authForm.isLogin ? 'Войти' : 'Зарегистрироваться'}</button>
            <button type="button" onClick={() => setAuthForm({ ...authForm, isLogin: !authForm.isLogin })}>
              {authForm.isLogin ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Войти'}
            </button>
          </form>
        </div>
      )}

      {showCart && (
        <div className="cart-modal">
          <h2>Корзина</h2>
          {cart.length === 0 ? (
            <p>Корзина пуста</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <span>{item.name}</span>
                  <span>{item.quantity} x ${item.price}</span>
                </div>
              ))}
              <div className="cart-total">
                Итого: ${cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}
              </div>
              <button onClick={createOrder} className="checkout-btn">
                Оформить заказ
              </button>
            </>
          )}
        </div>
      )}

      {showOrders && (
        <div className="orders-modal">
          <h2>Мои заказы</h2>
          {orders.length === 0 ? (
            <p>Пока нет заказов</p>
          ) : (
            orders.map(order => (
              <div key={order.id} className="order-item">
                <strong>Заказ #{order.id}</strong>
                <p>Сумма: ${order.total_amount}</p>
                <p>Статус: {order.status}</p>
                <p>Дата: {new Date(order.created_at).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      )}

      <main className="products-grid">
        {products.map(product => (
          <div key={product.id} className="product-card">
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <div className="price">
              <strong>${product.price}</strong>
              {exchangeRate && <span> ≈ {(product.price * exchangeRate).toFixed(2)} ₽</span>}
            </div>
            <p className="stock">На складе: {product.stock_quantity} шт.</p>
            <button 
              onClick={() => addToCart(product)}
              disabled={product.stock_quantity === 0}
            >
              {product.stock_quantity === 0 ? 'Нет в наличии' : 'В корзину'}
            </button>
          </div>
        ))}
      </main>
    </div>
  );
}

export default App;