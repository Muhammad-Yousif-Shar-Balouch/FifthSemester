// API Configuration - Use global from config.js
// Create local reference for convenience
const API_URL = window.API_URL || 'http://localhost:3000/api';
let currentLocation = { lat: 31.5204, lon: 74.3587 }; // Default: Lahore, Pakistan

// App State
let allResources = [];
let currentUser = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    
    // Handle browser back/forward buttons
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            showSection(hash);
        }
    });
});

function initializeApp() {
    // Check for hash in URL (e.g., index.html#dashboard)
    const hash = window.location.hash.substring(1); // Remove # symbol
    if (hash) {
        // Delay slightly to ensure DOM is ready
        setTimeout(() => {
            showSection(hash);
        }, 100);
    }
    
    // Load resources
    loadResources();
    
    // Get user's location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                currentLocation.lat = position.coords.latitude;
                currentLocation.lon = position.coords.longitude;
                showToast('Location detected successfully', 'success');
                loadResources();
            },
            (error) => {
                console.log('Location error:', error);
                showToast('Using default location', 'warning');
            }
        );
    }
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            showSection(section);
        });
    });

    // Add Resource Form
    const form = document.getElementById('addResourceForm');
    if (form) {
        form.addEventListener('submit', handleAddResource);
    }

    // Search and filter
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(loadResources, 500));
    }

    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', loadResources);
    }

    // Add Resource Form - Real-time validation
    const ownerEmailInput = document.getElementById('ownerEmail');
    if (ownerEmailInput) {
        ownerEmailInput.addEventListener('input', validateResourceEmail);
    }

    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', validateResourcePhone);
    }
}

// Validate email in Add Resource form
function validateResourceEmail(e) {
    const emailInput = e.target;
    const email = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailPattern.test(email)) {
        emailInput.style.borderColor = '#dc3545';
        emailInput.classList.add('invalid');
        emailInput.classList.remove('valid');
    } else if (email) {
        emailInput.style.borderColor = '#28a745';
        emailInput.classList.add('valid');
        emailInput.classList.remove('invalid');
    } else {
        emailInput.style.borderColor = '';
        emailInput.classList.remove('valid', 'invalid');
    }
}

// Validate phone in Add Resource form
function validateResourcePhone(e) {
    const phoneInput = e.target;
    // Allow only numbers, spaces, +, -, ()
    phoneInput.value = phoneInput.value.replace(/[^\d\s\+\-\(\)]/g, '');
    
    const phoneDigits = phoneInput.value.replace(/\D/g, '');
    if (phoneInput.value && phoneDigits.length >= 10) {
        phoneInput.style.borderColor = '#28a745';
        phoneInput.classList.add('valid');
        phoneInput.classList.remove('invalid');
    } else if (phoneInput.value) {
        phoneInput.style.borderColor = '#dc3545';
        phoneInput.classList.add('invalid');
        phoneInput.classList.remove('valid');
    } else {
        phoneInput.style.borderColor = '';
        phoneInput.classList.remove('valid', 'invalid');
    }
}

// Navigation
function showSection(sectionId) {
    // 🔒 SECURITY: Check access permissions
    if (sectionId === 'dashboard') {
        if (!requireLogin('view dashboard')) {
            return;
        }
    }
    
    if (sectionId === 'admin') {
        if (!requireAdmin('access admin panel')) {
            return;
        }
    }
    
    if (sectionId === 'add') {
        if (!requireLogin('add a resource')) {
            return;
        }
    }
    
    // Update URL hash without triggering hashchange event
    if (window.location.hash !== `#${sectionId}`) {
        window.history.pushState(null, null, `#${sectionId}`);
    }
    
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === sectionId) {
            link.classList.add('active');
        }
    });

    // Load section-specific data
    if (sectionId === 'dashboard') {
        if (typeof loadDashboardData === 'function') {
            loadDashboardData();
        }
    } else if (sectionId === 'admin') {
        if (typeof initializeAdminPanel === 'function') {
            initializeAdminPanel();
        }
    } else if (sectionId === 'map') {
        if (typeof initializeMap === 'function') {
            setTimeout(initializeMap, 100);
        }
    } else if (sectionId === 'stats') {
        if (typeof initializeStats === 'function') {
            setTimeout(initializeStats, 100);
        }
    }
}

