// 🚀 Complete Platform Fixes
console.log('🚀 Loading complete platform fixes...');

// Fix 1: Ensure all resources are active (not deactivated)
async function loadAllActiveResources() {
    try {
        const response = await fetch(`${API_URL}/resources`);
        const resources = await response.json();
        
        console.log('📦 Total resources loaded:', resources.length);
        
        // Filter only available resources
        const activeResources = resources.filter(r => r.isAvailable !== false && r.available !== false);
        console.log('✅ Active resources:', activeResources.length);
        
        return activeResources;
    } catch (error) {
        console.error('❌ Error loading resources:', error);
        return [];
    }
}

// Fix 2: Enhanced Resource Detail with Edit & Review buttons
window.showResourceDetailEnhanced = async function(resourceId) {
    try {
        console.log('📋 Loading enhanced resource details for:', resourceId);
        
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        const resource = await response.json();
        
        console.log('📦 Resource loaded:', resource);
        
        const modalBody = document.getElementById('modalBody');
        const hasImages = resource.images && resource.images.length > 0;
        const currentUser = localStorage.getItem('userEmail');
        const isOwner = currentUser && currentUser === resource.ownerEmail;
        
        modalBody.innerHTML = `
            <div class="resource-detail-enhanced">
                ${hasImages ? `
                    <div class="detail-images-section">
                        <div class="main-image-container" onclick="openImageGallery(${JSON.stringify(resource.images).replace(/"/g, '&quot;')}, 0)">
                            <img src="${resource.images[0].url}" alt="${resource.title}" class="main-detail-image">
                            ${resource.images.length > 1 ? `
                                <div class="image-count-badge">
                                    <i class="fas fa-images"></i> ${resource.images.length} Photos - Click to view all
                                </div>
                            ` : ''}
                        </div>
                        ${resource.images.length > 1 ? `
                            <div class="thumbnail-strip">
                                ${resource.images.slice(0, 5).map((img, index) => `
                                    <img src="${img.url}" 
                                         alt="Thumbnail ${index + 1}" 
                                         class="detail-thumbnail"
                                         onclick="openImageGallery(${JSON.stringify(resource.images).replace(/"/g, '&quot;')}, ${index})">
                                `).join('')}
                                ${resource.images.length > 5 ? `
                                    <div class="more-images-indicator" onclick="openImageGallery(${JSON.stringify(resource.images).replace(/"/g, '&quot;')}, 5)">
                                        +${resource.images.length - 5} more
                                    </div>
                                ` : ''}
                            </div>
                        ` : ''}
                    </div>
                ` : `
                    <div class="no-image-placeholder">
                        <i class="fas fa-image"></i>
                        <p>No images available</p>
                    </div>
                `}

                <div class="resource-header-actions">
                    <div>
                        <h2>${resource.title}</h2>
                        <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>
                    </div>
                    ${isOwner ? `
                        <button class="btn-edit" onclick="editResource('${resource._id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    ` : ''}
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-align-left"></i> Description</h3>
                    <p>${resource.description}</p>
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> Owner Information</h3>
                    <p><strong>Name:</strong> ${resource.owner}</p>
                    ${resource.ownerEmail ? `<p><strong>Email:</strong> ${resource.ownerEmail}</p>` : ''}
                    ${resource.phone ? `<p><strong>Phone:</strong> ${resource.phone}</p>` : ''}
                    <p><strong>Address:</strong> ${resource.address || 'Not specified'}</p>
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-chart-line"></i> Statistics</h3>
                    <p><strong>Rating:</strong> ${'⭐'.repeat(Math.round(resource.averageRating || 0))} (${resource.totalRatings || 0} ratings)</p>
                    <p><strong>Views:</strong> ${resource.views || 0}</p>
                    <p><strong>Posted:</strong> ${new Date(resource.createdAt).toLocaleDateString()}</p>
                </div>

                <div class="detail-section">
                    <h3><i class="fas fa-hand-pointer"></i> Actions</h3>
                    <div class="action-buttons">
                        <button onclick="openChatForResource('${resource._id}', '${resource.title.replace(/'/g, "\\'")}');" class="btn btn-primary">
                            <i class="fas fa-comments"></i> Chat with Owner
                        </button>
                        <button onclick="openBookingForResource('${resource._id}');" class="btn btn-success">
                            <i class="fas fa-calendar-check"></i> Book Resource
                        </button>
                    </div>
                </div>

                <!-- Reviews Section -->
                <div class="detail-section reviews-section">
                    <div class="section-header-flex">
                        <h3><i class="fas fa-star"></i> Reviews & Ratings</h3>
                        <button onclick="openReviewForm('${resource._id}')" class="btn btn-secondary">
                            <i class="fas fa-plus"></i> Add Review
                        </button>
                    </div>
                    <div id="reviewsList-${resource._id}">
                        <div class="loading-reviews">
                            <i class="fas fa-spinner fa-spin"></i> Loading reviews...
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load reviews
        loadReviewsForResource(resource._id);

        document.getElementById('resourceModal').style.display = 'block';
        
        console.log('✅ Enhanced resource detail displayed');
    } catch (error) {
        console.error('❌ Error loading resource detail:', error);
        showToast('Error loading resource details', 'error');
    }
};

