import express from "express";
import fs from "fs";
import cors from "cors";
import axios from "axios"; // Не забудь установить: npm install axios

const app = express();
app.use(cors());
app.use(express.json());

// ======== CONFIG ========
const PORT = 3000;
const BOT_TOKEN = "8242357785:AAFQwK7NI8S3m2oo60Zg86YaQMhgGZ0WhUY";

// ======== FILE PATHS ========
const PRODUCTS_PATH = "./products.json";
const TASKS_PATH = "./tasks.json";
const ORDERS_PATH = "./orders.json";
const USERS_PATH = "./Users.json";

// ======== HELPERS ========
const readJson = (path) => {
    try {
        if (!fs.existsSync(path)) fs.writeFileSync(path, "[]");
        const data = fs.readFileSync(path, "utf8");
        return JSON.parse(data || "[]");
    } catch (err) {
        console.error(`Ошибка чтения ${path}:`, err);
        return [];
    }
};

const saveJson = (path, data) => {
    try {
        fs.writeFileSync(path, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error(`Ошибка записи ${path}:`, err);
    }
};

// Функция отправки уведомления в Telegram
const sendTelegramNotification = async (chatId, status) => {
    if (!chatId) return;

    const statusMessages = {
        "new": "✅ Ваш заказ принят и скоро начнет готовиться!",
        "cooking": "👨‍🍳 Повар уже готовит ваш заказ!",
        "ready": "📦 Ваш заказ готов! Можете забирать.",
        "done": "🏁 Заказ успешно доставлен/выдан. Приятного аппетита!",
        "cancelled": "❌ К сожалению, ваш заказ отменен."
    };

    const text = statusMessages[status] || `Статус вашего заказа изменился на: ${status}`;

    try {
        await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            chat_id: chatId,
            text: text,
            parse_mode: "Markdown"
        });
        console.log(`📱 Уведомление отправлено пользователю ${chatId} (Статус: ${status})`);
    } catch (error) {
        console.error("❌ Ошибка отправки в Telegram:", error.message);
    }
};

// ======== 🛒 ORDERS (CRM & BOT) ========

app.get("/orders", (req, res) => {
    res.json(readJson(ORDERS_PATH));
});

app.post("/orders", (req, res) => {
    try {
        const orders = readJson(ORDERS_PATH);
        const products = readJson(PRODUCTS_PATH);
        const { items, total, chatId, phone, address, location, customerName } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "Корзина пуста" });
        }

        // Обогащаем товары данными из базы
        const enrichedItems = items.map(item => {
            const found = products.find(p => p.id === item.id);
            return {
                id: item.id,
                name: found ? found.name : item.name,
                price: found ? found.price : item.price,
                quantity: item.quantity || 1
            };
        });

        const newOrder = {
            id: Date.now(),
            chatId: chatId || null,
            customerName: customerName || "Клиент ТГ",
            phone: phone || "Не указан",
            address: address || "Самовывоз/Геолокация",
            location: location || null, // {lat, lng}
            items: enrichedItems,
            total: total || 0,
            status: "new",
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        saveJson(ORDERS_PATH, orders);
        
        console.log("🛍️ Новый заказ получен:", newOrder.id);
        res.status(201).json(newOrder);
    } catch (error) {
        res.status(500).json({ message: "Ошибка при создании заказа" });
    }
});

// Обновление заказа и статуса (Канбан)
app.put("/orders/:id", async (req, res) => {
    try {
        const orders = readJson(ORDERS_PATH);
        const id = parseInt(req.params.id);
        const idx = orders.findIndex(o => o.id === id);

        if (idx === -1) return res.status(404).json({ message: "Заказ не найден" });

        const oldStatus = orders[idx].status;
        const newStatus = req.body.status;

        // Обновляем данные
        orders[idx] = { 
            ...orders[idx], 
            ...req.body, 
            id: orders[idx].id, 
            updatedAt: new Date().toISOString() 
        };

        saveJson(ORDERS_PATH, orders);

        // Если статус изменился, отправляем сообщение в ТГ
        if (newStatus && newStatus !== oldStatus) {
            await sendTelegramNotification(orders[idx].chatId, newStatus);
        }

        res.json(orders[idx]);
    } catch (error) {
        res.status(500).json({ message: "Ошибка при обновлении заказа" });
    }
});

// ======== 📦 PRODUCTS ========

app.get("/api/products", (req, res) => res.json(readJson(PRODUCTS_PATH)));
app.get("/products", (req, res) => res.json(readJson(PRODUCTS_PATH)));

app.post("/api/products", (req, res) => {
    const products = readJson(PRODUCTS_PATH);
    const newProduct = { ...req.body, id: req.body.id || Date.now() };
    products.push(newProduct);
    saveJson(PRODUCTS_PATH, products);
    res.json({ message: "✅ Продукт добавлен!", product: newProduct });
});

app.put("/api/products/:id", (req, res) => {
    const products = readJson(PRODUCTS_PATH);
    const id = req.params.id;
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return res.status(404).json({ message: "Продукт не найден" });
    
    products[idx] = { ...products[idx], ...req.body, id: products[idx].id };
    saveJson(PRODUCTS_PATH, products);
    res.json(products[idx]);
});

app.delete("/api/products/:id", (req, res) => {
    const products = readJson(PRODUCTS_PATH);
    const filtered = products.filter(p => String(p.id) !== String(req.params.id));
    saveJson(PRODUCTS_PATH, filtered);
    res.json({ message: "🗑️ Удалено" });
});

// ======== 👥 USERS ========

app.post("/login", (req, res) => {
    const { login, password } = req.body;
    const users = readJson(USERS_PATH);
    const user = users.find(u => u.login === login && u.password === password);
    if (user) {
        res.json({ success: true, user });
    } else {
        res.status(401).json({ success: false, message: "Ошибка входа" });
    }
});

app.get("/users", (req, res) => res.json(readJson(USERS_PATH)));
app.post("/users", (req, res) => {
    const users = readJson(USERS_PATH);
    users.push(req.body);
    saveJson(USERS_PATH, users);
    res.json({ success: true });
});

// ======== 📊 STATS ========

app.get("/api/stats", (req, res) => {
    const products = readJson(PRODUCTS_PATH);
    const orders = readJson(ORDERS_PATH);
    const users = readJson(USERS_PATH);

    res.json({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: users.length,
        totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
        orderStatuses: {
            new: orders.filter(o => o.status === "new").length,
            cooking: orders.filter(o => o.status === "cooking").length,
            inProgress: orders.filter(o => o.status === "inProgress").length, // Добавили эту строку
            ready: orders.filter(o => o.status === "ready").length,
            done: orders.filter(o => o.status === "done").length,
        }
    });
});

// ======== START ========
app.listen(PORT, () => {
    console.log(`
    🚀 СЕРВЕР ЗАПУЩЕН
    🔗 URL: http://localhost:${PORT}
    📡 Статусы Telegram: ВКЛЮЧЕНЫ
    `);
});