// Load Resources
async function loadResources() {
    try {
        const searchQuery = document.getElementById('searchInput')?.value || '';
        const category = document.getElementById('categoryFilter')?.value || 'All';
        const distance = document.getElementById('distanceFilter')?.value || 5000;

        let url = `${API_URL}/resources?lat=${currentLocation.lat}&lon=${currentLocation.lon}&distance=${distance}`;
        
        if (category !== 'All') {
            url += `&category=${category}`;
        }
        
        if (searchQuery) {
            url += `&search=${encodeURIComponent(searchQuery)}`;
        }

        const response = await fetch(url);
        allResources = await response.json();

        // Update UI
        displayResources(allResources, 'resourcesGrid');
        displayResources(allResources.slice(0, 6), 'featuredResources');
        updateStats();
    } catch (error) {
        console.error('Error loading resources:', error);
        showToast('Error loading resources', 'error');
    }
}

// Display Resources
function displayResources(resources, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (resources.length === 0) {
        container.innerHTML = '<p class="loading">No resources found</p>';
        return;
    }

    container.innerHTML = resources.map(resource => {
        const hasImages = resource.images && resource.images.length > 0;
        const mainImage = hasImages ? resource.images[0].url : '';
        const isFav = window.isFavorite ? window.isFavorite(resource._id) : false;
        
        return `
            <div class="resource-card" style="position: relative;">
                <button class="favorite-btn ${isFav ? 'active' : ''}" 
                        onclick="event.stopPropagation(); window.toggleFavorite('${resource._id}')"
                        style="position: absolute; top: 10px; right: 10px; background: white; border: none; width: 40px; height: 40px; border-radius: 50%; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.2); z-index: 10; display: flex; align-items: center; justify-content: center; font-size: 18px; transition: all 0.3s;">
                    <i class="fas fa-heart" style="color: ${isFav ? '#f5576c' : '#cbd5e0'};"></i>
                </button>
                <div onclick="showResourceDetail('${resource._id}')">
                    ${hasImages ? `
                        <div class="resource-image">
                            <img src="${mainImage}" alt="${resource.title}" onerror="this.parentElement.style.display='none'">
                            ${resource.images.length > 1 ? `<span class="image-count"><i class="fas fa-images"></i> ${resource.images.length}</span>` : ''}
                        </div>
                    ` : ''}
                    <div class="resource-header">
                        <h3>${resource.title}</h3>
                        <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>
                    </div>
                    <p>${resource.description}</p>
                    <div class="resource-meta">
                        <span><i class="fas fa-user"></i> ${resource.owner}</span>
                        <div class="resource-rating">
                            <span class="stars">${'⭐'.repeat(Math.round(resource.averageRating || 0))}</span>
                            <span>(${resource.totalRatings || 0})</span>
                        </div>
                    </div>
                    <div class="resource-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${resource.address || 'Location available'}</span>
                        <span><i class="fas fa-eye"></i> ${resource.views || 0} views</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Update favorites count if function exists
    if (window.updateFavoritesCount) {
        window.updateFavoritesCount();
    }
}

// Show Resource Detail
async function showResourceDetail(resourceId) {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        const resource = await response.json();

        const commentsResponse = await fetch(`${API_URL}/resources/${resourceId}/comments`);
        const comments = await commentsResponse.json();

        const modalBody = document.getElementById('modalBody');
        
        // Check if resource has images
        const hasImages = resource.images && resource.images.length > 0;
        const imagesHTML = hasImages ? `
            <div class="detail-section">
                <h3><i class="fas fa-images"></i> Images</h3>
                <div class="resource-images-grid">
                    ${resource.images.map((img, index) => `
                        <img src="${img.url}" 
                             alt="Resource image ${index + 1}" 
                             onclick="openImageGallery(${JSON.stringify(resource.images)}, ${index})"
                             style="width: 100%; max-width: 200px; height: 150px; object-fit: cover; border-radius: 8px; cursor: pointer; margin: 5px;">
                    `).join('')}
                </div>
            </div>
        ` : '';
        
        modalBody.innerHTML = `
            <div class="resource-detail">
                <div class="resource-header">
                    <h2>${resource.title}</h2>
                    <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>
                </div>
                
                ${imagesHTML}
                
                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> Description</h3>
                    <p>${resource.description}</p>
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-user"></i> Owner Information</h3>
                    <p><strong>Name:</strong> ${resource.owner}</p>
                    ${resource.ownerEmail ? `<p><strong>Email:</strong> ${resource.ownerEmail}</p>` : ''}
                    ${resource.phone ? `<p><strong>Phone:</strong> ${resource.phone}</p>` : ''}
                    ${resource.address ? `<p><strong>Address:</strong> ${resource.address}</p>` : ''}
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-chart-line"></i> Statistics</h3>
                    <p><strong>Rating:</strong> ${'⭐'.repeat(Math.round(resource.averageRating || 0))} (${resource.totalRatings || 0} ratings)</p>
                    <p><strong>Views:</strong> ${resource.views || 0}</p>
                    <p><strong>Posted:</strong> ${new Date(resource.createdAt).toLocaleDateString()}</p>
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-hand-pointer"></i> Actions</h3>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 15px;">
                        <button onclick="openChatForResource('${resource._id}', '${resource.title.replace(/'/g, "\\'")}');" class="btn btn-primary">
                            <i class="fas fa-comments"></i> Chat with Owner
                        </button>
                        <button onclick="openBookingForResource('${resource._id}');" class="btn btn-success">
                            <i class="fas fa-calendar-check"></i> Book Resource
                        </button>
                    </div>
                </div>

                <div class="comment-section">
                    <h3><i class="fas fa-comments"></i> Real-Time Chat & Reviews</h3>
                    
                    <div class="chat-info-box" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px; margin-bottom: 20px; text-align: center;">
                        <i class="fas fa-comment-dots" style="font-size: 48px; margin-bottom: 10px; opacity: 0.9;"></i>
                        <h4 style="margin: 10px 0; font-size: 20px;">💬 Start a Conversation!</h4>
                        <p style="opacity: 0.9; margin-bottom: 15px;">Chat directly with the resource owner in real-time</p>
                        <button onclick="openChatForResource('${resource._id}', '${resource.title.replace(/'/g, "\\'")}')" 
                                style="background: white; color: #667eea; border: none; padding: 12px 30px; border-radius: 25px; font-weight: 600; cursor: pointer; font-size: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                            <i class="fas fa-comments"></i> Open Chat
                        </button>
                    </div>

                    <div style="background: #f8f9fa; padding: 20px; border-radius: 12px; border-left: 4px solid #667eea;">
                        <h4 style="margin-top: 0; color: #667eea;"><i class="fas fa-lightbulb"></i> Why Real-Time Chat?</h4>
                        <ul style="margin: 15px 0; padding-left: 20px; line-height: 1.8;">
                            <li><strong>Instant Responses</strong> - Get answers immediately</li>
                            <li><strong>Direct Communication</strong> - Talk directly with the owner</li>
                            <li><strong>Problem Solving</strong> - Discuss issues and solutions in real-time</li>
                            <li><strong>Booking Details</strong> - Clarify dates, prices, and requirements</li>
                            <li><strong>Build Trust</strong> - Personal interaction before booking</li>
                        </ul>
                    </div>

                    <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
                        <p style="margin: 0;"><strong><i class="fas fa-info-circle"></i> Quick Tip:</strong> Click "Chat with Owner" button above or at the top to start chatting! No email required - chat as Guest or set your name.</p>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('resourceModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading resource detail:', error);
        showToast('Error loading resource details', 'error');
    }
}

