// User Dashboard System
// Use global API_URL from config.js

// User Dashboard Data
let userDashboardData = {
    myResources: [],
    myBookings: [],
    savedResources: [],
    recentActivity: []
};

// Initialize Dashboard
function initializeDashboard() {
    loadDashboardData();
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        let userEmail = localStorage.getItem('userEmail');
        
        // If no email, prompt or use test email
        if (!userEmail) {
            userEmail = prompt('Enter your email to view dashboard:');
            if (userEmail) {
                localStorage.setItem('userEmail', userEmail);
            } else {
                // Use test email for demo
                userEmail = 'test@example.com';
                localStorage.setItem('userEmail', userEmail);
            }
        }
        
        // Load user's resources
        const resourcesResponse = await fetch(`${API_URL}/resources?owner=${userEmail}`);
        if (resourcesResponse.ok) {
            userDashboardData.myResources = await resourcesResponse.json();
        }
        
        // Load user's bookings
        try {
            const bookingsResponse = await fetch(`${API_URL}/bookings/user/${userEmail}`);
            if (bookingsResponse.ok) {
                userDashboardData.myBookings = await bookingsResponse.json();
            }
        } catch (error) {
            console.log('No bookings found:', error);
            userDashboardData.myBookings = [];
        }
        
        displayDashboard();
    } catch (error) {
        console.error('Dashboard error:', error);
        showToast('Error loading dashboard', 'error');
    }
}

// Display dashboard
function displayDashboard() {
    displayMyResources();
    displayMyBookings();
    displayDashboardStats();
}

// Display my resources
function displayMyResources() {
    const container = document.getElementById('myResourcesList');
    if (!container) return;
    
    if (userDashboardData.myResources.length === 0) {
        container.innerHTML = '<p class="empty-state">You haven\'t added any resources yet.</p>';
        return;
    }
    
    const html = userDashboardData.myResources.map(resource => `
        <div class="dashboard-resource-card">
            <div class="dashboard-resource-header">
                <h4>${resource.title}</h4>
                <span class="status-badge ${resource.available ? 'available' : 'unavailable'}">
                    ${resource.available ? 'Available' : 'Unavailable'}
                </span>
            </div>
            <p class="dashboard-resource-category">${resource.category}</p>
            <div class="dashboard-resource-stats">
                <span><i class="fas fa-eye"></i> ${resource.views || 0} views</span>
                <span><i class="fas fa-heart"></i> ${resource.likes || 0} likes</span>
                <span><i class="fas fa-comment"></i> ${resource.messages || 0} messages</span>
            </div>
            <div class="dashboard-resource-actions">
                <button onclick="editResource('${resource._id}')" class="btn-action">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button onclick="toggleResourceStatus('${resource._id}', ${!resource.available})" class="btn-action">
                    <i class="fas fa-${resource.available ? 'pause' : 'play'}"></i> 
                    ${resource.available ? 'Deactivate' : 'Activate'}
                </button>
                <button onclick="deleteResource('${resource._id}')" class="btn-action danger">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Display my bookings
function displayMyBookings() {
    const container = document.getElementById('myBookingsList');
    if (!container) return;
    
    if (userDashboardData.myBookings.length === 0) {
        container.innerHTML = '<p class="empty-state">You haven\'t made any bookings yet.</p>';
        return;
    }
    
    const html = userDashboardData.myBookings.map(booking => `
        <div class="dashboard-booking-card">
            <div class="booking-header">
                <h4>${booking.resourceTitle}</h4>
                <span class="booking-status ${booking.status}">${booking.status}</span>
            </div>
            <div class="booking-details">
                <p><i class="fas fa-calendar"></i> ${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</p>
                <p><i class="fas fa-qrcode"></i> Code: ${booking.confirmationCode}</p>
            </div>
            <div class="booking-actions">
                <button onclick="viewBookingQR('${booking._id}')" class="btn-action">
                    <i class="fas fa-qrcode"></i> View QR
                </button>
                ${booking.status === 'confirmed' ? `
                    <button onclick="cancelBooking('${booking._id}')" class="btn-action danger">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Display dashboard stats
function displayDashboardStats() {
    const statsContainer = document.getElementById('dashboardStats');
    if (!statsContainer) return;
    
    const stats = {
        totalResources: userDashboardData.myResources.length,
        activeResources: userDashboardData.myResources.filter(r => r.available).length,
        totalBookings: userDashboardData.myBookings.length,
        activeBookings: userDashboardData.myBookings.filter(b => b.status === 'confirmed').length
    };
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <i class="fas fa-box"></i>
            <div class="stat-content">
                <h3>${stats.totalResources}</h3>
                <p>Total Resources</p>
            </div>
        </div>
        <div class="stat-card">
            <i class="fas fa-check-circle"></i>
            <div class="stat-content">
                <h3>${stats.activeResources}</h3>
                <p>Active Resources</p>
            </div>
        </div>
        <div class="stat-card">
            <i class="fas fa-calendar-check"></i>
            <div class="stat-content">
                <h3>${stats.totalBookings}</h3>
                <p>Total Bookings</p>
            </div>
        </div>
        <div class="stat-card">
            <i class="fas fa-clock"></i>
            <div class="stat-content">
                <h3>${stats.activeBookings}</h3>
                <p>Active Bookings</p>
            </div>
        </div>
    `;
}

// Edit resource
window.editResource = async function(resourceId) {
    const resource = userDashboardData.myResources.find(r => r._id === resourceId);
    if (!resource) return;
    
    // Pre-fill form
    document.getElementById('resourceTitle').value = resource.title;
    document.getElementById('resourceDescription').value = resource.description;
    document.getElementById('resourceCategory').value = resource.category;
    document.getElementById('resourceCondition').value = resource.condition;
    
    // Switch to add resource section
    showSection('add-resource');
    showToast('Edit resource and submit', 'info');
};

// Toggle resource status
window.toggleResourceStatus = async function(resourceId, newStatus) {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ available: newStatus })
        });
        
        if (response.ok) {
            showToast(`✅ Resource ${newStatus ? 'activated' : 'deactivated'}`, 'success');
            loadDashboardData();
        } else {
            throw new Error('Failed to update');
        }
    } catch (error) {
        console.error('Toggle error:', error);
        showToast('❌ Error updating resource', 'error');
    }
};

// Delete resource
window.deleteResource = async function(resourceId) {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Resource deleted successfully', 'success');
            loadDashboardData();
            loadResources(); // Refresh main list
        }
    } catch (error) {
        console.error('Delete error:', error);
        showToast('Error deleting resource', 'error');
    }
};

// View booking QR code
window.viewBookingQR = function(bookingId) {
    const booking = userDashboardData.myBookings.find(b => b._id === bookingId);
    if (!booking) return;
    
    const modal = document.getElementById('bookingQRModal');
    const qrImage = document.getElementById('bookingQRImage');
    
    if (modal && qrImage) {
        qrImage.src = booking.qrCode;
        modal.style.display = 'flex';
    }
};

// Cancel booking
window.cancelBooking = async function(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Booking cancelled successfully', 'success');
            loadDashboardData();
        }
    } catch (error) {
        console.error('Cancel error:', error);
        showToast('Error cancelling booking', 'error');
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeDashboard();
});
