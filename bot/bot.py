import requests
import logging
from telegram import (
    Update, InlineKeyboardButton, InlineKeyboardMarkup, 
    ReplyKeyboardMarkup, KeyboardButton, ReplyKeyboardRemove
)
from telegram.ext import (
    ApplicationBuilder, CommandHandler, CallbackQueryHandler, 
    ContextTypes, MessageHandler, filters
)

# ================= CONFIG =================
TOKEN = "8242357785:AAFQwK7NI8S3m2oo60Zg86YaQMhgGZ0WhUY"
ADMIN_CHAT_ID = 5981559628
API_URL = "http://localhost:3000"

STATUS_EMOJI = {
    "new": "⏳ Новый", "cooking": "👨‍🍳 Готовится", 
    "ready": "📦 Готов", "done": "✅ Завершен", "cancelled": "❌ Отменен"
}

logging.basicConfig(level=logging.INFO)

# ================= HELPERS =================
async def clear_chat(context, chat_id):
    """Удаляет сообщения из истории, чтобы чат был чистым"""
    if "history" in context.user_data:
        for mid in context.user_data["history"]:
            try: await context.bot.delete_message(chat_id, mid)
            except: pass
        context.user_data["history"] = []

def track_msg(context, mid):
    context.user_data.setdefault("history", []).append(mid)

def get_api(path):
    try:
        r = requests.get(f"{API_URL}/{path}", timeout=5)
        return r.json() if r.status_code == 200 else []
    except: return []

# ================= JOBS (AUTO UPDATE) =================
async def check_status_job(context: ContextTypes.DEFAULT_TYPE):
    job = context.job
    orders = get_api("orders")
    order = next((o for o in orders if o['id'] == job.data['oid']), None)
    
    if order and order['status'] != job.data['status']:
        job.data['status'] = order['status']
        emoji = STATUS_EMOJI.get(order['status'], "❓")
        text = f"🔔 *Обновление заказа!*\n\n📦 Номер: `#{str(order['id'])[-4:]}`\n📊 Статус: *{emoji}*"
        try:
            await context.bot.edit_message_text(
                chat_id=job.chat_id, 
                message_id=job.data['mid'], 
                text=text, 
                parse_mode="Markdown"
            )
        except: pass
        if order['status'] in ['done', 'cancelled']: job.schedule_removal()

# ================= КЛАВИАТУРЫ =================
def main_menu_kb():
    return ReplyKeyboardMarkup([
        ["🍔 Меню"], 
        ["🛒 Корзина", "📜 Мои заказы"]
    ], resize_keyboard=True)

def cart_keyboard(cart):
    buttons = []
    for item in cart:
        buttons.append([
            InlineKeyboardButton("➖", callback_data=f"min_{item['id']}"),
            InlineKeyboardButton(f"{item['name']} ({item['quantity']}шт)", callback_data="none"),
            InlineKeyboardButton("➕", callback_data=f"pls_{item['id']}"),
        ])
    if cart:
        buttons.append([InlineKeyboardButton("🗑 Очистить корзину", callback_data="clear_cart")])
        buttons.append([InlineKeyboardButton("✅ Оформить заказ", callback_data="checkout")])
    return InlineKeyboardMarkup(buttons)

# ================= HANDLERS =================
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    context.user_data["cart"] = []
    welcome_text = (
        "👋 *Добро пожаловать в FastBite!*\n\n"
        "Мы рады видеть вас! Здесь вы можете заказать самую свежую и вкусную еду "
        "с быстрой доставкой прямо к вашему порогу.\n\n"
        "👇 *Используйте меню ниже, чтобы начать:* "
    )
    await update.message.reply_text(welcome_text, reply_markup=main_menu_kb(), parse_mode="Markdown")