// Handle Add Resource
async function handleAddResource(e) {
    e.preventDefault();

    // 🔒 SECURITY: Require login to add resources
    if (!requireLogin('add a resource')) {
        return;
    }

    // Validate required fields
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const category = document.getElementById('category').value;
    const owner = document.getElementById('owner').value.trim();
    const ownerEmail = document.getElementById('ownerEmail').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const latitude = document.getElementById('latitude').value;
    const longitude = document.getElementById('longitude').value;

    // Validation checks
    if (!title || !description || !category || !owner || !ownerEmail || !phone || !address) {
        showToast('❌ Please fill in all required fields', 'error');
        return;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(ownerEmail)) {
        showToast('❌ Please enter a valid email address', 'error');
        return;
    }

    // Phone validation
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        showToast('❌ Please enter a valid phone number (at least 10 digits)', 'error');
        return;
    }

    // Location validation
    if (!latitude || !longitude) {
        showToast('❌ Please provide location coordinates (use "Use My Location" button)', 'error');
        return;
    }

    // Upload images first if any selected
    let uploadedImages = [];
    if (typeof uploadImages === 'function' && selectedImages && selectedImages.length > 0) {
        uploadedImages = await uploadImages();
    }

    const formData = {
        title,
        description,
        category,
        owner,
        ownerEmail,
        phone,
        address,
        location: {
            type: 'Point',
            coordinates: [
                parseFloat(longitude),
                parseFloat(latitude)
            ]
        },
        images: uploadedImages
    };

    try {
        showLoading('Publishing your resource...');
        
        const response = await fetch(`${API_URL}/resources`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        hideLoading();

        if (response.ok) {
            showToast('✅ Resource published successfully!', 'success');
            e.target.reset();
            
            // Clear image preview
            if (document.getElementById('imagePreview')) {
                document.getElementById('imagePreview').innerHTML = '';
            }
            if (typeof selectedImages !== 'undefined') {
                selectedImages = [];
            }
            
            // Clear location status
            const locationStatus = document.getElementById('locationStatus');
            if (locationStatus) {
                locationStatus.innerHTML = '';
            }
            
            loadResources();
            showSection('browse');
        } else {
            const error = await response.json();
            showToast(error.message || '❌ Error adding resource', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error adding resource:', error);
        showToast('❌ Error adding resource. Please try again.', 'error');
    }
}

// Handle Add Comment
async function handleAddComment(e, resourceId) {
    e.preventDefault();

    const commentData = {
        username: document.getElementById('commentUsername').value,
        rating: parseInt(document.getElementById('commentRating').value),
        text: document.getElementById('commentText').value
    };

    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(commentData)
        });

        if (response.ok) {
            showToast('Review added successfully!', 'success');
            closeModal();
            showResourceDetail(resourceId);
        } else {
            const error = await response.json();
            showToast(error.message || 'Error adding review', 'error');
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        showToast('Error adding review', 'error');
    }
}

