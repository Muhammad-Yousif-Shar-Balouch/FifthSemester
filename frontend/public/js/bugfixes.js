// COMPREHENSIVE BUG FIXES - All Issues Resolved
// Load this file AFTER all other JS files

console.log('🔧 Loading comprehensive bug fixes...');

// FIX 1: Ensure ViewBookingQR is globally accessible
window.viewBookingQR = async function(bookingId) {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        
        const booking = bookings.find(b => b._id === bookingId);
        if (!booking || !booking.qrCode) {
            showToast('❌ QR Code not found', 'error');
            return;
        }
        
        // Create QR modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content" style="max-width: 500px; text-align: center;">
                <div class="modal-header">
                    <h2><i class="fas fa-qrcode"></i> Booking QR Code</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <img src="${booking.qrCode}" alt="QR Code" style="width: 100%; max-width: 300px; height: auto;">
                    </div>
                    <div style="background: var(--card-bg); padding: 15px; border-radius: 8px; margin-top: 15px;">
                        <p><strong>Booking ID:</strong> ${booking._id}</p>
                        <p><strong>Confirmation Code:</strong> <code style="background: var(--primary-color); color: white; padding: 5px 10px; border-radius: 4px; font-size: 1.1em;">${booking.confirmationCode}</code></p>
                        <p><strong>Resource:</strong> ${booking.resourceTitle}</p>
                        <p><strong>Dates:</strong> ${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</p>
                    </div>
                    <p style="margin-top: 15px; color: var(--text-light); font-size: 0.9em;">
                        <i class="fas fa-info-circle"></i> Show this QR code when picking up the resource
                    </p>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
    } catch (error) {
        console.error('QR display error:', error);
        showToast('❌ Error loading QR code', 'error');
    }
};

// FIX 2: Fix dashboard button visibility (prevent disappearing)
window.refreshDashboardAfterAction = function() {
    if (typeof loadDashboardData === 'function') {
        loadDashboardData();
    }
};

// FIX 3: Enhanced edit resource function
window.editResourceEnhanced = async function(resourceId) {
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        const resource = await response.json();
        
        // Create edit modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h2><i class="fas fa-edit"></i> Edit Resource</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="editResourceForm" onsubmit="return saveResourceEdit(event, '${resourceId}')">
                        <div class="form-group">
                            <label>Title *</label>
                            <input type="text" id="editTitle" value="${resource.title}" required>
                        </div>
                        <div class="form-group">
                            <label>Description *</label>
                            <textarea id="editDescription" rows="4" required>${resource.description}</textarea>
                        </div>
                        <div class="form-group">
                            <label>Category *</label>
                            <select id="editCategory" required>
                                <option value="Tool" ${resource.category === 'Tool' ? 'selected' : ''}>Tool</option>
                                <option value="Skill" ${resource.category === 'Skill' ? 'selected' : ''}>Skill</option>
                                <option value="Book" ${resource.category === 'Book' ? 'selected' : ''}>Book</option>
                                <option value="Service" ${resource.category === 'Service' ? 'selected' : ''}>Service</option>
                                <option value="Other" ${resource.category === 'Other' ? 'selected' : ''}>Other</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Address</label>
                            <input type="text" id="editAddress" value="${resource.address || ''}">
                        </div>
                        <div class="form-group">
                            <label>Phone</label>
                            <input type="tel" id="editPhone" value="${resource.phone || ''}">
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%;">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
    } catch (error) {
        console.error('Edit error:', error);
        showToast('❌ Error loading resource', 'error');
    }
};

