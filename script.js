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

// 1.5. IntersectionObserver для бегущей ленты (.marquee-track), управляющий animation-play-state
const marqueeTracks = document.querySelectorAll('.marquee-track');
if (marqueeTracks.length > 0) {
    const marqueeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            } else {
                entry.target.style.animationPlayState = 'paused';
            }
        });
    }, { threshold: 0 });

    marqueeTracks.forEach(track => {
        marqueeObserver.observe(track);
    });
}

// 2. Инициализация Lenis (Плавный скролл) и GSAP ScrollTrigger
const lenis = new Lenis({
    duration: 1.1,
    smooth: true,
    direction: 'vertical',
    gestureDirection: 'vertical',
    smoothTouch: false
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// GSAP ScrollTrigger Анимации (Awwwards level)
gsap.registerPlugin(ScrollTrigger);

// Только для десктопов и планшетов (>= 768px)
ScrollTrigger.matchMedia({
    "(min-width: 769px)": function() {
        // 1. Hero наезжает на старте
        gsap.to('#hero', {
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                pin: true,
                pinSpacing: false
            },
            scale: 0.95,
            opacity: 0.6,
            ease: 'none'
        });

        // 2. Спецпредложения (#specials) наезжают на тёмную секцию с орбитой (.orbit-section)
        gsap.to('.orbit-section', {
            scrollTrigger: {
                trigger: '.orbit-section',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                pin: true,
                pinSpacing: false
            },
            scale: 0.95,
            opacity: 0.6,
            ease: 'none'
        });

        // 3. Параллакс декоративных звёздочек (.float-item)
        document.querySelectorAll('.float-item').forEach(star => {
            const speed = parseFloat(star.getAttribute('data-speed')) || 0.15;
            gsap.to(star, {
                scrollTrigger: {
                    trigger: '#hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                },
                y: speed * 300,
                ease: 'none'
            });
        });
    }
});

// 3. Плавное появление заголовков и карточек через GSAP ScrollTrigger (для всех экранов)
gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el,
        { opacity: 0, y: 40 },
        {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        }
    );
});

// Анимация заголовков .section-serif
gsap.utils.toArray('.section-serif').forEach(title => {
    gsap.fromTo(title,
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: title,
                start: 'top 88%',
                toggleActions: 'play none none none'
            }
        }
    );
});

// 4. База блюд «Лаванда Гриль» и логика интерактивного меню + корзины
const menuItems = [
    { id: 101, category: 'combos', isCombo: true, title: 'Лавандовый сет на двоих', weight: 'Сет', price: 1390, desc: '2 бургера «Классика Лаванда», большая порция фри с травами и 2 лавандовых лимонада.', img: 'img/combo_set.jpg' },
    { id: 102, category: 'combos', isCombo: true, title: 'Трюфельный обед', weight: 'Сет', price: 850, desc: 'Трюфельный Гриль + трюфельный соус + черничный милкшейк по специальной цене.', img: 'img/combo_set.jpg' },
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
        ? menuItems.filter(item => !item.isCombo)
        : menuItems.filter(item => item.category === currentCategory && !item.isCombo);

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

    // Пружинистая анимация кнопки корзины при добавлении товара
    if (delta > 0) {
        const cartBtn = document.getElementById('open-cart');
        if (cartBtn) {
            cartBtn.classList.remove('bounce');
            void cartBtn.offsetWidth; // trigger reflow
            cartBtn.classList.add('bounce');
            if (!cartBtn.dataset.bound) {
                cartBtn.dataset.bound = 'true';
                cartBtn.addEventListener('animationend', () => {
                    cartBtn.classList.remove('bounce');
                });
            }
        }
    }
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

// Первый запуск отрисовки меню и корзины
renderMenu();
renderCart();

// Добавление комбо-сетов или спецпредложений в корзину
window.addComboSet = function (title, price) {
    // Используем спец ID для комбо сетов, чтобы они уникально добавлялись в корзину
    const comboId = 'combo_' + title.toLowerCase().replace(/[^a-zа-я0-9]/g, '_');
    
    // Если товара еще нет в menuItems, временно зарегистрируем его для рендеринга в корзине
    if (!menuItems.some(m => m.id === comboId)) {
        menuItems.push({
            id: comboId,
            category: 'combos',
            title: title,
            weight: 'Спецпредложение',
            price: price,
            desc: 'Фирменный акционный сет от Лаванда Гриль',
            img: 'img/combo_set.jpg'
        });
    }

    changeQty(comboId, 1);
};
// 3D-наклон для карточек спецпредложений и комбо (.special-card) под курсором мыши
const specialsGrid = document.querySelector('.specials-grid');
if (specialsGrid) {
    specialsGrid.addEventListener('mousemove', (e) => {
        if (!window.matchMedia('(hover: hover)').matches) return;
        const card = e.target.closest('.special-card');
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = -((y - centerY) / centerY) * 5;
        const rotateY = ((x - centerX) / centerX) * 5;

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        card.style.transition = 'transform 0.05s ease-out, box-shadow 0.25s ease';
    });

    specialsGrid.addEventListener('mouseleave', (e) => {
        if (!window.matchMedia('(hover: hover)').matches) return;
        const card = e.target.closest('.special-card');
        if (!card) return;

        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        card.style.transition = 'transform 0.4s ease, box-shadow 0.25s ease';
    }, true);
}

// Делегирование событий для 3D-наклона карточек меню (.menu-card) под курсором мыши
if (menuGrid) {
    menuGrid.addEventListener('mousemove', (e) => {
        if (!window.matchMedia('(hover: hover)').matches) return;
        const card = e.target.closest('.menu-card');
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within card
        const y = e.clientY - rect.top;  // y position within card

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = -((y - centerY) / centerY) * 5; // макс 5 градусов
        const rotateY = ((x - centerX) / centerX) * 5;   // макс 5 градусов

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        card.style.transition = 'transform 0.05s ease-out, box-shadow 0.25s ease';
    });

    menuGrid.addEventListener('mouseleave', (e) => {
        if (!window.matchMedia('(hover: hover)').matches) return;
        const card = e.target.closest('.menu-card');
        if (!card) return;

        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        card.style.transition = 'transform 0.4s ease, box-shadow 0.25s ease';
    }, true);
}

// 5. Плавная прокрутка для всех якорных ссылок (href^="#") через Lenis или нативный fallback
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        const href = this.getAttribute('href');

        // Обработка клика на логотип или ссылку "#" (в самый верх)
        if (href === '#') {
            if (typeof lenis !== 'undefined' && window.innerWidth >= 768) {
                lenis.scrollTo(0, { duration: 1.2 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }

        const target = document.querySelector(href);
        if (target) {
            // Если экран меньше 768px или Lenis не используется / выключен
            if (window.innerWidth < 768 || typeof lenis === 'undefined') {
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - 72;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            } else {
                // Плавный скролл через Lenis с учетом высоты шапки (offset: -72)
                lenis.scrollTo(target, {
                    offset: -72,
                    duration: 1.2
                });
            }
        }
    });
});
