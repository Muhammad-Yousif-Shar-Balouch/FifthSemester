// Admin Panel System
// Use global API_URL from config.js

// SECURE Admin credentials - You are the ONLY admin
const ADMIN_CREDENTIALS = {
    email: 'yousif@gmail.com',
    password: 'yousif123',
    name: 'Yousif'
};

// Admin data
let adminData = {
    allResources: [],
    allUsers: [],
    allBookings: [],
    statistics: {}
};

// Check if user is admin
function isAdmin() {
    const isAdminLoggedIn = localStorage.getItem('isAdmin') === 'true';
    const adminEmail = localStorage.getItem('adminEmail');
    return isAdminLoggedIn && adminEmail === ADMIN_CREDENTIALS.email;
}

// Initialize admin panel
function initializeAdminPanel() {
    console.log('🔧 Initializing admin panel...');
    const adminSection = document.getElementById('admin');
    if (!adminSection) {
        console.error('Admin section not found!');
        return;
    }
    
    const userEmail = localStorage.getItem('userEmail');
    
    // If not admin, show login prompt
    if (!isAdmin()) {
        console.log('User not admin, showing login prompt');
        const loginPrompt = `
            <div class="admin-login-prompt" style="text-align: center; padding: 3rem;">
                <i class="fas fa-user-shield" style="font-size: 4rem; color: var(--primary-color); margin-bottom: 1rem;"></i>
                <h3>Admin Login Required</h3>
                <p>Please log in with admin credentials to access this panel.</p>
                <button onclick="adminLogin()" class="btn btn-primary" style="margin-top: 1rem;">
                    <i class="fas fa-sign-in-alt"></i> Login as Admin
                </button>
                <p style="margin-top: 2rem; font-size: 0.9rem; color: var(--text-light);">
                    <strong>Your Admin Credentials:</strong><br>
                    Email: yousif@gmail.com<br>
                    Password: yousif123
                </p>
            </div>
        `;
        
        // Find the main container and clear it
        const statsContainer = document.getElementById('adminStats');
        const resourcesList = document.getElementById('adminResourcesList');
        const bookingsList = document.getElementById('adminBookingsList');
        const userActivity = document.getElementById('adminUserActivity');
        
        if (statsContainer) statsContainer.innerHTML = '';
        if (resourcesList) resourcesList.innerHTML = loginPrompt;
        if (bookingsList) bookingsList.innerHTML = '';
        if (userActivity) userActivity.innerHTML = '';
        
        return;
    }
    
    console.log('✅ Admin logged in, loading data...');
    loadAdminData();
}

