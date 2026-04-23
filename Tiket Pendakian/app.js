// Database Simulation using LocalStorage
const DB_KEY = 'indo_mountain_bookings';
const CURRENT_USER_KEY = 'indo_mountain_user';

let currentUser = null;

// Mountain Routes Data
const mountainRoutes = {
    'Ranukumbolo': ['Ranu Pane', 'Ayek-Ayek'],
    'Gunung Sindoro': ['Kledung', 'Bansari', 'Alang-alang Sewu', 'Sigedang'],
    'Gunung Gede Pangrango': ['Cibodas', 'Gunung Putri', 'Selabintana'],
    'Gunung Prau': ['Patak Banteng', 'Dieng', 'Kalilembu', 'Igirmranak', 'Wates'],
    'Gunung Kerinci': ['Kersik Tuo', 'Solok Selatan'],
    'Gunung Rinjani': ['Sembalun', 'Senaru', 'Torean', 'Aik Berik'],
    'Gunung Sumbing': ['Garung', 'Butuh Kaliangkrik', 'Bowongso', 'Banaran'],
    'Gunung Lawu': ['Cemoro Sewu', 'Cemoro Kandang', 'Candi Cetho', 'Singolangu'],
    'Gunung Slamet': ['Bambangan', 'Guci', 'Dipajaya', 'Kaliwadas'],
    'Gunung Papandayan': ['Cisurupan']
};

// General Indonesian Mountains Quota Data
const quotaData = [
    { route: 'Ranukumbolo', capacity: 300, filled: 280 },
    { route: 'Gunung Sindoro', capacity: 300, filled: 85 },
    { route: 'Gunung Gede Pangrango', capacity: 600, filled: 590 },
    { route: 'Gunung Prau', capacity: 1000, filled: 450 },
    { route: 'Gunung Kerinci', capacity: 200, filled: 45 },
    { route: 'Gunung Rinjani', capacity: 400, filled: 120 },
    { route: 'Gunung Sumbing', capacity: 400, filled: 210 },
    { route: 'Gunung Lawu', capacity: 500, filled: 340 },
    { route: 'Gunung Slamet', capacity: 300, filled: 120 },
    { route: 'Gunung Papandayan', capacity: 800, filled: 150 }
];

// Init DB
function getBookings() {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
}

function saveBooking(booking) {
    const bookings = getBookings();
    bookings.push(booking);
    localStorage.setItem(DB_KEY, JSON.stringify(bookings));
}

function deleteBooking(id) {
    if(confirm('Apakah Anda yakin ingin membatalkan booking ini?')) {
        let bookings = getBookings();
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem(DB_KEY, JSON.stringify(bookings));
        renderTickets();
    }
}

