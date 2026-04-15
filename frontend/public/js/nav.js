// Shared Navigation & Auth Logic for 25-Page Banking Site
// Extracted from dashboard.js - use on all pages

const API_URL = window.location.protocol.startsWith('http')
    ? `${window.location.origin}/api`
    : 'http://localhost:5000/api';

// Auth Header
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
}

// Mask Account Number
function maskAccountNumber(accountNumber) {
    const last4 = accountNumber.slice(-4);
    return `****${last4}`;
}

// Open/Close Modal (generic)
function openModal(modalId) {
    document.getElementById(modalId)?.classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId)?.classList.remove('show');
}

// Logout (site-wide)
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'pages/login.html';
}

// Dark Mode Toggle
function initDarkMode() {
    const toggle = document.getElementById('darkModeToggle');
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) document.body.classList.add('dark-mode');
    if (toggle) {
        toggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
        });
    }
}

// Check Auth & Redirect
function checkAuth(redirectTo = 'pages/login.html') {
    const token = localStorage.getItem('token');
    if (!token && !window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
        window.location.href = redirectTo;
    }
}

// Common Header Setup
function initHeader() {
    initDarkMode();
    checkAuth();
    
    // Logout listener
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    
    // Modal closes
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });
}

// Mobile menu toggle
function toggleMobileMenu() {
    document.getElementById('mobile-menu').classList.toggle('show');
}

// Export for use in page JS
window.BankNav = {
    getAuthHeader,
    maskAccountNumber,
    openModal,
    closeModal,
    logout,
    initDarkMode,
    checkAuth,
    initHeader,
    toggleMobileMenu
};