// Fix 3: Load Reviews Function
async function loadReviewsForResource(resourceId) {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        const resource = await response.json();
        
        const reviewsList = document.getElementById(`reviewsList-${resourceId}`);
        
        if (!resource.comments || resource.comments.length === 0) {
            reviewsList.innerHTML = `
                <div class="no-reviews">
                    <i class="fas fa-comment-slash"></i>
                    <p>No reviews yet. Be the first to review!</p>
                </div>
            `;
            return;
        }
        
        reviewsList.innerHTML = resource.comments.map(comment => `
            <div class="review-card">
                <div class="review-header">
                    <div class="reviewer-info">
                        <div class="reviewer-avatar">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div>
                            <h4>${comment.username}</h4>
                            <div class="review-rating">
                                ${'⭐'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}
                            </div>
                        </div>
                    </div>
                    <span class="review-date">${new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p class="review-text">${comment.text}</p>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

// Fix 4: Open Review Form
window.openReviewForm = function(resourceId) {
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="review-form-container">
            <h2><i class="fas fa-star"></i> Add Your Review</h2>
            <form id="reviewForm" onsubmit="submitReview(event, '${resourceId}')">
                <div class="form-group">
                    <label><i class="fas fa-user"></i> Your Name *</label>
                    <input type="text" id="reviewUsername" required placeholder="Enter your name">
                </div>
                
                <div class="form-group">
                    <label><i class="fas fa-star"></i> Rating *</label>
                    <div class="star-rating-input">
                        ${[5,4,3,2,1].map(num => `
                            <input type="radio" id="star${num}" name="rating" value="${num}" ${num === 5 ? 'checked' : ''}>
                            <label for="star${num}">⭐</label>
                        `).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label><i class="fas fa-comment"></i> Your Review *</label>
                    <textarea id="reviewText" rows="5" required placeholder="Share your experience..."></textarea>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="showResourceDetailEnhanced('${resourceId}')">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-check"></i> Submit Review
                    </button>
                </div>
            </form>
        </div>
    `;
};

// Fix 5: Submit Review
window.submitReview = async function(e, resourceId) {
    e.preventDefault();
    
    const username = document.getElementById('reviewUsername').value;
    const rating = parseInt(document.querySelector('input[name="rating"]:checked').value);
    const text = document.getElementById('reviewText').value;
    
    try {
        showLoading('Submitting review...');
        
        const response = await fetch(`${API_URL}/resources/${resourceId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, rating, text })
        });
        
        hideLoading();
        
        if (response.ok) {
            showToast('✅ Review submitted successfully!', 'success');
            showResourceDetailEnhanced(resourceId);
        } else {
            showToast('❌ Failed to submit review', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error submitting review:', error);
        showToast('❌ Error submitting review', 'error');
    }
};

// Fix 6: Edit Resource
window.editResource = function(resourceId) {
    showToast('Edit functionality - Loading...', 'info');
    
    // Redirect to edit page or show edit form
    fetch(`${API_URL}/resources/${resourceId}`)
        .then(res => res.json())
        .then(resource => {
            // Pre-fill Add Resource form with existing data
            document.getElementById('title').value = resource.title;
            document.getElementById('description').value = resource.description;
            document.getElementById('category').value = resource.category;
            document.getElementById('owner').value = resource.owner;
            document.getElementById('ownerEmail').value = resource.ownerEmail || '';
            document.getElementById('phone').value = resource.phone || '';
            document.getElementById('address').value = resource.address || '';
            document.getElementById('latitude').value = resource.location.coordinates[1];
            document.getElementById('longitude').value = resource.location.coordinates[0];
            
            // Store resource ID for update
            window.editingResourceId = resourceId;
            
            // Change form button text
            const submitBtn = document.querySelector('#addResourceForm button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Resource';
            }
            
            // Close modal and show add section
            document.getElementById('resourceModal').style.display = 'none';
            showSection('add');
            
            showToast('✅ Edit mode activated', 'success');
        })
        .catch(error => {
            console.error('Error loading resource for edit:', error);
            showToast('❌ Error loading resource', 'error');
        });
};

// Override showResourceDetail to use enhanced version
if (typeof window.showResourceDetail !== 'undefined') {
    window.showResourceDetail = window.showResourceDetailEnhanced;
    console.log('✅ showResourceDetail overridden with enhanced version');
}

console.log('✅ Complete platform fixes loaded!');