// Get Current Location
function getCurrentLocation() {
    const locationStatus = document.getElementById('locationStatus');
    
    if (!navigator.geolocation) {
        showToast('❌ Geolocation is not supported by your browser', 'error');
        if (locationStatus) {
            locationStatus.innerHTML = '<span style="color: #dc3545;"><i class="fas fa-times-circle"></i> Not supported</span>';
        }
        return;
    }

    // Show loading status
    if (locationStatus) {
        locationStatus.innerHTML = '<span style="color: #ffc107;"><i class="fas fa-spinner fa-spin"></i> Detecting location...</span>';
    }
    showToast('📍 Detecting your location...', 'info');

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude.toFixed(6);
            const lng = position.coords.longitude.toFixed(6);
            
            document.getElementById('latitude').value = lat;
            document.getElementById('longitude').value = lng;
            
            if (locationStatus) {
                locationStatus.innerHTML = `<span style="color: #28a745;"><i class="fas fa-check-circle"></i> Location detected: ${lat}, ${lng}</span>`;
            }
            showToast('✅ Location detected successfully!', 'success');
        },
        (error) => {
            let errorMsg = 'Unable to detect location';
            if (error.code === 1) {
                errorMsg = 'Location permission denied';
            } else if (error.code === 2) {
                errorMsg = 'Location unavailable';
            } else if (error.code === 3) {
                errorMsg = 'Location request timeout';
            }
            
            if (locationStatus) {
                locationStatus.innerHTML = `<span style="color: #dc3545;"><i class="fas fa-exclamation-circle"></i> ${errorMsg}</span>`;
            }
            showToast(`❌ ${errorMsg}`, 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Update Stats
function updateStats() {
    const totalResourcesEl = document.getElementById('totalResources');
    if (totalResourcesEl) {
        totalResourcesEl.textContent = allResources.length;
    }
}

// Load Resources by Category
function loadResourcesByCategory(category) {
    showSection('browse');
    setTimeout(() => {
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.value = category;
            loadResources();
        }
    }, 100);
}

// Modal Functions
function closeModal() {
    document.getElementById('resourceModal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('resourceModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';

    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// Utility: Debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Clear All Filters
window.clearAllFilters = function() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = 'All';
    document.getElementById('ratingFilter').value = '0';
    document.getElementById('distanceFilter').value = '1000';
    document.getElementById('sortFilter').value = 'newest';
    document.getElementById('availableOnly').checked = false;
    
    loadResources();
    showToast('Filters cleared', 'info');
};

// Apply Filters (simplified version)
window.applyFilters = function() {
    loadResources();
};

// Find Near Me (placeholder - will work with geolocation)
window.findNearMe = function() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                localStorage.setItem('userLat', latitude);
                localStorage.setItem('userLng', longitude);
                document.getElementById('distanceFilter').value = '5';
                showToast('📍 Location detected! Showing nearby resources', 'success');
                loadResources();
            },
            (error) => {
                showToast('❌ Please allow location access to use this feature', 'error');
            }
        );
    } else {
        showToast('❌ Geolocation not supported by your browser', 'error');
    }
};

// View My Bookings
window.viewMyBookings = function() {
    showSection('dashboard');
    // Auto-scroll to bookings section
    setTimeout(() => {
        const bookingsSection = document.getElementById('myBookingsList');
        if (bookingsSection) {
            bookingsSection.scrollIntoView({ behavior: 'smooth' });
        }
    }, 300);
};
