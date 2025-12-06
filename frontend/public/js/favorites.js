// Favorites/Wishlist System
console.log('❤️ Favorites System Loading...');

// Load favorites from localStorage
let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

// Toggle favorite
window.toggleFavorite = function(resourceId) {
    const index = favorites.indexOf(resourceId);
    
    if (index > -1) {
        // Remove from favorites
        favorites.splice(index, 1);
        showToast('Removed from favorites', 'info');
    } else {
        // Add to favorites
        favorites.push(resourceId);
        showToast('❤️ Added to favorites!', 'success');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoriteButtons();
    updateFavoritesCount();
};

// Check if resource is favorited
window.isFavorite = function(resourceId) {
    return favorites.includes(resourceId);
};

// Update all favorite buttons
function updateFavoriteButtons() {
    document.querySelectorAll('[data-resource-id]').forEach(btn => {
        const resourceId = btn.dataset.resourceId;
        const icon = btn.querySelector('i');
        if (icon) {
            icon.className = isFavorite(resourceId) 
                ? 'fas fa-heart' 
                : 'far fa-heart';
            icon.style.color = isFavorite(resourceId) ? '#ff6b6b' : '';
        }
    });
}

// Update favorites count badge
function updateFavoritesCount() {
    const badge = document.getElementById('favoritesCount');
    if (badge) {
        badge.textContent = favorites.length;
        badge.style.display = favorites.length > 0 ? 'inline-block' : 'none';
    }
}

// View all favorites
window.viewFavorites = async function() {
    if (favorites.length === 0) {
        showToast('No favorites yet! Click ❤️ on resources to save them.', 'info');
        return;
    }

    try {
        showLoading('Loading favorites...');
        
        // Fetch all resources
        const response = await fetch(`${API_URL}/resources`);
        const allResources = await response.json();
        
        // Filter to show only favorites
        const favoriteResources = allResources.filter(r => favorites.includes(r._id));
        
        // Show in modal or dedicated section
        showFavoritesModal(favoriteResources);
        
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Error loading favorites', 'error');
    }
};

// Show favorites in modal
function showFavoritesModal(resources) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'favoritesModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 900px;">
            <div class="modal-header">
                <h3><i class="fas fa-heart" style="color: #ff6b6b;"></i> My Favorites</h3>
                <span class="close" onclick="closeFavoritesModal()">&times;</span>
            </div>
            <div class="modal-body">
                ${resources.length === 0 ? `
                    <div class="empty-state">
                        <i class="far fa-heart" style="font-size: 64px; color: #ddd;"></i>
                        <h3>No favorites yet</h3>
                        <p>Browse resources and click ❤️ to save them here!</p>
                    </div>
                ` : `
                    <div class="favorites-grid">
                        ${resources.map(r => `
                            <div class="favorite-card" onclick="viewResource('${r._id}')">
                                ${r.images && r.images[0] ? `
                                    <img src="${r.images[0].url}" alt="${r.title}">
                                ` : ''}
                                <div class="card-content">
                                    <h4>${r.title}</h4>
                                    <p>${r.description.substring(0, 80)}...</p>
                                    <div class="card-footer">
                                        <span class="category-badge ${r.category.toLowerCase()}">${r.category}</span>
                                        <button onclick="event.stopPropagation(); toggleFavorite('${r._id}')" 
                                                class="remove-favorite-btn">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

window.closeFavoritesModal = function() {
    const modal = document.getElementById('favoritesModal');
    if (modal) modal.remove();
};

// Recently Viewed Resources
let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');

// Add to recently viewed
window.addToRecentlyViewed = function(resourceId) {
    // Remove if already exists
    recentlyViewed = recentlyViewed.filter(id => id !== resourceId);
    // Add to beginning
    recentlyViewed.unshift(resourceId);
    // Keep only last 10
    recentlyViewed = recentlyViewed.slice(0, 10);
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
};

// Show recently viewed
window.showRecentlyViewed = async function() {
    if (recentlyViewed.length === 0) return;

    try {
        const response = await fetch(`${API_URL}/resources`);
        const allResources = await response.json();
        const recent = allResources.filter(r => recentlyViewed.includes(r._id));
        
        const container = document.getElementById('recentlyViewedContainer');
        if (!container) return;

        container.innerHTML = `
            <h3><i class="fas fa-history"></i> Recently Viewed</h3>
            <div class="recent-resources-scroll">
                ${recent.map(r => `
                    <div class="recent-resource-card" onclick="viewResource('${r._id}')">
                        <img src="${r.images && r.images[0] ? r.images[0].url : 'placeholder.jpg'}" alt="${r.title}">
                        <div class="recent-card-info">
                            <h5>${r.title}</h5>
                            <span class="category-badge ${r.category.toLowerCase()}">${r.category}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        container.style.display = 'block';
    } catch (error) {
        console.error('Error loading recently viewed:', error);
    }
};

// Resource Sharing
window.shareResource = function(resourceId, title) {
    const url = `${window.location.origin}?resource=${resourceId}`;
    
    // Check if Web Share API is supported
    if (navigator.share) {
        navigator.share({
            title: `Check out: ${title}`,
            text: `I found this resource on Community Platform`,
            url: url
        }).catch(() => {});
    } else {
        // Fallback: Show share modal
        showShareModal(url, title);
    }
};

function showShareModal(url, title) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3><i class="fas fa-share-alt"></i> Share Resource</h3>
                <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            </div>
            <div class="modal-body">
                <div class="share-options">
                    <button onclick="shareToWhatsApp('${url}', '${title}')" class="share-btn whatsapp">
                        <i class="fab fa-whatsapp"></i> WhatsApp
                    </button>
                    <button onclick="shareToFacebook('${url}')" class="share-btn facebook">
                        <i class="fab fa-facebook"></i> Facebook
                    </button>
                    <button onclick="shareToTwitter('${url}', '${title}')" class="share-btn twitter">
                        <i class="fab fa-twitter"></i> Twitter
                    </button>
                    <button onclick="copyToClipboard('${url}')" class="share-btn copy">
                        <i class="fas fa-copy"></i> Copy Link
                    </button>
                </div>
                <div class="share-link">
                    <input type="text" value="${url}" readonly onclick="this.select()">
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

window.shareToWhatsApp = function(url, title) {
    window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank');
};

window.shareToFacebook = function(url) {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
};

window.shareToTwitter = function(url, title) {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
};

window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('✅ Link copied to clipboard!', 'success');
    });
};

// Initialize
updateFavoriteButtons();
updateFavoritesCount();
showRecentlyViewed();

console.log('✅ Favorites & Sharing System Ready!');
