// Advanced Search & Filters System
console.log('🔍 Advanced Search System Loading...');

// Search state
let currentFilters = {
    search: '',
    category: 'all',
    minRating: 0,
    maxDistance: 100, // km
    availableNow: false,
    priceType: 'all', // free, paid, all
    sortBy: 'newest' // newest, popular, rating, distance
};

let userLocation = null;

// Initialize advanced search
function initAdvancedSearch() {
    setupSearchBar();
    setupFilters();
    setupSorting();
    getUserLocation();
    loadRecentSearches();
}

// Setup search bar with autocomplete
function setupSearchBar() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        currentFilters.search = e.target.value;
        
        searchTimeout = setTimeout(() => {
            if (e.target.value.length > 2) {
                showSearchSuggestions(e.target.value);
            }
            applyFilters();
        }, 300);
    });

    // Save search on enter
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.target.value.trim()) {
            saveRecentSearch(e.target.value);
        }
    });
}

// Show search suggestions
function showSearchSuggestions(query) {
    const suggestions = [
        'Books', 'Tools', 'Camera', 'Projector', 'Laptop',
        'Bicycle', 'Car', 'Room', 'Tutor', 'Photographer'
    ].filter(s => s.toLowerCase().includes(query.toLowerCase()));

    const container = document.getElementById('searchSuggestions');
    if (!container || suggestions.length === 0) return;

    container.innerHTML = suggestions.map(s => `
        <div class="search-suggestion" onclick="selectSuggestion('${s}')">
            <i class="fas fa-search"></i> ${s}
        </div>
    `).join('');
    container.style.display = 'block';
}

window.selectSuggestion = function(text) {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = text;
        currentFilters.search = text;
        applyFilters();
        saveRecentSearch(text);
    }
    const container = document.getElementById('searchSuggestions');
    if (container) container.style.display = 'none';
};

// Setup advanced filters
function setupFilters() {
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            currentFilters.category = e.target.value;
            applyFilters();
        });
    }

    // Rating filter
    const ratingFilter = document.getElementById('ratingFilter');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', (e) => {
            currentFilters.minRating = parseInt(e.target.value);
            applyFilters();
        });
    }

    // Distance filter
    const distanceFilter = document.getElementById('distanceFilter');
    if (distanceFilter) {
        distanceFilter.addEventListener('input', (e) => {
            currentFilters.maxDistance = parseInt(e.target.value);
            document.getElementById('distanceValue').textContent = e.target.value + ' km';
            applyFilters();
        });
    }

    // Available now checkbox
    const availableNow = document.getElementById('availableNowCheck');
    if (availableNow) {
        availableNow.addEventListener('change', (e) => {
            currentFilters.availableNow = e.target.checked;
            applyFilters();
        });
    }

    // Price type filter
    const priceFilter = document.getElementById('priceFilter');
    if (priceFilter) {
        priceFilter.addEventListener('change', (e) => {
            currentFilters.priceType = e.target.value;
            applyFilters();
        });
    }
}

// Setup sorting
function setupSorting() {
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', (e) => {
            currentFilters.sortBy = e.target.value;
            applyFilters();
        });
    }
}

// Get user location for distance calculation
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                console.log('✅ User location obtained:', userLocation);
                
                // Show "Near Me" button
                const nearMeBtn = document.getElementById('nearMeBtn');
                if (nearMeBtn) {
                    nearMeBtn.style.display = 'inline-block';
                }
            },
            (error) => {
                console.log('⚠️ Location not available:', error.message);
            }
        );
    }
}

// "Near Me" functionality
window.findNearMe = function() {
    if (!userLocation) {
        showToast('Please enable location services', 'error');
        getUserLocation();
        return;
    }

    currentFilters.maxDistance = 5; // 5km radius
    document.getElementById('distanceFilter').value = 5;
    document.getElementById('distanceValue').textContent = '5 km';
    
    showToast('🎯 Showing resources within 5km', 'success');
    applyFilters();
};

// Calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Apply all filters
async function applyFilters() {
    try {
        showLoading('Searching...');
        
        // Fetch all resources
        const response = await fetch(`${API_URL}/resources`);
        let resources = await response.json();

        // Apply text search
        if (currentFilters.search) {
            const searchLower = currentFilters.search.toLowerCase();
            resources = resources.filter(r => 
                r.title.toLowerCase().includes(searchLower) ||
                r.description.toLowerCase().includes(searchLower) ||
                r.category.toLowerCase().includes(searchLower) ||
                r.owner.toLowerCase().includes(searchLower)
            );
        }

        // Apply category filter
        if (currentFilters.category !== 'all') {
            resources = resources.filter(r => 
                r.category.toLowerCase() === currentFilters.category.toLowerCase()
            );
        }

        // Apply rating filter
        if (currentFilters.minRating > 0) {
            resources = resources.filter(r => 
                (r.averageRating || 0) >= currentFilters.minRating
            );
        }

        // Apply available now filter
        if (currentFilters.availableNow) {
            resources = resources.filter(r => r.isAvailable === true);
        }

        // Calculate distances and filter
        if (userLocation) {
            resources = resources.map(r => {
                if (r.location && r.location.coordinates) {
                    const distance = calculateDistance(
                        userLocation.lat,
                        userLocation.lng,
                        r.location.coordinates[1],
                        r.location.coordinates[0]
                    );
                    r.distance = distance;
                    return r;
                }
                r.distance = 999; // Unknown distance
                return r;
            });

            // Filter by max distance
            resources = resources.filter(r => r.distance <= currentFilters.maxDistance);
        }

        // Apply sorting
        resources = sortResources(resources, currentFilters.sortBy);

        // Display results
        displaySearchResults(resources);
        
        hideLoading();
        
        // Update result count
        const countEl = document.getElementById('resultCount');
        if (countEl) {
            countEl.textContent = `${resources.length} resource${resources.length !== 1 ? 's' : ''} found`;
        }

    } catch (error) {
        console.error('Search error:', error);
        hideLoading();
        showToast('Search failed', 'error');
    }
}

