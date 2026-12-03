const burgerModel = document.getElementById('burger-3d');
const heroSection = document.getElementById('hero');

// 1. Останавливаем 3D-рендер бургера, когда пользователь пролистал первый экран
if (heroSection && burgerModel) {
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                burgerModel.play();
            } else {
                burgerModel.pause();
            }
        });
    }, { threshold: 0.05 });

    heroObserver.observe(heroSection);
}

// 2. Плавное появление секций (срабатывает один раз и отключается, не грузит память)
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // Перестаём следить после появления
        }
    });
}, { threshold: 0.1 });

revealEls.forEach(el => revealObserver.observe(el));

// 4. База блюд «Лаванда Гриль» и логика интерактивного меню + корзины
const menuItems = [
    { id: 1, category: 'burgers', title: 'Классика Лаванда', weight: '340 г', price: 460, desc: 'Мраморная котлета, чеддер, маринованный красный лук, салат ромэн и лавандово-смородиновый демиглас.', img: 'img/lavender_burger.jpg' },
    { id: 2, category: 'burgers', title: 'Двойной Смэш', weight: '390 г', price: 540, desc: 'Две тонкие сочные котлеты с хрустящей корочкой, двойной чеддер, пикули и фирменный соус гриль.', img: 'img/double_smash.jpg' },
    { id: 3, category: 'burgers', title: 'Трюфельный Гриль', weight: '360 г', price: 590, desc: 'Говядина на огне, карамелизированный лук, шампиньоны гриль, сыр эмменталь и трюфельный айоли.', img: 'img/truffle_burger.jpg' },
    { id: 4, category: 'burgers', title: 'Блю Чиз & Груша', weight: '350 г', price: 560, desc: 'Сочная котлета, пряный сыр дорблю, томлёная в специях груша, руккола и бальзамический крем.', img: 'img/blue_cheese_burger.jpg' },
    { id: 5, category: 'burgers', title: 'Острый Халапеньо', weight: '355 г', price: 490, desc: 'Говяжья котлета, перчики халапеньо, хрустящий бекон, чеддер и дымный соус чипотле.', img: 'img/jalapeno_burger.jpg' },
    { id: 6, category: 'snacks', title: 'Фри с прованскими травами', weight: '180 г', price: 240, desc: 'Хрустящий картофель фри с морской солью, розмарином, тимьяном и тёртым пармезаном.', img: 'img/french_fries.jpg' },
    { id: 7, category: 'snacks', title: 'Крылышки в глазури', weight: '260 г', price: 390, desc: 'Запечённые куриные крылья в пряной ежевично-лавандовой глазури с кунжутом.', img: 'img/glazed_chicken_wings.jpg' },
    { id: 8, category: 'drinks', title: 'Лавандовый Лимонад', weight: '400 мл', price: 260, desc: 'Домашний лимонад на сиропе горной лаванды, свежевыжатом лимоне и мяте.', img: 'img/purple_limonade.jpg' },
    { id: 9, category: 'drinks', title: 'Черничный Милкшейк', weight: '350 мл', price: 310, desc: 'Густой молочный коктейль с лесной черникой, пломбиром и сливочной шапкой.', img: 'img/purple_milkshake.jpg' },
    { id: 10, category: 'sauces', title: 'Соус Лаванда BBQ', weight: '50 г', price: 80, desc: 'Авторский дымный барбекю с лёгкой цветочной нотой лаванды и чёрной смородины.', img: 'img/BBQ_sauce.jpg' },
    { id: 11, category: 'sauces', title: 'Трюфельный соус', weight: '50 г', price: 90, desc: 'Нежный сливочный айоли с маслом чёрного трюфеля — идеален к картофелю фри.', img: 'img/truffle_sauce.jpg' },
    { id: 12, category: 'sauces', title: 'Сырный соус Чеддер', weight: '50 г', price: 80, desc: 'Тёплый тягучий соус на основе выдержанного красного чеддера.', img: 'img/cheese_sauce.jpg' }
];

let cart = {}; // Храним заказ в виде { id: количество }
let currentCategory = 'all';

const menuGrid = document.getElementById('menu-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsBox = document.getElementById('cart-items');
const cartCountBadge = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');

// Отрисовка карточек меню
function renderMenu() {
    if (!menuGrid) return;
    const filtered = currentCategory === 'all'
        ? menuItems
        : menuItems.filter(item => item.category === currentCategory);

    menuGrid.innerHTML = filtered.map(item => {
        const qty = cart[item.id] || 0;
        const actionHtml = qty === 0
            ? `<button class="add-btn" onclick="changeQty(${item.id}, 1)">+ В корзину</button>`
            : `<div class="qty-control">
                   <button onclick="changeQty(${item.id}, -1)">−</button>
                   <span>${qty}</span>
                   <button onclick="changeQty(${item.id}, 1)">+</button>
               </div>`;

        return `
            <article class="menu-card">
                <div class="menu-card-img">
                    <img src="${item.img}" alt="${item.title}" loading="lazy">
                    <span class="menu-weight">${item.weight}</span>
                </div>
                <div class="menu-card-body">
                    <h3 class="menu-card-title">${item.title}</h3>
                    <p class="menu-card-desc">${item.desc}</p>
                    <div class="menu-card-foot">
                        <span class="menu-price">${item.price} ₽</span>
                        ${actionHtml}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// Изменение количества товара
window.changeQty = function (id, delta) {
    const next = (cart[id] || 0) + delta;
    if (next <= 0) {
        delete cart[id];
    } else {
        cart[id] = next;
    }
    renderMenu();
    renderCart();
};

// Отрисовка боковой корзины
function renderCart() {
    const ids = Object.keys(cart);
    let totalQty = 0;
    let totalSum = 0;

    if (ids.length === 0) {
        cartItemsBox.innerHTML = `<div class="cart-empty">Корзина пока пуста.<br>Выберите сочный бургер из меню!</div>`;
        cartCountBadge.textContent = '0';
        cartTotalEl.textContent = '0 ₽';
        return;
    }

    cartItemsBox.innerHTML = ids.map(id => {
        const item = menuItems.find(m => m.id === Number(id));
        const qty = cart[id];
        totalQty += qty;
        totalSum += item.price * qty;

        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <span>${item.price * qty} ₽ (${qty} шт.)</span>
                </div>
                <div class="qty-control">
                    <button onclick="changeQty(${item.id}, -1)">−</button>
                    <span>${qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    cartCountBadge.textContent = totalQty;
    cartTotalEl.textContent = `${totalSum} ₽`;
}

// Переключение категорий
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        renderMenu();
    });
});

// Открытие / закрытие корзины
function toggleCart(open) {
    cartDrawer.classList.toggle('open', open);
    cartOverlay.classList.toggle('open', open);
}

document.getElementById('open-cart')?.addEventListener('click', () => toggleCart(true));
document.getElementById('close-cart')?.addEventListener('click', () => toggleCart(false));
cartOverlay?.addEventListener('click', () => toggleCart(false));

// Переключатель Самовывоз / Доставка
document.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.del-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Имитация оформления заказа
document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (Object.keys(cart).length === 0) return;
    cart = {};
    renderMenu();
    renderCart();
    toggleCart(false);

    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
});

// Первый запуск отрисовки
renderMenu();
renderCart();
