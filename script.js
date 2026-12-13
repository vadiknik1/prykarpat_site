// База даних тарифів підприємства
const materialsData = [
    { id: 1, name: 'Макулатура (гофрокартон МС-5Б)', category: 'paper', catLabel: 'Макулатура', basePrice: 4.50, req: 'Сухий, без сторонніх домішок' },
    { id: 2, name: 'Папір офісний білий (МС-1А)', category: 'paper', catLabel: 'Макулатура', basePrice: 6.00, req: 'Без файлів та металевих скоб' },
    { id: 3, name: 'Книги, газети, архіви (МС-7Б)', category: 'paper', catLabel: 'Макулатура', basePrice: 3.80, req: 'Без твердих пластикових обкладинок' },
    { id: 4, name: 'ПЕТ-пляшка (прозора / блакитна)', category: 'plastic', catLabel: 'Полімери', basePrice: 8.50, req: 'Спресована, без кришок' },
    { id: 5, name: 'Стрейч-плівка прозора', category: 'plastic', catLabel: 'Полімери', basePrice: 12.00, req: 'Чиста, без скотчу та етикеток' },
    { id: 6, name: 'Каністри та флакони HDPE', category: 'plastic', catLabel: 'Полімери', basePrice: 10.50, req: 'Без залишків хімії та мастил' },
    { id: 7, name: 'Склобій тарний (мікс)', category: 'other', catLabel: 'Скло та метал', basePrice: 2.20, req: 'Без кераміки, каміння та армованого скла' },
    { id: 8, name: 'Алюмінієва банка', category: 'other', catLabel: 'Скло та метал', basePrice: 38.00, req: 'Спресована, без рідини всередині' }
];

// 1. Рендер та фільтрація таблиці тарифів
const priceTableBody = document.getElementById('priceTableBody');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.tab-btn');
let currentCategory = 'all';

function renderPriceTable() {
    const query = searchInput.value.toLowerCase().trim();
    const filtered = materialsData.filter(item => {
        const matchesCat = currentCategory === 'all' || item.category === currentCategory;
        const matchesSearch = item.name.toLowerCase().includes(query);
        return matchesCat && matchesSearch;
    });

    priceTableBody.innerHTML = filtered.map(item => `
        <tr>
            <td><strong>${item.name}</strong></td>
            <td>${item.catLabel}</td>
            <td>${item.basePrice.toFixed(2)} грн</td>
            <td class="price-highlight">${(item.basePrice * 1.1).toFixed(2)} грн</td>
            <td>${item.req}</td>
        </tr>
    `).join('');
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        renderPriceTable();
    });
});

searchInput.addEventListener('input', renderPriceTable);

// 2. Мульти-калькулятор партії
const calcMaterialSelect = document.getElementById('calcMaterial');
const calcWeightInput = document.getElementById('calcWeight');
const addToBatchBtn = document.getElementById('addToBatchBtn');
const clearBatchBtn = document.getElementById('clearBatchBtn');
const batchListContainer = document.getElementById('batchList');
const totalWeightEl = document.getElementById('totalWeight');
const tariffTypeEl = document.getElementById('tariffType');
const totalSumEl = document.getElementById('totalSum');
const transferToOrderBtn = document.getElementById('transferToOrderBtn');

let batchItems = [];