async def show_menu(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await clear_chat(context, update.effective_chat.id)
    products = get_api("products")
    if not products:
        msg = await update.effective_chat.send_message("❌ Меню временно пусто.")
        track_msg(context, msg.message_id)
        return

    cats = sorted(list(set(p.get("category", "Меню") for p in products)))
    kb = InlineKeyboardMarkup([[InlineKeyboardButton(c, callback_data=f"cat_{c}")] for c in cats])
    msg = await update.effective_chat.send_message("📂 *Выберите категорию:*", reply_markup=kb, parse_mode="Markdown")
    track_msg(context, msg.message_id)

async def show_cat(query, context, cat_name):
    await clear_chat(context, query.message.chat_id)
    prods = [p for p in get_api("products") if p.get("category") == cat_name]
    
    for p in prods:
        text = f"*{p['name']}*\n📝 {p.get('description', '')}\n💰 Цена: *{p['price']} сум*"
        kb = InlineKeyboardMarkup([[InlineKeyboardButton(f"📥 В корзину", callback_data=f"add_{p['id']}")]])
        
        # Попытка отправить фото
        photo = p.get("imageUrl")
        if photo and photo.startswith("http") and "localhost" not in photo:
            try:
                m = await query.message.reply_photo(photo=photo, caption=text, reply_markup=kb, parse_mode="Markdown")
                track_msg(context, m.message_id)
                continue
            except: pass
        
        m = await query.message.reply_text(text, reply_markup=kb, parse_mode="Markdown")
        track_msg(context, m.message_id)
    
    back_msg = await query.message.reply_text("Нажмите кнопку ниже для возврата:", 
                                            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("⬅️ Назад к категориям", callback_data="back")]]))
    track_msg(context, back_msg.message_id)

async def callback_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    data = query.data
    cart = context.user_data.setdefault("cart", [])

    if data == "back":
        await show_menu(update, context)
    
    elif data.startswith("cat_"):
        await show_cat(query, context, data.split("_", 1)[1])

    elif data.startswith("add_"):
        pid = data.split("_")[1]
        p = next((x for x in get_api("products") if str(x['id']) == pid), None)
        if p:
            item = next((i for i in cart if str(i['id']) == str(p['id'])), None)
            if item: item['quantity'] += 1
            else: cart.append({"id": p['id'], "name": p['name'], "price": p['price'], "quantity": 1})
            await query.answer(f"✅ {p['name']} добавлен!")

    elif data.startswith(("pls_", "min_")):
        pid = data.split("_")[1]
        for i in cart:
            if str(i['id']) == pid:
                i['quantity'] += 1 if "pls" in data else -1
        context.user_data["cart"] = [i for i in cart if i['quantity'] > 0]
        await refresh_cart_msg(query, context)

    elif data == "clear_cart":
        context.user_data["cart"] = []
        await query.edit_message_text("🗑 Корзина очищена", reply_markup=None)

    elif data == "checkout":
        await clear_chat(context, update.effective_chat.id)
        kb = ReplyKeyboardMarkup([[KeyboardButton("📱 Отправить номер телефона", request_contact=True)]], 
                                resize_keyboard=True, one_time_keyboard=True)
        await context.bot.send_message(update.effective_chat.id, "Для оформления заказа нам нужен ваш номер:", reply_markup=kb)

async def refresh_cart_msg(query, context):
    cart = context.user_data.get("cart", [])
    if not cart:
        await query.edit_message_text("🛒 Ваша корзина пуста")
        return
    
    total = sum(i['price'] * i['quantity'] for i in cart)
    text = "🛒 *Ваша корзина:*\n\n"
    for i in cart:
        text += f"• {i['name']} x{i['quantity']} = {i['price']*i['quantity']} сум\n"
    text += f"\n💰 Итого: *{total} сум*"
    
    try:
        await query.edit_message_text(text, reply_markup=cart_keyboard(cart), parse_mode="Markdown")
    except: pass

