// ===== STATE =====
let cart = [];
let purchaseHistory = [];

// ===== MOCK DATA =====
const mockResults = [
    {
        id: 1,
        supplier: 'Auto Peças Brasil',
        part: 'Pastilha de Freio Dianteira',
        quantity: 4,
        unit: 'un',
        price: 89.90,
        brand: 'Bosch'
    },
    {
        id: 2,
        supplier: 'Peças Express',
        part: 'Pastilha de Freio Dianteira',
        quantity: 4,
        unit: 'un',
        price: 95.50,
        brand: 'TRW'
    },
    {
        id: 3,
        supplier: 'Central Auto Peças',
        part: 'Pastilha de Freio Dianteira',
        quantity: 4,
        unit: 'un',
        price: 78.00,
        brand: 'Cobreq'
    }
];

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    // Search form
    document.getElementById('search-form').addEventListener('submit', handleSearch);
    // Render history with initial mock
    renderHistory();
    renderXMLs();
});

// ===== LOGIN =====
function handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-login');
    btn.textContent = 'Entrando...';
    btn.disabled = true;

    setTimeout(() => {
        document.getElementById('page-login').classList.remove('active');
        document.getElementById('app-shell').classList.add('active');
        btn.textContent = 'Entrar';
        btn.disabled = false;
    }, 800);
}

function togglePassword() {
    const inp = document.getElementById('login-password');
    inp.type = inp.type === 'password' ? 'text' : 'password';
}

function logout(e) {
    e.preventDefault();
    document.getElementById('app-shell').classList.remove('active');
    document.getElementById('page-login').classList.add('active');
    document.getElementById('login-form').reset();
    // Reset state
    cart = [];
    document.getElementById('search-placa').value = '';
    document.getElementById('search-desc').value = '';
    document.getElementById('search-ref').value = '';
    document.getElementById('search-empty').style.display = '';
    document.getElementById('search-results').style.display = 'none';
}

// ===== NAVIGATION =====
function navigateTo(page, e) {
    if (e) e.preventDefault();

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Show page
    document.querySelectorAll('.app-page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${page}`);
    if (target) target.classList.add('active');

    // Refresh cart when navigating to it
    if (page === 'carrinho') renderCart();
    if (page === 'historico') renderHistory();
    if (page === 'xmls') renderXMLs();
}

// ===== SEARCH =====
function handleSearch(e) {
    e.preventDefault();
    const placa = document.getElementById('search-placa').value.trim();
    const desc = document.getElementById('search-desc').value.trim();
    const ref = document.getElementById('search-ref').value.trim();

    if (!placa && !desc && !ref) {
        showToast('Atenção', 'Preencha pelo menos um campo para buscar.');
        return;
    }

    // Show loading state
    const btn = document.getElementById('btn-search');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin"><circle cx="12" cy="12" r="10"/></svg> Buscando...`;
    btn.disabled = true;

    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.disabled = false;
        displayResults(mockResults);
    }, 1000);
}

function displayResults(results) {
    document.getElementById('search-empty').style.display = 'none';
    const container = document.getElementById('search-results');
    container.style.display = 'block';
    document.getElementById('results-count').textContent = `${results.length} resultado(s) encontrado(s)`;

    const list = document.getElementById('results-list');
    list.innerHTML = results.map((r, i) => `
        <div class="result-card" style="animation-delay: ${i * 0.1}s">
            <div class="result-header">
                <div class="supplier-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                </div>
                <h4>Fornecedor ${i + 1} — ${r.supplier}</h4>
            </div>
            <div class="result-body">
                <div class="result-info">
                    <div class="result-row">
                        <span class="label">Peça</span>
                        <span class="value">${r.part}</span>
                    </div>
                    <div class="result-row">
                        <span class="label">Quantidade</span>
                        <span class="value">${r.quantity} ${r.unit}</span>
                    </div>
                    <div class="result-row">
                        <span class="label">Valor Unitário</span>
                        <span class="value">R$ ${r.price.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="result-row">
                        <span class="label">Marca</span>
                        <span class="value">${r.brand}</span>
                    </div>
                </div>
            </div>
            <div class="result-footer">
                <div>
                    <div class="result-total-label">Valor Total</div>
                    <div class="result-total-value">R$ ${(r.price * r.quantity).toFixed(2).replace('.', ',')}</div>
                </div>
                <button class="btn-select" onclick="addToCart(${r.id})">Selecionar</button>
            </div>
        </div>
    `).join('');
}