// Заповнюємо select з масиву матеріалів
materialsData.forEach(item => {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${item.name} — ${item.basePrice.toFixed(2)} грн/кг`;
    calcMaterialSelect.appendChild(opt);
});

function updateBatchUI() {
    if (batchItems.length === 0) {
        batchListContainer.innerHTML = '<p class="empty-note">Список порожній. Додайте сировину зліва для розрахунку.</p>';
        totalWeightEl.textContent = '0 кг';
        tariffTypeEl.textContent = 'Базовий';
        tariffTypeEl.className = 'tag';
        totalSumEl.textContent = '0.00 грн';
        transferToOrderBtn.disabled = true;
        return;
    }

    const totalWeight = batchItems.reduce((sum, item) => sum + item.weight, 0);
    const isWholesale = totalWeight >= 500;
    const multiplier = isWholesale ? 1.1 : 1.0;

    let totalCost = 0;
    batchListContainer.innerHTML = batchItems.map((item, index) => {
        const itemCost = item.basePrice * multiplier * item.weight;
        totalCost += itemCost;
        return `
            <div class="batch-item">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>${item.weight} кг × ${(item.basePrice * multiplier).toFixed(2)} грн = ${itemCost.toFixed(2)} грн</small>
                </div>
                <button type="button" class="batch-remove" onclick="removeBatchItem(${index})" title="Видалити">✕</button>
            </div>
        `;
    }).join('');

    totalWeightEl.textContent = `${totalWeight} кг`;
    tariffTypeEl.textContent = isWholesale ? 'Оптовий (+10%)' : 'Базовий (до 500 кг)';
    tariffTypeEl.className = isWholesale ? 'tag tag-wholesale' : 'tag';
    totalSumEl.textContent = `${totalCost.toFixed(2)} грн`;
    transferToOrderBtn.disabled = false;
}

window.removeBatchItem = function(index) {
    batchItems.splice(index, 1);
    updateBatchUI();
};

addToBatchBtn.addEventListener('click', () => {
    const matId = parseInt(calcMaterialSelect.value);
    const weight = parseFloat(calcWeightInput.value);

    if (isNaN(weight) || weight <= 0) {
        alert('Введіть коректну вагу в кілограмах.');
        return;
    }

    const material = materialsData.find(m => m.id === matId);
    const existing = batchItems.find(b => b.id === matId);

    if (existing) {
        existing.weight += weight;
    } else {
        batchItems.push({
            id: material.id,
            name: material.name,
            basePrice: material.basePrice,
            weight: weight
        });
    }

    updateBatchUI();
});

clearBatchBtn.addEventListener('click', () => {
    batchItems = [];
    updateBatchUI();
});

// Перенесення сформованої партії у форму замовлення
transferToOrderBtn.addEventListener('click', () => {
    const lines = batchItems.map(i => `- ${i.name}: ${i.weight} кг`);
    const summaryText = `Сформована партія:\n${lines.join('\n')}\nЗагальна вага: ${totalWeightEl.textContent} | Орієнтовна сума: ${totalSumEl.textContent}`;
    document.getElementById('orderDetails').value = summaryText;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
});

// 3. Журнал заявок (localStorage + зміна статусу + експорт у CSV)
const orderForm = document.getElementById('orderForm');
const orderStatus = document.getElementById('orderStatus');
const ordersJournal = document.getElementById('ordersJournal');
const exportCsvBtn = document.getElementById('exportCsvBtn');

function getOrders() {
    return JSON.parse(localStorage.getItem('pvr_orders_v2')) || [];
}

function saveOrders(orders) {
    localStorage.setItem('pvr_orders_v2', JSON.stringify(orders));
}

function renderOrdersJournal() {
    const orders = getOrders();
    if (orders.length === 0) {
        ordersJournal.innerHTML = '<p class="empty-note">Зареєстрованих заявок поки немає.</p>';
        return;
    }

    ordersJournal.innerHTML = orders.map(order => `
        <div class="journal-card ${order.status === 'Виконано' ? 'done' : ''}">
            <div class="journal-top">
                <strong>Заявка #${order.id} (${order.clientType})</strong>
                <span class="tag">${order.status}</span>
            </div>
            <div><strong>Клієнт:</strong> ${order.name} | ${order.phone}</div>
            <div><strong>Адреса:</strong> ${order.address}</div>
            <div style="margin-top:4px; white-space: pre-line;">${order.details}</div>
            <div class="journal-actions">
                <button type="button" class="btn-xs" onclick="toggleOrderStatus(${order.id})">
                    ${order.status === 'Нова' ? 'Позначити виконаною' : 'Повернути в роботу'}
                </button>
                <button type="button" class="btn-xs" style="color:#dc2626;" onclick="deleteOrder(${order.id})">Видалити</button>
            </div>
        </div>
    `).join('');
}

window.toggleOrderStatus = function(id) {
    const orders = getOrders();
    const target = orders.find(o => o.id === id);
    if (target) {
        target.status = target.status === 'Нова' ? 'Виконано' : 'Нова';
        saveOrders(orders);
        renderOrdersJournal();
    }
};

window.deleteOrder = function(id) {
    const orders = getOrders().filter(o => o.id !== id);
    saveOrders(orders);
    renderOrdersJournal();
};

orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newOrder = {
        id: Math.floor(10000 + Math.random() * 90000),
        date: new Date().toLocaleString('uk-UA'),
        clientType: document.getElementById('clientType').value,
        name: document.getElementById('clientName').value.trim(),
        phone: document.getElementById('clientPhone').value.trim(),
        address: document.getElementById('clientAddress').value.trim(),
        details: document.getElementById('orderDetails').value.trim(),
        status: 'Нова'
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);

    orderStatus.textContent = `Заявку #${newOrder.id} зареєстровано в системі.`;
    orderForm.reset();
    renderOrdersJournal();
});

// Експорт журналу заявок у CSV для Excel
exportCsvBtn.addEventListener('click', () => {
    const orders = getOrders();
    if (orders.length === 0) {
        alert('Немає заявок для експорту.');
        return;
    }

    const headers = ['ID;Дата;Тип клієнта;Клієнт;Телефон;Адреса;Опис партії;Статус'];
    const rows = orders.map(o =>
        `${o.id};"${o.date}";"${o.clientType}";"${o.name}";"${o.phone}";"${o.address}";"${o.details.replace(/\n/g, ' ')}";"${o.status}"`
    );

    const csvContent = '\uFEFF' + headers.concat(rows).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `zayavky_pvr_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
});

// Ініціалізація при старті
renderPriceTable();
renderOrdersJournal();