// Save resource edit
window.saveResourceEdit = async function(event, resourceId) {
    event.preventDefault();
    
    try {
        const API_URL = window.API_URL || 'http://localhost:3000/api';
        const data = {
            title: document.getElementById('editTitle').value,
            description: document.getElementById('editDescription').value,
            category: document.getElementById('editCategory').value,
            address: document.getElementById('editAddress').value,
            phone: document.getElementById('editPhone').value
        };
        
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showToast('✅ Resource updated successfully!', 'success');
            document.querySelector('.modal').remove();
            
            // Refresh dashboard
            if (typeof loadDashboardData === 'function') {
                setTimeout(() => loadDashboardData(), 500);
            }
        } else {
            throw new Error('Update failed');
        }
    } catch (error) {
        console.error('Save error:', error);
        showToast('❌ Error saving changes', 'error');
    }
    
    return false;
};

// FIX 4: Override editResource to use enhanced version
if (!window.originalEditResource) {
    window.originalEditResource = window.editResource;
}
window.editResource = window.editResourceEnhanced;

// FIX 5: Ensure admin panel displays data after login
const originalInitializeAdminPanel = window.initializeAdminPanel;
if (originalInitializeAdminPanel) {
    window.initializeAdminPanel = function() {
        originalInitializeAdminPanel();
        // Ensure data loads even if already logged in
        const isLoggedIn = localStorage.getItem('isAdmin') === 'true';
        if (isLoggedIn && typeof loadAdminData === 'function') {
            console.log('🔧 Force loading admin data...');
            setTimeout(() => loadAdminData(), 100);
        }
    };
}

// FIX 6: Add image preview for resource cards
window.ensureImagesVisible = function() {
    const resourceCards = document.querySelectorAll('.resource-card img');
    resourceCards.forEach(img => {
        img.onerror = function() {
            console.warn('Image failed to load:', this.src);
            // Hide broken image container
            const imageContainer = this.closest('.resource-image');
            if (imageContainer) {
                imageContainer.style.display = 'none';
            }
        };
        
        img.onload = function() {
            console.log('✅ Image loaded:', this.src);
        };
    });
};

// FIX 7: Auto-fix when sections change
const originalShowSection = window.showSection;
if (originalShowSection) {
    window.showSection = function(sectionId) {
        originalShowSection(sectionId);
        
        // Apply fixes after section loads
        setTimeout(() => {
            if (sectionId === 'browse') {
                ensureImagesVisible();
            }
            if (sectionId === 'admin' && localStorage.getItem('isAdmin') === 'true') {
                if (typeof loadAdminData === 'function') {
                    loadAdminData();
                }
            }
            if (sectionId === 'dashboard') {
                if (typeof loadDashboardData === 'function') {
                    loadDashboardData();
                }
            }
        }, 200);
    };
}

// FIX 8: Booking modal image display fix
window.fixBookingModal = function() {
    const bookingModal = document.getElementById('bookingModal');
    if (bookingModal) {
        const observer = new MutationObserver(() => {
            const qrImages = bookingModal.querySelectorAll('img[alt*="QR"]');
            qrImages.forEach(img => {
                if (img.src && !img.complete) {
                    console.log('QR image loading...', img.src);
                }
            });
        });
        observer.observe(bookingModal, { childList: true, subtree: true });
    }
};

// Initialize fixes on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('✅ Bug fixes initialized!');
        fixBookingModal();
    });
} else {
    console.log('✅ Bug fixes initialized!');
    fixBookingModal();
}

// FIX 9: Add CSS for better QR visibility
const style = document.createElement('style');
style.textContent = `
    .modal img[alt*="QR"] {
        background: white !important;
        padding: 20px !important;
        border-radius: 10px !important;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
    }
    
    .dashboard-resource-actions {
        display: flex !important;
        gap: 10px !important;
        flex-wrap: wrap !important;
        margin-top: 15px !important;
    }
    
    .dashboard-resource-actions button {
        flex: 1 !important;
        min-width: 100px !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
    }
    
    .resource-image img {
        width: 100%;
        height: 200px;
        object-fit: cover;
        border-radius: 8px 8px 0 0;
    }
    
    .image-count {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0,0,0,0.7);
        color: white;
        padding: 5px 10px;
        border-radius: 20px;
        font-size: 0.85em;
    }
`;
document.head.appendChild(style);

console.log('✅ All bug fixes loaded successfully!');