// Format Date
function formatDate(dateString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Generate ID
function generateId() {
    return 'IDN-' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// Check Auth Status
function checkAuth() {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    const authMenu = document.getElementById('auth-menu');
    
    if (userStr) {
        currentUser = JSON.parse(userStr);
        authMenu.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="font-weight: 600; color: var(--primary-color);">Halo, ${currentUser.name.split(' ')[0]}</span>
                <button onclick="logout()" class="btn-sm btn-delete" style="padding: 5px 15px; width: auto;">Logout</button>
            </div>
        `;
    } else {
        currentUser = null;
        authMenu.innerHTML = `<a href="login.html" class="btn-login">Login / Register</a>`;
    }
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.reload();
}

// Populate Weather Dashboard
function renderWeather() {
    const weatherGrid = document.getElementById('weather-grid');
    const weatherDate = document.getElementById('weather-date');
    if(!weatherGrid) return;

    // Set Current Date
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('id-ID', options);
    if(weatherDate) weatherDate.innerText = `Update: ${dateString}`;

    const weatherData = [
        { loc: 'Ranukumbolo', temp: '10°C', icon: 'uil-cloud-sun' },
        { loc: 'Sindoro', temp: '13°C', icon: 'uil-wind' },
        { loc: 'Gede', temp: '15°C', icon: 'uil-cloud' },
        { loc: 'Prau', temp: '16°C', icon: 'uil-sun' },
        { loc: 'Kerinci', temp: '18°C', icon: 'uil-cloud-showers-heavy' },
        { loc: 'Rinjani', temp: '14°C', icon: 'uil-cloud' },
        { loc: 'Sumbing', temp: '12°C', icon: 'uil-wind' },
        { loc: 'Lawu', temp: '11°C', icon: 'uil-snowflake' },
        { loc: 'Slamet', temp: '10°C', icon: 'uil-cloud-rain' },
        { loc: 'Papandayan', temp: '17°C', icon: 'uil-cloud-sun' }
    ];

    weatherGrid.innerHTML = '';
    weatherData.forEach(data => {
        const item = document.createElement('div');
        item.className = 'weather-item';
        item.innerHTML = `
            <i class="uil ${data.icon}"></i>
            <div class="temp">${data.temp}</div>
            <div class="loc">${data.loc}</div>
        `;
        weatherGrid.appendChild(item);
    });
}

// Populate Quota Table with Filter
function renderQuota(filter = '') {
    const quotaBody = document.getElementById('quota-body');
    if(!quotaBody) return;

    quotaBody.innerHTML = '';
    const filteredData = quotaData.filter(item => 
        item.route.toLowerCase().includes(filter.toLowerCase())
    );

    if (filteredData.length === 0) {
        quotaBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">Gunung tidak ditemukan</td></tr>';
        return;
    }

    filteredData.forEach(item => {
        const remaining = item.capacity - item.filled;
        const statusClass = remaining <= 0 ? 'status-full' : 'status-available';
        const statusText = remaining <= 0 ? 'PENUH' : 'TERSEDIA';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.route}</strong></td>
            <td>${item.capacity}</td>
            <td>${item.filled}</td>
            <td><span class="${statusClass}">${remaining}</span></td>
            <td><span class="${statusClass}">${statusText}</span></td>
        `;
        quotaBody.appendChild(row);
    });
}

// Function to select mountain and scroll to form
function selectAndBook(mountainName) {
    const mountainSelect = document.getElementById('mountain');
    if(mountainSelect) {
        mountainSelect.value = mountainName;
        // Trigger change event to update via
        const event = new Event('change');
        mountainSelect.dispatchEvent(event);
    }
    const bookingSection = document.getElementById('booking');
    if(bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Update Via Select dynamically
document.getElementById('mountain').addEventListener('change', function() {
    const mountain = this.value;
    const viaSelect = document.getElementById('via');
    const routes = mountainRoutes[mountain] || [];
    
    viaSelect.innerHTML = '<option value="" disabled selected>-- Pilih Jalur --</option>';
    routes.forEach(route => {
        viaSelect.innerHTML += `<option value="${route}">Via ${route}</option>`;
    });
    viaSelect.disabled = routes.length === 0;
});

// Search Logic
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
        renderQuota(query);
        const quotaSection = document.getElementById('quota');
        if (quotaSection) {
            quotaSection.scrollIntoView({ behavior: 'smooth' });
        }
    } else {
        renderQuota(); // Reset to all
    }
}

if (searchBtn) {
    searchBtn.addEventListener('click', performSearch);
}

if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// DOM Elements
const form = document.getElementById('booking-form');
const ticketsContainer = document.getElementById('tickets-container');

// Event Listeners
if(form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        if (!currentUser) {
            alert('Silakan login terlebih dahulu untuk melakukan booking.');
            window.location.href = 'login.html';
            return;
        }

        const mountain = document.getElementById('mountain').value;
        const via = document.getElementById('via').value;
        const date = document.getElementById('date').value;
        const members = document.getElementById('members').value;
        const leaderName = document.getElementById('leader-name').value;
        const contact = document.getElementById('contact').value;

        // Simple validation for full routes
        const selectedRoute = quotaData.find(q => q.route === mountain);
        if(selectedRoute && (selectedRoute.capacity - selectedRoute.filled) <= 0) {
            alert('Maaf, kuota untuk gunung ini sudah penuh pada tanggal tersebut.');
            return;
        }

        const newBooking = {
            id: generateId(),
            userEmail: currentUser.email,
            mountain,
            via,
            date,
            members,
            leaderName,
            contact,
            timestamp: new Date().toISOString()
        };

        saveBooking(newBooking);
        
        form.reset();
        alert('Booking Berhasil! Tiket Anda telah diterbitkan.');
        
        renderTickets();
        if(document.getElementById('my-tickets')) {
            document.getElementById('my-tickets').scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Render Tickets
function renderTickets() {
    if(!ticketsContainer) return;
    
    let bookings = getBookings();
    ticketsContainer.innerHTML = '';

    if (!currentUser) {
        ticketsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 50px; background: white; border-radius: 12px;">
                <i class="uil uil-lock" style="font-size: 3rem; color: #ddd;"></i>
                <h3>Akses Terbatas</h3>
                <p>Silakan login untuk melihat daftar tiket Anda.</p>
            </div>
        `;
        return;
    }

    bookings = bookings.filter(b => b.userEmail === currentUser.email);

    if (bookings.length === 0) {
        ticketsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 50px; background: white; border-radius: 12px;">
                <i class="uil uil-clipboard-notes" style="font-size: 3rem; color: #ddd;"></i>
                <h3>Belum Ada Tiket</h3>
                <p>Anda belum memiliki riwayat pemesanan tiket.</p>
            </div>
        `;
        return;
    }

    bookings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    bookings.forEach(booking => {
        const ticketCard = document.createElement('div');
        ticketCard.className = 'ticket-item';
        
        ticketCard.innerHTML = `
            <h4>
                <span>${booking.mountain}</span>
                <span class="id">${booking.id}</span>
            </h4>
            <p><i class="uil uil-sign-right"></i> Via: ${booking.via}</p>
            <p><i class="uil uil-calendar-alt"></i> ${formatDate(booking.date)}</p>
            <p><i class="uil uil-users-alt"></i> ${booking.members} Orang</p>
            <p><i class="uil uil-user"></i> Ketua: ${booking.leaderName}</p>
            <div class="ticket-actions">
                <button onclick="showReceipt('${booking.id}')" class="btn-sm btn-print"><i class="uil uil-receipt"></i> E-Ticket</button>
                <button onclick="deleteBooking('${booking.id}')" class="btn-sm btn-delete"><i class="uil uil-trash-alt"></i> Batal</button>
            </div>
        `;

        ticketsContainer.appendChild(ticketCard);
    });
}

// Receipt Logic
const modal = document.getElementById('receipt-modal');
const closeModal = document.getElementById('close-modal');

if(closeModal) {
    closeModal.onclick = () => modal.style.display = "none";
}
window.onclick = (event) => {
    if (event.target == modal) modal.style.display = "none";
}

function showReceipt(id) {
    const bookings = getBookings();
    const booking = bookings.find(b => b.id === id);
    if(!booking) return;

    // Simulation price based on mountain
    let basePrice = 25000;
    if(booking.mountain.includes('Rinjani')) basePrice = 150000;
    else if(booking.mountain.includes('Ranukumbolo')) basePrice = 100000;
    else if(booking.mountain.includes('Kerinci')) basePrice = 50000;

    const total = basePrice * parseInt(booking.members);
    const formatRp = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(num);

    const detailsHTML = `
        <div class="boarding-pass">
            <div class="bp-header">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="uil uil-mountains" style="font-size: 24px;"></i>
                    <strong>E-TIKET TN INDONESIA</strong>
                </div>
                <span>${booking.id}</span>
            </div>
            <div class="bp-body">
                <div class="bp-row">
                    <div>
                        <div class="bp-label">Nama Ketua</div>
                        <div class="bp-value">${booking.leaderName}</div>
                    </div>
                    <div style="text-align: right;">
                        <div class="bp-label">Gunung / Jalur</div>
                        <div class="bp-value">${booking.mountain} / Via ${booking.via}</div>
                    </div>
                </div>
                <div class="bp-row">
                    <div>
                        <div class="bp-label">Tanggal Pendakian</div>
                        <div class="bp-value">${new Date(booking.date).toLocaleDateString('id-ID', {day:'2-digit', month:'long', year:'numeric'})}</div>
                    </div>
                    <div style="text-align: right;">
                        <div class="bp-label">Personel</div>
                        <div class="bp-value">${booking.members} Orang</div>
                    </div>
                </div>
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px dashed #ddd; display: flex; justify-content: space-between; align-items: flex-end;">
                    <div>
                        <div class="bp-label">Total Bayar</div>
                        <div class="bp-value" style="font-size: 1.5rem; color: var(--primary-color);">${formatRp(total)}</div>
                    </div>
                    <div style="text-align: right;">
                        <div class="bp-status" style="background: #28a745; color: white; padding: 4px 12px; border-radius: 4px; font-weight: 700;">LUNAS</div>
                    </div>
                </div>
                <div class="bp-barcode"></div>
                <p style="text-align: center; font-size: 0.75rem; color: #888;">Harap bawa KTP asli saat registrasi di pos perizinan.</p>
            </div>
        </div>
    `;

    document.getElementById('receipt-details').innerHTML = detailsHTML;
    modal.style.display = "flex";
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    renderQuota();
    renderTickets();
    renderWeather();
});