// ===== CART =====
function addToCart(id) {
    const item = mockResults.find(r => r.id === id);
    if (!item) return;

    // Check if already in cart
    const existing = cart.find(c => c.id === id);
    if (existing) {
        showToast('Já no carrinho', `${item.part} de ${item.supplier} já foi adicionada.`);
        return;
    }

    cart.push({ ...item });
    showToast('Peça adicionada ao carrinho', `${item.part} — ${item.supplier}`);
}

function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-container');
    const emptyEl = document.getElementById('cart-empty');

    if (cart.length === 0) {
        container.innerHTML = '';
        emptyEl.style.display = '';
        return;
    }

    emptyEl.style.display = 'none';

    // Group by supplier
    const grouped = {};
    cart.forEach(item => {
        if (!grouped[item.supplier]) grouped[item.supplier] = [];
        grouped[item.supplier].push(item);
    });

    let html = '';
    let supplierIndex = 0;
    for (const [supplier, items] of Object.entries(grouped)) {
        supplierIndex++;
        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

        html += `
        <div class="cart-supplier-card">
            <div class="cart-supplier-header">
                <h4>Fornecedor ${supplierIndex} — ${supplier}</h4>
                <span class="cart-items-count">${items.length} item(s)</span>
            </div>
            <div class="cart-table">
                <div class="cart-table-row cart-table-header">
                    <div class="cart-col">Peça</div>
                    <div class="cart-col">Marca</div>
                    <div class="cart-col">Qtd</div>
                    <div class="cart-col">Valor Unit.</div>
                    <div class="cart-col">Total</div>
                    <div class="cart-col"></div>
                </div>
                ${items.map(item => `
                <div class="cart-table-row">
                    <div class="cart-col">${item.part}</div>
                    <div class="cart-col cart-col-value">${item.brand}</div>
                    <div class="cart-col">${item.quantity} ${item.unit}</div>
                    <div class="cart-col">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                    <div class="cart-col cart-col-value">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
                    <div class="cart-col">
                        <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Remover">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                    </div>
                </div>
                `).join('')}
            </div>
            <div class="cart-footer">
                <div>
                    <div class="cart-subtotal-label">Subtotal do Fornecedor</div>
                    <div class="cart-subtotal-value">R$ ${subtotal.toFixed(2).replace('.', ',')}</div>
                </div>
                <button class="btn-buy" onclick="buyFromSupplier('${supplier}')">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 15h0M2 9.5h20"/></svg>
                    Comprar neste Fornecedor
                </button>
            </div>
        </div>`;
    }

    container.innerHTML = html;
}

function buyFromSupplier(supplier) {
    const items = cart.filter(c => c.supplier === supplier);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Add to purchase history
    purchaseHistory.unshift({
        id: Date.now(),
        supplier: supplier,
        supplierIndex: purchaseHistory.length + 1,
        date: formatCurrentDate(),
        items: [...items],
        total: subtotal
    });

    // Remove purchased items from cart
    cart = cart.filter(c => c.supplier !== supplier);
    renderCart();
    showToast('Compra realizada!', `Pedido para ${supplier} foi finalizado com sucesso.`);
}

