import { auth, db } from './firebase-config.js';

// DOM Elements
const usersGrid = document.getElementById('users-grid');

// Check if user is logged in and update UI accordingly
auth.onAuthStateChanged(user => {
    const loginLink = document.querySelector('a[href="login.html"]');
    const dashboardLink = document.querySelector('a[href="dashboard.html"]');
    const logoutBtn = document.getElementById('logout-btn');

    if (user) {
        // User is signed in
        if (loginLink) loginLink.textContent = 'Dashboard';
        if (loginLink) loginLink.href = 'dashboard.html';
        if (logoutBtn) logoutBtn.style.display = 'block';
    } else {
        // User is signed out
        if (loginLink) loginLink.textContent = 'Login';
        if (loginLink) loginLink.href = 'login.html';
        if (logoutBtn) logoutBtn.style.display = 'none';

        // Redirect from protected pages
        if (window.location.pathname.includes('dashboard.html')) {
            window.location.href = 'login.html';
        }
    }
});

// Load all users for the landing page
function loadAllUsers() {
    if (!usersGrid) return;

    db.collection('users').get()
        .then(snapshot => {
            usersGrid.innerHTML = ''; // Clear skeleton loading

            if (snapshot.empty) {
                usersGrid.innerHTML = '<p class="no-users">No users found</p>';
                return;
            }

            snapshot.forEach(doc => {
                const userData = doc.data();
                const userCard = document.createElement('div');
                userCard.className = 'user-card';
                userCard.innerHTML = `
          <div class="user-avatar">
            <i class="fas fa-user"></i>
          </div>
          <h3 class="user-name">${userData.name || 'Anonymous User'}</h3>
          <p class="user-bio">${userData.bio || 'No bio provided'}</p>
        `;
                userCard.addEventListener('click', () => {
                    window.location.href = `user.html?userId=${doc.id}`;
                });
                usersGrid.appendChild(userCard);
            });
        })
        .catch(error => {
            console.error('Error loading users:', error);
            usersGrid.innerHTML = '<p class="error-message">Failed to load users</p>';
        });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadAllUsers();
});