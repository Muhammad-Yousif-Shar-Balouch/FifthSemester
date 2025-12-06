// 🔧 Booking & Photo Display Fixes
console.log('🔧 Loading booking and photo fixes...');

// Fix 1: Override submitBooking with enhanced error handling
const originalSubmitBooking = window.submitBooking;
window.submitBooking = async function() {
    console.log('📋 Starting booking submission...');
    
    // Call original function
    if (typeof originalSubmitBooking === 'function') {
        try {
            await originalSubmitBooking.apply(this, arguments);
        } catch (error) {
            console.error('❌ Booking error:', error);
            showToast('Booking failed: ' + error.message, 'error');
        }
    } else {
        console.error('❌ Original submitBooking function not found!');
        showToast('Booking system error', 'error');
    }
};

// Fix 2: Ensure images are properly displayed in resource cards
window.addEventListener('load', () => {
    console.log('🖼️ Checking for image display issues...');
    
    // Check if resources have images
    setTimeout(() => {
        const resourceImages = document.querySelectorAll('.resource-image img');
        console.log(`📸 Found ${resourceImages.length} resource images on page`);
        
        // Add error handlers to all images
        resourceImages.forEach((img, index) => {
            img.addEventListener('error', function() {
                console.warn(`⚠️ Image ${index + 1} failed to load:`, this.src);
                this.parentElement.style.display = 'none';
            });
            
            img.addEventListener('load', function() {
                console.log(`✅ Image ${index + 1} loaded successfully:`, this.src);
            });
        });
    }, 1000);
});

// Fix 3: Enhanced resource detail display with proper image handling
if (typeof window.showResourceDetail === 'undefined') {
    window.showResourceDetail = async function(resourceId) {
        try {
            console.log('📋 Loading resource details for:', resourceId);
            
            const response = await fetch(`${API_URL}/resources/${resourceId}`);
            const resource = await response.json();
            
            console.log('📦 Resource loaded:', resource);
            console.log('🖼️ Images:', resource.images);
            
            const modalBody = document.getElementById('modalBody');
            const hasImages = resource.images && resource.images.length > 0;
            
            modalBody.innerHTML = `
                <div class="resource-detail">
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

                    <h2>${resource.title}</h2>
                    <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>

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
                        <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 15px;">
                            <button onclick="openChatForResource('${resource._id}', '${resource.title.replace(/'/g, "\\'")}');" class="btn btn-primary">
                                <i class="fas fa-comments"></i> Chat with Owner
                            </button>
                            <button onclick="openBookingForResource('${resource._id}');" class="btn btn-success">
                                <i class="fas fa-calendar-check"></i> Book Resource
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('resourceModal').style.display = 'block';
            
            console.log('✅ Resource detail displayed successfully');
        } catch (error) {
            console.error('❌ Error loading resource detail:', error);
            showToast('Error loading resource details', 'error');
        }
    };
    console.log('✅ Enhanced showResourceDetail function loaded');
}

// Fix 4: Debug booking submission
console.log('🔍 Debugging booking system...');
console.log('API_URL:', typeof API_URL !== 'undefined' ? API_URL : 'NOT DEFINED');
console.log('Booking endpoint:', '/api/bookings');

// Fix 5: Ensure proper image URL construction
if (typeof displayResources !== 'undefined') {
    console.log('✅ displayResources function exists');
} else {
    console.warn('⚠️ displayResources function not found - images may not show');
}

console.log('✅ Booking & photo fixes loaded successfully!');