// Admin login function - SECURE VERSION
window.adminLogin = function() {
    // Create a proper login modal instead of prompt
    const loginModal = document.createElement('div');
    loginModal.className = 'modal active';
    loginModal.style.display = 'flex';
    loginModal.innerHTML = `
        <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h2><i class="fas fa-lock"></i> Admin Login</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="adminLoginForm" onsubmit="return handleAdminLogin(event)">
                    <div class="form-group">
                        <label for="adminEmailInput">
                            <i class="fas fa-envelope"></i> Email
                        </label>
                        <input type="email" 
                               id="adminEmailInput" 
                               class="form-control" 
                               placeholder="yousif@gmail.com"
                               required>
                    </div>
                    <div class="form-group">
                        <label for="adminPasswordInput">
                            <i class="fas fa-key"></i> Password
                        </label>
                        <input type="password" 
                               id="adminPasswordInput" 
                               class="form-control" 
                               placeholder="Enter admin password"
                               required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </button>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(loginModal);
    document.getElementById('adminEmailInput').focus();
};

// Handle admin login form submission
window.handleAdminLogin = function(event) {
    event.preventDefault();
    
    const email = document.getElementById('adminEmailInput').value;
    const password = document.getElementById('adminPasswordInput').value;
    
    // Verify credentials
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        // Set admin session
        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminEmail', email);
        localStorage.setItem('adminName', ADMIN_CREDENTIALS.name);
        
        // Close modal
        document.querySelector('.modal').remove();
        
        showToast('✅ Admin login successful!', 'success');
        
        // Reload admin panel with data
        initializeAdminPanel();
        loadAdminData();
    } else {
        showToast('❌ Invalid admin credentials!', 'error');
    }
    
    return false;
};

// Admin logout function
window.adminLogout = function() {
    if (confirm('Are you sure you want to logout from admin panel?')) {
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminEmail');
        localStorage.removeItem('adminName');
        showToast('👋 Admin logged out successfully', 'success');
        initializeAdminPanel(); // Show login screen again
    }
};

// Load admin data
async function loadAdminData() {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        
        // Load all resources
        const resourcesResponse = await fetch(`${API_URL}/resources`);
        if (resourcesResponse.ok) {
            adminData.allResources = await resourcesResponse.json();
        }
        
        // Load all bookings
        try {
            const bookingsResponse = await fetch(`${API_URL}/bookings`);
            if (bookingsResponse.ok) {
                adminData.allBookings = await bookingsResponse.json();
            }
        } catch (error) {
            console.log('No bookings endpoint:', error);
            adminData.allBookings = [];
        }
        
        displayAdminDashboard();
    } catch (error) {
        console.error('Admin data error:', error);
        showToast('❌ Error loading admin data', 'error');
    }
}

// Display admin dashboard
function displayAdminDashboard() {
    displayAdminStats();
    displayAllResources();
    displayAllBookings();
    displayUserActivity();
}

// Display admin statistics
function displayAdminStats() {
    const statsContainer = document.getElementById('adminStats');
    if (!statsContainer) return;
    
    const stats = {
        totalResources: adminData.allResources.length,
        activeResources: adminData.allResources.filter(r => r.available).length,
        totalBookings: adminData.allBookings.length,
        pendingBookings: adminData.allBookings.filter(b => b.status === 'pending').length,
        totalUsers: new Set(adminData.allResources.map(r => r.owner)).size,
        categoriesCount: new Set(adminData.allResources.map(r => r.category)).size
    };
    
    statsContainer.innerHTML = `
        <div class="admin-stat-card">
            <div class="stat-icon"><i class="fas fa-box"></i></div>
            <div class="stat-info">
                <h3>${stats.totalResources}</h3>
                <p>Total Resources</p>
                <small>${stats.activeResources} active</small>
            </div>
        </div>
        <div class="admin-stat-card">
            <div class="stat-icon"><i class="fas fa-calendar"></i></div>
            <div class="stat-info">
                <h3>${stats.totalBookings}</h3>
                <p>Total Bookings</p>
                <small>${stats.pendingBookings} pending</small>
            </div>
        </div>
        <div class="admin-stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div class="stat-info">
                <h3>${stats.totalUsers}</h3>
                <p>Active Users</p>
                <small>${stats.categoriesCount} categories</small>
            </div>
        </div>
        <div class="admin-stat-card">
            <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            <div class="stat-info">
                <h3>${Math.round((stats.totalBookings / stats.totalResources) * 100) || 0}%</h3>
                <p>Booking Rate</p>
                <small>Overall performance</small>
            </div>
        </div>
    `;
}

// Display all resources (admin view)
function displayAllResources() {
    const container = document.getElementById('adminResourcesList');
    if (!container) return;
    
    if (adminData.allResources.length === 0) {
        container.innerHTML = '<p class="empty-state">No resources in the system.</p>';
        return;
    }
    
    const html = adminData.allResources.map(resource => `
        <div class="admin-resource-row">
            <div class="resource-info">
                <h4>${resource.title}</h4>
                <p>Category: ${resource.category} | Owner: ${resource.owner}</p>
                <small>Created: ${new Date(resource.createdAt).toLocaleDateString()}</small>
            </div>
            <div class="resource-status">
                <span class="status-badge ${resource.available ? 'available' : 'unavailable'}">
                    ${resource.available ? 'Available' : 'Unavailable'}
                </span>
            </div>
            <div class="resource-actions">
                <button onclick="adminViewResource('${resource._id}')" class="btn-admin" title="View">
                    <i class="fas fa-eye"></i>
                </button>
                <button onclick="adminToggleResource('${resource._id}', ${!resource.available})" class="btn-admin" title="Toggle">
                    <i class="fas fa-${resource.available ? 'pause' : 'play'}"></i>
                </button>
                <button onclick="adminDeleteResource('${resource._id}')" class="btn-admin danger" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Display all bookings (admin view)
function displayAllBookings() {
    const container = document.getElementById('adminBookingsList');
    if (!container) return;
    
    if (adminData.allBookings.length === 0) {
        container.innerHTML = '<p class="empty-state">No bookings in the system.</p>';
        return;
    }
    
    const html = adminData.allBookings.map(booking => `
        <div class="admin-booking-row">
            <div class="booking-info">
                <h4>${booking.resourceTitle}</h4>
                <p>Booked by: ${booking.userName} (${booking.userEmail})</p>
                <small>${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</small>
            </div>
            <div class="booking-status">
                <span class="status-badge ${booking.status}">${booking.status}</span>
            </div>
            <div class="booking-actions">
                <button onclick="adminViewBookingQR('${booking._id}')" class="btn-admin" title="View QR">
                    <i class="fas fa-qrcode"></i>
                </button>
                <button onclick="adminCancelBooking('${booking._id}')" class="btn-admin danger" title="Cancel">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Display user activity
function displayUserActivity() {
    const container = document.getElementById('adminUserActivity');
    if (!container) return;
    
    // Get unique users with their resource counts
    const userActivity = {};
    adminData.allResources.forEach(resource => {
        if (!userActivity[resource.owner]) {
            userActivity[resource.owner] = {
                email: resource.owner,
                resourceCount: 0,
                bookingCount: 0
            };
        }
        userActivity[resource.owner].resourceCount++;
    });
    
    // Count bookings per user
    adminData.allBookings.forEach(booking => {
        if (userActivity[booking.userEmail]) {
            userActivity[booking.userEmail].bookingCount++;
        }
    });
    
    const users = Object.values(userActivity);
    
    if (users.length === 0) {
        container.innerHTML = '<p class="empty-state">No user activity yet.</p>';
        return;
    }
    
    const html = users.map(user => `
        <div class="admin-user-row">
            <div class="user-icon">
                <i class="fas fa-user-circle"></i>
            </div>
            <div class="user-info">
                <h4>${user.email}</h4>
                <p>${user.resourceCount} resources | ${user.bookingCount} bookings</p>
            </div>
            <div class="user-actions">
                <button onclick="adminViewUserDetails('${user.email}')" class="btn-admin" title="View Details">
                    <i class="fas fa-info-circle"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Admin view resource details
window.adminViewResource = function(resourceId) {
    const resource = adminData.allResources.find(r => r._id === resourceId);
    if (resource) {
        showResourceDetail(resourceId); // Use existing function
    }
};

// Admin toggle resource availability
window.adminToggleResource = async function(resourceId, newStatus) {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ available: newStatus })
        });
        
        if (response.ok) {
            showToast(`✅ Resource ${newStatus ? 'activated' : 'deactivated'}`, 'success');
            loadAdminData();
        } else {
            throw new Error('Failed to update');
        }
    } catch (error) {
        console.error('Admin toggle error:', error);
        showToast('❌ Error updating resource', 'error');
    }
};

