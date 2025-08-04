import React, { useState } from 'react';

const menuItems = [
  {
    id: 1,
    name: '鮭魚壽司',
    price: 40,
    image:
      'https://images.pexels.com/photos/271715/pexels-photo-271715.jpeg?auto=compress&cs=tinysrgb&h=128&w=128',
  },
  {
    id: 2,
    name: '鮪魚壽司',
    price: 40,
    image: 'https://i.imgur.com/FnZ8ASB.png',
  },
  {
    id: 3,
    name: '玉子燒',
    price: 30,
    image: 'https://i.imgur.com/UwoZYiJ.png',
  },
  {
    id: 4,
    name: '蝦壽司',
    price: 40,
    image:
      'https://images.pexels.com/photos/359992/pexels-photo-359992.jpeg?auto=compress&cs=tinysrgb&h=128&w=128',
  },
];

function App() {
  const [order, setOrder] = useState({});
  const [customer, setCustomer] = useState('');

  const addToOrder = (item) => {
    setOrder((prev) => ({
      ...prev,
      [item.id]: {
        ...item,
        quantity: (prev[item.id]?.quantity || 0) + 1,
      },
    }));
  };

  const removeFromOrder = (itemId) => {
    setOrder((prev) => {
      const newOrder = { ...prev };
      delete newOrder[itemId];
      return newOrder;
    });
  };

  const total = Object.values(order).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleSubmit = async () => {
    if (!customer.trim()) {
      alert('請輸入顧客姓名');
      return;
    }

    // ✅ 重點：只送出品名（依照數量展開）
    const itemNames = Object.values(order).flatMap((item) =>
      Array(item.quantity).fill(item.name)
    );

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          items: itemNames,
          total,
        }),
      });

      const data = await response.json();
      alert(`✅ 訂單已送出！訂單編號：${data.orderId}，總金額：$${total}`);
      setOrder({});
      setCustomer('');
    } catch (error) {
      alert('❌ 訂單送出失敗，請稍後再試');
      console.error('送出錯誤', error);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 p-6 font-sans">
      {/* 菜單區 */}
      <div className="w-full md:w-3/4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className="bg-white shadow-lg rounded-2xl p-4 flex flex-col items-center"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-32 h-32 object-cover mb-3"
            />
            <h3 className="text-xl font-bold">{item.name}</h3>
            <p className="text-gray-600 mb-2">${item.price}</p>
            <button
              onClick={() => addToOrder(item)}
              className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 py-2 rounded-xl shadow"
            >
              加入
            </button>
          </div>
        ))}
      </div>

      {/* 訂單區 */}
      <div className="w-full md:w-1/4 bg-white shadow-xl rounded-2xl p-4 mt-6 md:mt-0 md:ml-6">
        <h2 className="text-2xl font-bold mb-4">🛒 訂單</h2>
        <input
          type="text"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="請輸入顧客姓名"
          className="w-full border px-3 py-2 mb-4 rounded"
        />
        {Object.values(order).length === 0 ? (
          <p className="text-gray-500">目前尚未點餐</p>
        ) : (
          <ul className="mb-4 space-y-2">
            {Object.values(order).map((item) => (
              <li
                key={item.id}
                className="flex justify-between items-center text-sm md:text-base"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="mr-4">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="mr-4">${item.price * item.quantity}</span>
                  <button
                    onClick={() => removeFromOrder(item.id)}
                    className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded"
                  >
                    刪除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <hr className="my-2" />
        <div className="flex justify-between font-bold text-lg">
          <span>總金額：</span>
          <span>${total}</span>
        </div>
        <button
          onClick={handleSubmit}
          className="mt-4 w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl"
          disabled={total === 0}
        >
          送出訂單
        </button>
      </div>
    </div>
  );
}

export default App;
