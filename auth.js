// Auth Simulation using LocalStorage
const USERS_KEY = 'indopeaks_users';
const CURRENT_USER_KEY = 'indo_mountain_user'; // Match app.js key

const authForm = document.getElementById('auth-form');

// Init Users if not exist
if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify([
        { name: 'Admin E-TIKET TN', email: 'admin@tn.go.id', password: 'password123' }
    ]));
}

function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY));
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

if (authForm) {
    authForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const mode = window.authMode || 'login';
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (mode === 'register') {
            const name = document.getElementById('name').value;
            const users = getUsers();

            if (users.find(u => u.email === email)) {
                alert('Email sudah terdaftar.');
                return;
            }

            const newUser = { name, email, password };
            saveUser(newUser);
            
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
            alert('Pendaftaran berhasil! Selamat datang ' + name);
            window.location.href = 'index.html';
        } else {
            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
                alert('Login berhasil! Selamat datang kembali, ' + user.name);
                window.location.href = 'index.html';
            } else {
                alert('Email atau password salah.');
            }
        }
    });
}