// ===== HISTORY =====
function renderHistory() {
    const container = document.getElementById('history-container');

    // If no purchases yet, show mock data
    const data = purchaseHistory.length > 0 ? purchaseHistory : getMockHistory();

    if (data.length === 0) {
        container.innerHTML = `
            <div class="search-empty">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#c0c0c0" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <h3>Nenhuma compra realizada</h3>
                <p>Suas compras aparecerão aqui</p>
            </div>`;
        return;
    }

    container.innerHTML = data.map((order, i) => `
        <div class="history-card">
            <div class="history-header" onclick="toggleHistory(${order.id})">
                <div class="history-header-left">
                    <div class="history-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div>
                        <div class="history-supplier">Fornecedor ${i + 1} — ${order.supplier}</div>
                        <div class="history-date">${order.date}</div>
                    </div>
                </div>
                <div class="history-header-right">
                    <div class="history-total-info">
                        <div class="history-total-label">Total</div>
                        <div class="history-total-value">R$ ${order.total.toFixed(2).replace('.', ',')}</div>
                    </div>
                    <button class="history-toggle" id="toggle-${order.id}">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                </div>
            </div>
            <div class="history-body" id="history-body-${order.id}">
                <div class="history-table-row history-table-header">
                    <div class="history-col">Peça</div>
                    <div class="history-col">Marca</div>
                    <div class="history-col">Qtd</div>
                    <div class="history-col">Total</div>
                </div>
                ${order.items.map(item => `
                <div class="history-table-row">
                    <div class="history-col">${item.part}</div>
                    <div class="history-col history-col-value">${item.brand}</div>
                    <div class="history-col">${item.quantity} ${item.unit}</div>
                    <div class="history-col history-col-value">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
                </div>
                `).join('')}
                <div class="history-actions">
                    <button class="btn-xml" onclick="event.stopPropagation(); showToast('XML da NF-e', 'O download do XML será iniciado em breve.');">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        Ver XML da NF-e
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function toggleHistory(id) {
    const body = document.getElementById(`history-body-${id}`);
    const toggle = document.getElementById(`toggle-${id}`);
    body.classList.toggle('open');
    toggle.classList.toggle('open');
}

function getMockHistory() {
    return [
        {
            id: 1001,
            supplier: 'Auto Peças Brasil',
            date: '20/03/2026, 15:45',
            items: [
                { part: 'Pastilha de Freio Dianteira', brand: 'Bosch', quantity: 4, unit: 'un', price: 89.90 }
            ],
            total: 359.60
        }
    ];
}

// ===== XMLs PAGE =====
function renderXMLs() {
    const container = document.getElementById('xmls-container');
    const data = purchaseHistory.length > 0 ? purchaseHistory : getMockHistory();

    container.innerHTML = data.map((order, i) => `
        <div class="history-card">
            <div class="history-header" onclick="toggleXml(${order.id})">
                <div class="history-header-left">
                    <div class="history-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div>
                        <div class="history-supplier">NF-e #${1000 + i + 1} — ${order.supplier}</div>
                        <div class="history-date">${order.date}</div>
                    </div>
                </div>
                <div class="history-header-right">
                    <div class="history-total-info">
                        <div class="history-total-label">Total</div>
                        <div class="history-total-value">R$ ${order.total.toFixed(2).replace('.', ',')}</div>
                    </div>
                    <button class="history-toggle" id="xml-toggle-${order.id}">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                </div>
            </div>
            <div class="history-body" id="xml-body-${order.id}">
                <div class="history-actions" style="margin-top:0; padding-top:0; border-top:none;">
                    <button class="btn-xml" onclick="event.stopPropagation(); showToast('Download XML', 'Arquivo XML da NF-e ${1000 + i + 1} será baixado.');">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Baixar XML da NF-e
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function toggleXml(id) {
    const body = document.getElementById(`xml-body-${id}`);
    const toggle = document.getElementById(`xml-toggle-${id}`);
    body.classList.toggle('open');
    toggle.classList.toggle('open');
}

// ===== TOAST =====
function showToast(title, message) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-title').textContent = title;
    document.getElementById('toast-message').textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== HELPERS =====
function formatCurrentDate() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy}, ${hh}:${min}`;
}