async def text_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    txt = update.message.text
    if txt == "🍔 Меню":
        await show_menu(update, context)
    elif txt == "🛒 Корзина":
        cart = context.user_data.get("cart", [])
        if not cart:
            await update.message.reply_text("🛒 Ваша корзина пока пуста.")
        else:
            total = sum(i['price'] * i['quantity'] for i in cart)
            text = "🛒 *Ваша корзина:*\n\n"
            for i in cart:
                text += f"• {i['name']} x{i['quantity']} = {i['price']*i['quantity']} сум\n"
            text += f"\n💰 Итого: *{total} сум*"
            await update.message.reply_text(text, reply_markup=cart_keyboard(cart), parse_mode="Markdown")
            
    elif txt == "📜 Мои заказы":
        await show_my_orders(update, context)
    
    elif txt == "⌨️ Ввести вручную":
        context.user_data["step"] = "addr"
        await update.message.reply_text("📍 Пожалуйста, введите ваш адрес доставки:", reply_markup=ReplyKeyboardRemove())
        
    elif context.user_data.get("step") == "addr":
        context.user_data["addr"] = txt
        context.user_data["step"] = None
        await finish_order(update, context)

async def show_my_orders(update: Update, context: ContextTypes.DEFAULT_TYPE):
    uid = update.effective_chat.id
    all_orders = get_api("orders")
    orders = [o for o in all_orders if str(o.get('chatId')) == str(uid)][-3:]
    
    if not orders:
        await update.message.reply_text("📜 У вас пока нет активных заказов.")
        return

    text = "📜 *История ваших заказов:*\n\n"
    for o in orders:
        emoji = STATUS_EMOJI.get(o['status'], "В процессе")
        text += f"🔹 Заказ `#{str(o['id'])[-4:]}` — {emoji}\n"
    
    msg = await update.message.reply_text(text, parse_mode="Markdown")

    # Запускаем авто-обновление для последнего заказа
    last = orders[-1]
    if last['status'] not in ['done', 'cancelled']:
        context.job_queue.run_repeating(
            check_status_job, interval=15, chat_id=uid,
            data={"oid": last['id'], "status": last['status'], "mid": msg.message_id}
        )

async def contact_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    context.user_data["phone"] = update.message.contact.phone_number
    kb = ReplyKeyboardMarkup([
        [KeyboardButton("📍 Отправить локацию", request_location=True)],
        [KeyboardButton("⌨️ Ввести вручную")]
    ], resize_keyboard=True, one_time_keyboard=True)
    await update.message.reply_text("Отлично! Теперь укажите адрес доставки:", reply_markup=kb)

async def location_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    loc = update.message.location
    context.user_data["location"] = {"lat": loc.latitude, "lng": loc.longitude}
    context.user_data["addr"] = "Отправлена геолокация"
    await finish_order(update, context)

async def finish_order(update: Update, context: ContextTypes.DEFAULT_TYPE):
    cart = context.user_data.get("cart", [])
    if not cart: return

    total = sum(i['price'] * i['quantity'] for i in cart)
    order_data = {
        "chatId": update.effective_chat.id,
        "phone": context.user_data.get("phone"),
        "address": context.user_data.get("addr"),
        "location": context.user_data.get("location"),
        "total": total,
        "items": cart
    }
    
    try:
        res = requests.post(f"{API_URL}/orders", json=order_data, timeout=5)
        if res.status_code in [200, 201]:
            await update.message.reply_text(
                "🎉 *Заказ успешно оформлен!*\nНаш менеджер свяжется с вами в ближайшее время.",
                reply_markup=main_menu_kb(), parse_mode="Markdown"
            )
            context.user_data["cart"] = []
            context.user_data["location"] = None
        else:
            await update.message.reply_text("❌ Ошибка при отправке заказа.")
    except:
        await update.message.reply_text("📡 Сервер недоступен.")

# ================= MAIN =================
if __name__ == '__main__':
    app = ApplicationBuilder().token(TOKEN).build()
    
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CallbackQueryHandler(callback_handler))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, text_handler))
    app.add_handler(MessageHandler(filters.CONTACT, contact_handler))
    app.add_handler(MessageHandler(filters.LOCATION, location_handler))
    
    print("✅ Бот FastBite запущен!")
    app.run_polling()