const parallaxEls = document.querySelectorAll('[data-speed]');
const modelWrap = document.getElementById('model-wrap');
const burgerModel = document.getElementById('burger-3d');

// 1. Параллакс при вертикальной прокрутке страницы
const heroSection = document.getElementById('hero');

window.addEventListener('scroll', function () {
    const scrollY = window.scrollY;
    const hideHero = scrollY > window.innerHeight * 1.15;

    // Скрываем первый слой, когда он уже полностью перекрыт, чтобы не просвечивал в меню
    if (heroSection) {
        heroSection.style.visibility = hideHero ? 'hidden' : 'visible';
    }

    if (hideHero) return; // Не тратим ресурсы ноута на анимацию скрытого бургера

    parallaxEls.forEach(function (el) {
        const speed = parseFloat(el.dataset.speed);
        el.style.transform = `translateY(${scrollY * speed}px)`;
    });

    if (modelWrap) {
        modelWrap.style.transform = `translateY(${scrollY * 0.14}px) scale(${1 - scrollY * 0.00025})`;
    }
    if (heroSection) {
        heroSection.style.visibility = hideHero ? 'hidden' : 'visible';
        if (burgerModel) {
            hideHero ? burgerModel.pause() : burgerModel.play();
        }
    }
});

// 3. Плавное появление секций при прокрутке (IntersectionObserver)
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.15 });

revealEls.forEach(function (el) {
    revealObserver.observe(el);
});

// 2. Плавное и отзывчивое вращение мышью/пальцем без ограничения дистанции курсора
if (modelWrap && burgerModel) {
    let isDragging = false;
    let startX = 0;
    let currentAngle = 0;
    let targetAngle = 0;

    const maxAngle = 32; // Максимальный угол поворота (в градусах)

    function onStart(clientX) {
        isDragging = true;
        startX = clientX;
        burgerModel.removeAttribute('auto-rotate'); // Паузим автовращение только на время удержания
    }

    function onMove(clientX) {
        if (!isDragging) return;
        const deltaX = clientX - startX;
        // Быстрый отклик в начале, но плавное ограничение до ±32° при большом уводе курсора
        targetAngle = maxAngle * Math.tanh(deltaX / 160);
    }

    function onEnd() {
        if (!isDragging) return;
        isDragging = false;
        targetAngle = 0; // Плавно возвращаем к центру после отпускания
        burgerModel.setAttribute('auto-rotate', ''); // Снова запускаем медленное вращение
    }

    // События мыши (слушаем window, чтобы можно было увести курсор на любое расстояние)
    modelWrap.addEventListener('mousedown', (e) => onStart(e.clientX));
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onEnd);

    // События касания для телефонов
    modelWrap.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    window.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    window.addEventListener('touchend', onEnd);

    // Плавная анимация угла (60 FPS)
    function animateOrbit() {
        currentAngle += (targetAngle - currentAngle) * 0.14;
        if (Math.abs(currentAngle) > 0.01 || isDragging) {
            burgerModel.setAttribute('camera-orbit', `${currentAngle.toFixed(2)}deg 76deg 105%`);
        }
        requestAnimationFrame(animateOrbit);
    }
    animateOrbit();
}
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