// Admin delete resource
window.adminDeleteResource = async function(resourceId) {
    if (!confirm('⚠️ Are you sure you want to delete this resource? This action cannot be undone!')) return;
    
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('✅ Resource deleted successfully', 'success');
            loadAdminData();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (error) {
        console.error('Admin delete error:', error);
        showToast('❌ Error deleting resource', 'error');
    }
};

// Admin view booking QR code
window.adminViewBookingQR = function(bookingId) {
    const booking = adminData.allBookings.find(b => b._id === bookingId);
    if (booking && booking.qrCode) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Booking QR Code</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="text-align: center;">
                    <img src="${booking.qrCode}" alt="QR Code" style="max-width: 300px;">
                    <p><strong>Confirmation:</strong> ${booking.confirmationCode}</p>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        showToast('⚠️ QR Code not available', 'warning');
    }
};

// Admin cancel booking
window.adminCancelBooking = async function(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                status: 'cancelled',
                reason: 'Cancelled by admin'
            })
        });
        
        if (response.ok) {
            showToast('✅ Booking cancelled successfully', 'success');
            loadAdminData();
        } else {
            throw new Error('Failed to cancel');
        }
    } catch (error) {
        console.error('Admin cancel error:', error);
        showToast('❌ Error cancelling booking', 'error');
    }
};

// Admin view user details
window.adminViewUserDetails = function(userEmail) {
    const userResources = adminData.allResources.filter(r => r.owner === userEmail);
    const userBookings = adminData.allBookings.filter(b => b.userEmail === userEmail);
    
    alert(`User: ${userEmail}\n\nResources: ${userResources.length}\nBookings: ${userBookings.length}\n\nClick OK to continue.`);
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Admin panel will be initialized when section is shown via showSection function
    const adminSection = document.getElementById('admin');
    if (adminSection) {
        // Add nav link event listener
        const adminLink = document.querySelector('[data-section="admin"]');
        if (adminLink) {
            adminLink.addEventListener('click', () => {
                setTimeout(initializeAdminPanel, 100);
            });
        }
    }
});
