/* 🚀 Next Level Dashboard - Enhanced Edition */

// Global variables
let currentEditingResourceId = null;
let dashboardChart = null;

// Initialize enhanced dashboard
function initializeEnhancedDashboard() {
    loadUserResources();
    setupDashboardEventListeners();
    initializeDashboardCharts();
}

// Load user's resources properly
async function loadUserResources() {
    try {
        const userEmail = localStorage.getItem('userEmail');
        if (!userEmail) {
            console.log('No user email found');
            return;
        }

        const response = await fetch(`${API_URL}/resources`);
        if (!response.ok) throw new Error('Failed to fetch resources');
        
        const allResources = await response.json();
        
        // Filter user's resources
        const userResources = allResources.filter(r => 
            r.ownerEmail === userEmail || r.owner === localStorage.getItem('userName')
        );
        
        console.log('User resources loaded:', userResources.length);
        displayUserResourcesEnhanced(userResources);
        updateDashboardStats(userResources);
        
    } catch (error) {
        console.error('Error loading user resources:', error);
        showToast('Error loading your resources', 'error');
    }
}

// Display user resources with next-level UI
function displayUserResourcesEnhanced(resources) {
    const container = document.getElementById('myResourcesList');
    if (!container) return;
    
    if (resources.length === 0) {
        container.innerHTML = `
            <div class="empty-state-enhanced">
                <div class="empty-icon">
                    <i class="fas fa-box-open"></i>
                </div>
                <h3>No Resources Yet</h3>
                <p>Start sharing by adding your first resource!</p>
                <button onclick="showSection('add')" class="btn btn-primary btn-large">
                    <i class="fas fa-plus"></i> Add Your First Resource
                </button>
            </div>
        `;
        return;
    }
    
    const html = resources.map(resource => `
        <div class="resource-card-enhanced" data-id="${resource._id}">
            <div class="resource-card-header">
                <div class="resource-title-section">
                    <h3>${resource.title}</h3>
                    <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>
                </div>
                <div class="resource-status-toggle">
                    <label class="toggle-switch">
                        <input type="checkbox" 
                               ${resource.isAvailable !== false && resource.available !== false ? 'checked' : ''} 
                               onchange="toggleResourceAvailability('${resource._id}', this.checked)">
                        <span class="toggle-slider"></span>
                    </label>
                    <span class="status-label">
                        ${resource.isAvailable !== false && resource.available !== false ? 'Active' : 'Inactive'}
                    </span>
                </div>
            </div>
            
            <p class="resource-description">${resource.description}</p>
            
            <div class="resource-stats-row">
                <div class="stat-item">
                    <i class="fas fa-eye"></i>
                    <span>${resource.views || 0}</span>
                    <small>Views</small>
                </div>
                <div class="stat-item">
                    <i class="fas fa-heart"></i>
                    <span>${resource.likes || 0}</span>
                    <small>Likes</small>
                </div>
                <div class="stat-item">
                    <i class="fas fa-star"></i>
                    <span>${resource.averageRating ? resource.averageRating.toFixed(1) : '0.0'}</span>
                    <small>Rating</small>
                </div>
                <div class="stat-item">
                    <i class="fas fa-comment"></i>
                    <span>${resource.totalRatings || 0}</span>
                    <small>Reviews</small>
                </div>
            </div>
            
            <div class="resource-actions-enhanced">
                <button onclick="editResourceEnhanced('${resource._id}')" class="btn-action primary">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button onclick="viewResourceAnalytics('${resource._id}')" class="btn-action info">
                    <i class="fas fa-chart-line"></i> Analytics
                </button>
                <button onclick="duplicateResource('${resource._id}')" class="btn-action secondary">
                    <i class="fas fa-copy"></i> Duplicate
                </button>
                <button onclick="deleteResourceEnhanced('${resource._id}')" class="btn-action danger">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Toggle resource availability
window.toggleResourceAvailability = async function(resourceId, isActive) {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                isAvailable: isActive,
                available: isActive
            })
        });
        
        if (!response.ok) throw new Error('Failed to update');
        
        showToast(isActive ? '✅ Resource activated' : '⏸️ Resource deactivated', 'success');
        
        // Update status label
        const card = document.querySelector(`[data-id="${resourceId}"]`);
        if (card) {
            const label = card.querySelector('.status-label');
            if (label) label.textContent = isActive ? 'Active' : 'Inactive';
        }
        
        // Reload to update stats
        setTimeout(() => loadUserResources(), 500);
        
    } catch (error) {
        console.error('Toggle error:', error);
        showToast('❌ Failed to update resource status', 'error');
        
        // Revert checkbox
        const checkbox = document.querySelector(`[data-id="${resourceId}"] input[type="checkbox"]`);
        if (checkbox) checkbox.checked = !isActive;
    }
};

// Enhanced edit function
window.editResourceEnhanced = async function(resourceId) {
    try {
        // Fetch full resource details
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        if (!response.ok) throw new Error('Resource not found');
        
        const resource = await response.json();
        
        // Store editing ID
        currentEditingResourceId = resourceId;
        
        // Pre-fill form
        document.getElementById('resourceTitle').value = resource.title;
        document.getElementById('resourceDescription').value = resource.description;
        document.getElementById('resourceCategory').value = resource.category;
        
        // Contact fields
        if (document.getElementById('contactEmail')) {
            document.getElementById('contactEmail').value = resource.ownerEmail || '';
        }
        if (document.getElementById('contactPhone')) {
            document.getElementById('contactPhone').value = resource.phone || '';
        }
        
        // Location fields
        if (resource.location && resource.location.coordinates) {
            const [lon, lat] = resource.location.coordinates;
            if (document.getElementById('latitude')) {
                document.getElementById('latitude').value = lat;
            }
            if (document.getElementById('longitude')) {
                document.getElementById('longitude').value = lon;
            }
        }
        
        // Change submit button
        const submitBtn = document.querySelector('#addResourceForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Resource';
            submitBtn.classList.add('btn-warning');
        }
        
        // Add cancel edit button
        if (!document.getElementById('cancelEditBtn')) {
            const cancelBtn = document.createElement('button');
            cancelBtn.id = 'cancelEditBtn';
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn btn-secondary';
            cancelBtn.innerHTML = '<i class="fas fa-times"></i> Cancel Edit';
            cancelBtn.onclick = cancelEdit;
            submitBtn.parentElement.insertBefore(cancelBtn, submitBtn);
        }
        
        // Switch to add resource section
        showSection('add');
        
        // Scroll to form
        document.getElementById('addResourceForm').scrollIntoView({ behavior: 'smooth' });
        
        showToast('📝 Editing mode - Update your resource', 'info');
        
    } catch (error) {
        console.error('Edit error:', error);
        showToast('❌ Error loading resource for edit', 'error');
    }
};

// Cancel edit mode
function cancelEdit() {
    currentEditingResourceId = null;
    
    // Reset form
    document.getElementById('addResourceForm').reset();
    
    // Reset submit button
    const submitBtn = document.querySelector('#addResourceForm button[type="submit"]');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-plus"></i> Add Resource';
        submitBtn.classList.remove('btn-warning');
    }
    
    // Remove cancel button
    const cancelBtn = document.getElementById('cancelEditBtn');
    if (cancelBtn) cancelBtn.remove();
    
    showToast('Edit cancelled', 'info');
    showSection('dashboard');
}

// Override form submission to handle updates
function setupDashboardEventListeners() {
    const addResourceForm = document.getElementById('addResourceForm');
    if (addResourceForm) {
        // Store original handler
        const originalHandler = addResourceForm.onsubmit;
        
        addResourceForm.onsubmit = async function(e) {
            e.preventDefault();
            
            // If editing, update instead of create
            if (currentEditingResourceId) {
                await updateResourceEnhanced(currentEditingResourceId);
                return false;
            }
            
            // Otherwise call original handler
            if (originalHandler) {
                return originalHandler.call(this, e);
            }
            
            return false;
        };
    }
}

// Update resource
async function updateResourceEnhanced(resourceId) {
    try {
        const formData = {
            title: document.getElementById('resourceTitle').value,
            description: document.getElementById('resourceDescription').value,
            category: document.getElementById('resourceCategory').value,
            ownerEmail: document.getElementById('contactEmail')?.value,
            phone: document.getElementById('contactPhone')?.value
        };
        
        // Location
        const lat = document.getElementById('latitude')?.value;
        const lon = document.getElementById('longitude')?.value;
        if (lat && lon) {
            formData.location = {
                type: 'Point',
                coordinates: [parseFloat(lon), parseFloat(lat)]
            };
        }
        
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) throw new Error('Update failed');
        
        showToast('✅ Resource updated successfully!', 'success');
        
        // Reset form
        cancelEdit();
        
        // Reload resources
        setTimeout(() => {
            loadUserResources();
            if (typeof loadResources === 'function') loadResources();
        }, 500);
        
    } catch (error) {
        console.error('Update error:', error);
        showToast('❌ Failed to update resource', 'error');
    }
}

// Delete resource with confirmation
window.deleteResourceEnhanced = async function(resourceId) {
    // Custom confirmation modal
    const confirmed = confirm('⚠️ Are you sure you want to delete this resource?\n\nThis action cannot be undone!');
    
    if (!confirmed) return;
    
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Delete failed');
        
        showToast('🗑️ Resource deleted successfully', 'success');
        
        // Reload resources
        setTimeout(() => {
            loadUserResources();
            if (typeof loadResources === 'function') loadResources();
        }, 500);
        
    } catch (error) {
        console.error('Delete error:', error);
        showToast('❌ Failed to delete resource', 'error');
    }
};

// View resource analytics
window.viewResourceAnalytics = function(resourceId) {
    showToast('📊 Analytics feature coming soon!', 'info');
    // TODO: Implement analytics modal
};

// Duplicate resource
window.duplicateResource = async function(resourceId) {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        if (!response.ok) throw new Error('Resource not found');
        
        const resource = await response.json();
        
        // Pre-fill form with duplicate data
        document.getElementById('resourceTitle').value = resource.title + ' (Copy)';
        document.getElementById('resourceDescription').value = resource.description;
        document.getElementById('resourceCategory').value = resource.category;
        
        if (document.getElementById('contactEmail')) {
            document.getElementById('contactEmail').value = resource.ownerEmail || '';
        }
        if (document.getElementById('contactPhone')) {
            document.getElementById('contactPhone').value = resource.phone || '';
        }
        
        showSection('add');
        showToast('📋 Resource duplicated - modify and submit', 'info');
        
    } catch (error) {
        console.error('Duplicate error:', error);
        showToast('❌ Failed to duplicate resource', 'error');
    }
};

// Update dashboard stats
function updateDashboardStats(resources) {
    const activeResources = resources.filter(r => r.isAvailable !== false && r.available !== false).length;
    const totalViews = resources.reduce((sum, r) => sum + (r.views || 0), 0);
    const totalLikes = resources.reduce((sum, r) => sum + (r.likes || 0), 0);
    const avgRating = resources.length > 0 
        ? (resources.reduce((sum, r) => sum + (r.averageRating || 0), 0) / resources.length).toFixed(1)
        : '0.0';
    
    const statsContainer = document.getElementById('dashboardStats');
    if (statsContainer) {
        statsContainer.innerHTML = `
            <div class="stat-card-enhanced">
                <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-content">
                    <h3>${resources.length}</h3>
                    <p>Total Resources</p>
                </div>
            </div>
            <div class="stat-card-enhanced">
                <div class="stat-icon" style="background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-content">
                    <h3>${activeResources}</h3>
                    <p>Active Resources</p>
                </div>
            </div>
            <div class="stat-card-enhanced">
                <div class="stat-icon" style="background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);">
                    <i class="fas fa-eye"></i>
                </div>
                <div class="stat-content">
                    <h3>${totalViews}</h3>
                    <p>Total Views</p>
                </div>
            </div>
            <div class="stat-card-enhanced">
                <div class="stat-icon" style="background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);">
                    <i class="fas fa-star"></i>
                </div>
                <div class="stat-content">
                    <h3>${avgRating}</h3>
                    <p>Avg Rating</p>
                </div>
            </div>
        `;
    }
}

// Initialize charts
function initializeDashboardCharts() {
    // Will implement Chart.js visualization
    console.log('Dashboard charts initialized');
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeEnhancedDashboard);
} else {
    initializeEnhancedDashboard();
}

console.log('✅ Dashboard Enhanced JS loaded');