// Sort resources
function sortResources(resources, sortBy) {
    switch(sortBy) {
        case 'popular':
            return resources.sort((a, b) => (b.views || 0) - (a.views || 0));
        case 'rating':
            return resources.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        case 'distance':
            return resources.sort((a, b) => (a.distance || 999) - (b.distance || 999));
        case 'newest':
        default:
            return resources.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
}

// Display search results
function displaySearchResults(resources) {
    const container = document.getElementById('resourceGrid');
    if (!container) return;

    if (resources.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search" style="font-size: 64px; color: #ccc; margin-bottom: 20px;"></i>
                <h3>No resources found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button onclick="clearFilters()" class="btn btn-primary">
                    <i class="fas fa-redo"></i> Clear Filters
                </button>
            </div>
        `;
        return;
    }

    // Use existing displayResources function if available
    if (typeof displayResources === 'function') {
        displayResources(resources);
    } else {
        container.innerHTML = resources.map(createResourceCard).join('');
    }
}

// Create resource card with distance
function createResourceCard(resource) {
    const distanceText = resource.distance && resource.distance < 999 
        ? `<span class="distance-badge"><i class="fas fa-map-marker-alt"></i> ${resource.distance.toFixed(1)} km</span>`
        : '';
    
    const ratingStars = '⭐'.repeat(Math.round(resource.averageRating || 0));
    const imageUrl = resource.images && resource.images[0] 
        ? resource.images[0].url 
        : 'https://via.placeholder.com/300x200?text=No+Image';

    return `
        <div class="resource-card" onclick="viewResource('${resource._id}')">
            ${resource.images && resource.images.length > 0 ? `
                <div class="resource-image">
                    <img src="${imageUrl}" alt="${resource.title}">
                    ${resource.images.length > 1 ? `<span class="image-count"><i class="fas fa-images"></i> ${resource.images.length}</span>` : ''}
                </div>
            ` : ''}
            <div class="resource-content">
                <div class="resource-header">
                    <h3>${resource.title}</h3>
                    <span class="category-badge ${resource.category.toLowerCase()}">${resource.category}</span>
                </div>
                <p class="resource-description">${resource.description.substring(0, 100)}...</p>
                <div class="resource-meta">
                    <span><i class="fas fa-user"></i> ${resource.owner}</span>
                    ${distanceText}
                </div>
                <div class="resource-footer">
                    <span class="rating">${ratingStars} ${resource.averageRating ? `(${resource.averageRating.toFixed(1)})` : '(0)'}</span>
                    <span class="status ${resource.isAvailable ? 'available' : 'unavailable'}">
                        ${resource.isAvailable ? '✓ Available' : '✗ Unavailable'}
                    </span>
                </div>
            </div>
        </div>
    `;
}

// Clear all filters
window.clearFilters = function() {
    currentFilters = {
        search: '',
        category: 'all',
        minRating: 0,
        maxDistance: 100,
        availableNow: false,
        priceType: 'all',
        sortBy: 'newest'
    };

    // Reset form elements
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
    
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) categoryFilter.value = 'all';
    
    const ratingFilter = document.getElementById('ratingFilter');
    if (ratingFilter) ratingFilter.value = '0';
    
    const distanceFilter = document.getElementById('distanceFilter');
    if (distanceFilter) {
        distanceFilter.value = '100';
        document.getElementById('distanceValue').textContent = '100 km';
    }
    
    const availableNow = document.getElementById('availableNowCheck');
    if (availableNow) availableNow.checked = false;
    
    const sortBy = document.getElementById('sortBy');
    if (sortBy) sortBy.value = 'newest';

    applyFilters();
    showToast('✅ Filters cleared', 'success');
};

// Recent searches
function saveRecentSearch(query) {
    let recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    recent = [query, ...recent.filter(s => s !== query)].slice(0, 5);
    localStorage.setItem('recentSearches', JSON.stringify(recent));
    displayRecentSearches();
}

function loadRecentSearches() {
    displayRecentSearches();
}

function displayRecentSearches() {
    const container = document.getElementById('recentSearches');
    if (!container) return;

    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    if (recent.length === 0) {
        container.innerHTML = '<p style="color: #999; font-size: 14px;">No recent searches</p>';
        return;
    }

    container.innerHTML = recent.map(search => `
        <span class="recent-search-tag" onclick="selectSuggestion('${search}')">
            <i class="fas fa-history"></i> ${search}
            <i class="fas fa-times" onclick="event.stopPropagation(); removeRecentSearch('${search}')"></i>
        </span>
    `).join('');
}

window.removeRecentSearch = function(query) {
    let recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    recent = recent.filter(s => s !== query);
    localStorage.setItem('recentSearches', JSON.stringify(recent));
    displayRecentSearches();
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdvancedSearch);
} else {
    initAdvancedSearch();
}

console.log('✅ Advanced Search System Ready!');
