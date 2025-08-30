// --- KONFIGURASI FIREBASE ---
const firebaseConfig = {
    apiKey: "AIzaSyDVm7vYL-ZlPRnxDqR5tavT1RIkcUU1oAg",
    authDomain: "akan-kopi-64f1c.firebaseapp.com",
    databaseURL: "https://akan-kopi-64f1c-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "akan-kopi-64f1c",
    storageBucket: "akan-kopi-64f1c.firebasestorage.app",
    messagingSenderId: "287215010973",
    appId: "1:287215010973:web:8836fb335ef345463c0074"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const ordersRef = db.ref('orders');

// --- DATA MENU ---
const menuData = [
    // Menu Kopi
    { id: 'espresso', name: 'Espresso', price: 10, category: 'kopi' },
    { id: 'americano', name: 'Americano', price: 10, category: 'kopi' },
    { id: 'sanger', name: 'Sanger', price: 13, category: 'kopi' },
    { id: 'choffe', name: 'Choffe (Mocha)', price: 15, category: 'kopi' },
    { id: 'coffee-latte', name: 'Coffee Latte', price: 15, category: 'kopi' },
    { id: 'vanilla-latte', name: 'Vanilla Latte', price: 15, category: 'kopi' },
    { id: 'kopsugaren', name: 'Kopsugaren', price: 15, category: 'kopi' },
    { id: 'karamel-twist', name: 'Karamel Twist (Macchiato)', price: 15, category: 'kopi' },
    { id: 'lime-fresh', name: 'Lime Fresh', price: 15, category: 'kopi' },
    { id: 'v60', name: 'V60', price: 18, category: 'kopi' },
    { id: 'javanese', name: 'Javanese', price: 20, category: 'kopi' },

    // Menu Non-Kopi
    { id: 'amami-matcha', name: 'Amami Matcha', price: 13, category: 'non-kopi' },
    { id: 'nigami-matcha', name: 'Nigami Matcha', price: 13, category: 'non-kopi' },
    { id: 'amami-chocolate', name: 'Amami Chocolate', price: 13, category: 'non-kopi' },
    { id: 'nigami-chocolate', name: 'Nigami Chocolate', price: 13, category: 'non-kopi' },
    { id: 'milky-taro', name: 'Milky Taro', price: 13, category: 'non-kopi' },
    { id: 'red-velvet', name: 'Red Velvet', price: 13, category: 'non-kopi' },
    { id: 'lemon-tea', name: 'Lemon Tea', price: 13, category: 'non-kopi' },
];

// --- FUNGSI UTAMA (KEDUA HALAMAN) ---
const isCustomerPage = document.getElementById('menu-list');
const isCashierPage = document.getElementById('orders-list');

if (isCustomerPage) {
    // --- LOGIKA HALAMAN PELANGGAN ---
    let cart = JSON.parse(localStorage.getItem('cart')) || {};

    const menuList = document.getElementById('menu-list');
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const toggleCartBtn = document.getElementById('toggle-cart-btn');
    const cartModal = document.getElementById('cart-modal');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartCounter = document.getElementById('cart-counter');
    const cartTotalSpan = document.getElementById('cart-total');
    const customerNameInput = document.getElementById('customer-name-input');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Render menu
    function renderMenu(items) {
        menuList.innerHTML = '';
        if (items.length === 0) {
            menuList.innerHTML = '<p class="text-center text-gray-500 col-span-full">Menu tidak ditemukan.</p>';
            return;
        }
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transform transition-transform hover:scale-105';
            card.innerHTML = `
                <h3 class="font-bold text-xl text-gray-800 mb-2">${item.name}</h3>
                <p class="text-green-600 font-extrabold text-2xl mb-4">Rp ${item.price}K</p>
                <button data-id="${item.id}" class="add-to-cart-btn mt-auto bg-green-500 text-white font-semibold py-2 px-6 rounded-full hover:bg-green-600 transition-colors">
                    <i class="fas fa-plus mr-2"></i> Tambah
                </button>
            `;
            menuList.appendChild(card);
        });
    }

    // Filter & search
    function filterAndSearchMenu() {
        const searchTerm = searchInput.value.toLowerCase();
        const activeFilter = document.querySelector('.filter-btn.bg-green-500').dataset.filter;
        
        const filteredMenu = menuData.filter(item => {
            const matchesCategory = activeFilter === 'all' || item.category === activeFilter;
            const matchesSearch = item.name.toLowerCase().includes(searchTerm);
            return matchesCategory && matchesSearch;
        });
        renderMenu(filteredMenu);
    }
    
    // Update cart counter
    function updateCartCounter() {
        const totalItems = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
        if (totalItems > 0) {
            cartCounter.textContent = totalItems;
            cartCounter.classList.remove('hidden');
            checkoutBtn.disabled = false;
        } else {
            cartCounter.classList.add('hidden');
            checkoutBtn.disabled = true;
        }
    }

    // Render cart modal
    function renderCart() {
        cartItemsList.innerHTML = '';
        const itemsInCart = Object.values(cart);
        let total = 0;

        if (itemsInCart.length === 0) {
            cartItemsList.innerHTML = '<li class="text-center text-gray-500">Keranjang kosong.</li>';
        } else {
            itemsInCart.forEach(item => {
                total += item.price * item.quantity;
                const li = document.createElement('li');
                li.className = 'flex justify-between items-center bg-gray-50 p-3 rounded-lg';
                li.innerHTML = `
                    <div class="flex-1">
                        <span class="font-semibold">${item.name}</span>
                        <span class="block text-gray-500 text-sm">Rp ${item.price}K x ${item.quantity}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button data-id="${item.id}" class="update-quantity-btn bg-gray-200 text-gray-700 w-8 h-8 rounded-full hover:bg-gray-300">-</button>
                        <span class="w-6 text-center">${item.quantity}</span>
                        <button data-id="${item.id}" class="update-quantity-btn bg-gray-200 text-gray-700 w-8 h-8 rounded-full hover:bg-gray-300">+</button>
                    </div>
                `;
                cartItemsList.appendChild(li);
            });
        }
        cartTotalSpan.textContent = `Rp ${total}K`;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCounter();
    }

    // Event Listeners
    document.addEventListener('click', (e) => {
        if (e.target.closest('.add-to-cart-btn')) {
            const id = e.target.closest('.add-to-cart-btn').dataset.id;
            const item = menuData.find(m => m.id === id);
            if (cart[id]) {
                cart[id].quantity++;
            } else {
                cart[id] = { ...item, quantity: 1 };
            }
            renderCart();
            alert(`${item.name} ditambahkan ke keranjang!`);
        }
        if (e.target.closest('#toggle-cart-btn')) {
            cartModal.classList.remove('hidden');
            cartModal.classList.add('flex');
        }
        if (e.target.closest('#close-cart-btn') || e.target === cartModal) {
            cartModal.classList.add('hidden');
            cartModal.classList.remove('flex');
        }
        if (e.target.closest('.update-quantity-btn')) {
            const btn = e.target.closest('.update-quantity-btn');
            const id = btn.dataset.id;
            if (btn.textContent.trim() === '+') {
                cart[id].quantity++;
            } else if (cart[id].quantity > 1) {
                cart[id].quantity--;
            } else {
                delete cart[id];
            }
            renderCart();
        }
        if (e.target.closest('.filter-btn')) {
            filterBtns.forEach(btn => {
                btn.classList.remove('bg-green-500', 'text-white');
                btn.classList.add('bg-gray-200', 'text-gray-700');
            });
            e.target.closest('.filter-btn').classList.remove('bg-gray-200', 'text-gray-700');
            e.target.closest('.filter-btn').classList.add('bg-green-500', 'text-white');
            filterAndSearchMenu();
        }
    });

    searchInput.addEventListener('input', filterAndSearchMenu);

    checkoutBtn.addEventListener('click', () => {
        const customerName = customerNameInput.value.trim();
        if (!customerName) {
            alert('Nama pelanggan tidak boleh kosong.');
            return;
        }

        const total = Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
        const orderId = new Date().getTime(); // ID unik
        const order = {
            id: orderId,
            customerName: customerName,
            items: Object.values(cart),
            totalPrice: total,
            status: 'Baru',
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };

        ordersRef.child(orderId).set(order)
            .then(() => {
                alert('Pesanan berhasil dikirim! Silakan tunggu.');
                cart = {}; // Reset keranjang
                localStorage.removeItem('cart');
                renderCart();
                customerNameInput.value = '';
                cartModal.classList.add('hidden');
                cartModal.classList.remove('flex');
            })
            .catch(error => {
                alert('Gagal mengirim pesanan. Silakan coba lagi.');
                console.error("Error writing to database:", error);
            });
    });

    // Inisialisasi
    renderMenu(menuData);
    renderCart();

} else if (isCashierPage) {
    // --- LOGIKA HALAMAN KASIR ---
    const ordersList = document.getElementById('orders-list');
    const noOrdersMsg = document.getElementById('no-orders-msg');
    const resetOrdersBtn = document.getElementById('reset-orders-btn');

    function renderOrder(order) {
        const card = document.createElement('div');
        const statusColors = {
            'Baru': 'bg-red-100 border-red-400',
            'Proses': 'bg-yellow-100 border-yellow-400',
            'Selesai': 'bg-green-100 border-green-400'
        };

        card.className = `bg-white rounded-lg shadow-md p-6 border-l-4 ${statusColors[order.status]}`;
        card.dataset.id = order.id;
        
        const timestamp = new Date(order.timestamp).toLocaleString();
        
        const itemsHtml = order.items.map(item => `
            <li class="flex justify-between items-center text-sm text-gray-600">
                <span>${item.name}</span>
                <span>${item.quantity} x Rp ${item.price}K</span>
            </li>
        `).join('');

        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="font-bold text-xl text-gray-800">Pesanan #${order.id.toString().slice(-4)}</h3>
                    <p class="text-gray-500 text-sm mt-1">oleh: ${order.customerName}</p>
                    <p class="text-gray-500 text-sm">${timestamp}</p>
                </div>
                <span class="px-3 py-1 text-xs font-bold rounded-full ${order.status === 'Selesai' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}">
                    ${order.status}
                </span>
            </div>
            
            <ul class="space-y-1 my-4 border-t border-b py-4">
                ${itemsHtml}
            </ul>

            <div class="flex justify-between items-center font-bold text-xl mt-4">
                <span>Total</span>
                <span>Rp ${order.totalPrice}K</span>
            </div>
            
            <div class="flex space-x-2 mt-4">
                <button data-status="Proses" class="status-btn flex-1 py-2 rounded-md font-semibold text-xs transition-colors ${order.status === 'Proses' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'}">Proses</button>
                <button data-status="Selesai" class="status-btn flex-1 py-2 rounded-md font-semibold text-xs transition-colors ${order.status === 'Selesai' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'}">Selesai</button>
                <button data-action="delete" class="delete-btn flex-1 py-2 rounded-md font-semibold text-xs transition-colors bg-gray-100 text-gray-500 hover:bg-gray-200"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        return card;
    }

    // Realtime listener
    ordersRef.on('value', (snapshot) => {
        const orders = snapshot.val();
        ordersList.innerHTML = '';
        if (!orders) {
            noOrdersMsg.classList.remove('hidden');
            return;
        }
        noOrdersMsg.classList.add('hidden');
        const sortedOrders = Object.values(orders).sort((a, b) => a.timestamp - b.timestamp);
        sortedOrders.forEach(order => {
            ordersList.appendChild(renderOrder(order));
        });
    });

    document.addEventListener('click', (e) => {
        const orderCard = e.target.closest('[data-id]');
        if (!orderCard) return;
        const orderId = orderCard.dataset.id;

        if (e.target.closest('.status-btn')) {
            const newStatus = e.target.closest('.status-btn').dataset.status;
            ordersRef.child(orderId).update({ status: newStatus });
        } else if (e.target.closest('.delete-btn')) {
            if (confirm('Yakin ingin menghapus pesanan ini?')) {
                ordersRef.child(orderId).remove();
            }
        }
    });
    
    resetOrdersBtn.addEventListener('click', () => {
        if (confirm('Yakin ingin menghapus semua pesanan yang sudah selesai?')) {
            ordersRef.once('value').then(snapshot => {
                const orders = snapshot.val();
                if (!orders) return;
                Object.keys(orders).forEach(id => {
                    if (orders[id].status === 'Selesai') {
                        ordersRef.child(id).remove();
                    }
                });
            });
        }
    });
}
