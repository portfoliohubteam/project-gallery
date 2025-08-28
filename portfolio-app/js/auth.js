import { auth, db } from './firebase-config.js';

// DOM Elements
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');
const authMessage = document.getElementById('auth-message');
const forgotPasswordLink = document.getElementById('forgot-password');
const togglePasswordButtons = document.querySelectorAll('.toggle-password');

// Switch between login and signup tabs
authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.getAttribute('data-tab');

        // Update active tab
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Show corresponding form
        authForms.forEach(form => {
            form.classList.remove('active');
            if (form.id === `${tabName}-form`) {
                form.classList.add('active');
            }
        });

        // Clear any messages
        authMessage.textContent = '';
        authMessage.className = 'auth-message';
    });
});

// Toggle password visibility
togglePasswordButtons.forEach(button => {
    button.addEventListener('click', () => {
        const input = button.parentElement.querySelector('input');
        const icon = button.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });
});

// Handle login
if (loginForm) {
    loginForm.addEventListener('submit', e => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        auth.signInWithEmailAndPassword(email, password)
            .then(userCredential => {
                // Signed in
                const user = userCredential.user;
                window.location.href = 'dashboard.html';
            })
            .catch(error => {
                showAuthMessage(error.message, 'error');
            });
    });
}

// Handle signup
if (signupForm) {
    signupForm.addEventListener('submit', e => {
        e.preventDefault();

        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;

        // Validate passwords match
        if (password !== confirmPassword) {
            showAuthMessage('Passwords do not match', 'error');
            return;
        }

        auth.createUserWithEmailAndPassword(email, password)
            .then(userCredential => {
                // Signed up
                const user = userCredential.user;

                // Create user document in Firestore
                return db.collection('users').doc(user.uid).set({
                    name: name,
                    email: email,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            })
            .then(() => {
                window.location.href = 'dashboard.html';
            })
            .catch(error => {
                showAuthMessage(error.message, 'error');
            });
    });
}

// Handle password reset
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', e => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;

        if (!email) {
            showAuthMessage('Please enter your email address first', 'error');
            return;
        }

        auth.sendPasswordResetEmail(email)
            .then(() => {
                showAuthMessage('Password reset email sent! Check your inbox.', 'success');
            })
            .catch(error => {
                showAuthMessage(error.message, 'error');
            });
    });
}

// Show authentication message
function showAuthMessage(message, type) {
    authMessage.textContent = message;
    authMessage.className = `auth-message ${type}`;

    // Clear message after 5 seconds
    setTimeout(() => {
        authMessage.textContent = '';
        authMessage.className = 'auth-message';
    }, 5000);
}