// Aura API Utility
const BASE_URL = '/api';

async function fetchAPI(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    
    // Default headers
    const token = localStorage.getItem('hotelAdminToken');
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };

    const response = await fetch(url, {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers
        }
    });

    if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('hotelAdminToken');
            localStorage.removeItem('hotelAdminUser');
            window.location.href = 'index.html';
            return;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Aura System Interface Error');
    }

    return response.json();
}

// Date Formatting Aura Style
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Global Auth Check
document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('hotelAdminUser');
    if (!user && !window.location.pathname.endsWith('index.html')) {
        window.location.href = 'index.html';
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('hotelAdminUser');
            localStorage.removeItem('hotelAdminToken');
            window.location.href = 'index.html';
        });
    }
});
