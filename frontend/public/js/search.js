// Advanced Search System
// Use global API_URL from config.js

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    if (!searchInput) return;
    
    let debounceTimeout;
    
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimeout);
        
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            searchResults.innerHTML = '';
            searchResults.style.display = 'none';
            return;
        }
        
        debounceTimeout = setTimeout(() => {
            performSearch(query);
        }, 300);
    });
    
    // Hide results when clicking outside
    document.addEventListener('click', (e) => {
        if (searchResults && searchInput && 
            !searchInput.contains(e.target) && 
            !searchResults.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });
}

// Perform search with autocomplete
async function performSearch(query) {
    const searchResults = document.getElementById('searchResults');
    
    try {
        const response = await fetch(`${API_URL}/resources/search?q=${encodeURIComponent(query)}`);
        const results = await response.json();
        
        displaySearchResults(results);
    } catch (error) {
        console.error('Search error:', error);
        searchResults.innerHTML = '<div class="search-error">Search failed. Please try again.</div>';
        searchResults.style.display = 'block';
    }
}

// Display search results
function displaySearchResults(results) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">No resources found</div>';
        searchResults.style.display = 'block';
        return;
    }
    
    const html = results.map(resource => `
        <div class="search-result-item" onclick="viewResourceFromSearch('${resource._id}')">
            <div class="search-result-icon">
                <i class="fas fa-${getCategoryIcon(resource.category)}"></i>
            </div>
            <div class="search-result-content">
                <div class="search-result-title">${resource.title}</div>
                <div class="search-result-category">${resource.category}</div>
                <div class="search-result-distance">
                    ${resource.distance ? `${resource.distance.toFixed(1)} km away` : ''}
                </div>
            </div>
            <div class="search-result-status ${resource.available ? 'available' : 'unavailable'}">
                ${resource.available ? 'Available' : 'Unavailable'}
            </div>
        </div>
    `).join('');
    
    searchResults.innerHTML = html;
    searchResults.style.display = 'block';
}

// View resource from search
window.viewResourceFromSearch = function(resourceId) {
    const resource = allResources.find(r => r._id === resourceId);
    if (resource) {
        showResourceDetail(resource);
        document.getElementById('searchResults').style.display = 'none';
        document.getElementById('searchInput').value = '';
    }
};

// Get category icon
function getCategoryIcon(category) {
    const icons = {
        'Books': 'book',
        'Tools': 'tools',
        'Services': 'hand-holding-heart',
        'Skills': 'graduation-cap',
        'Other': 'box'
    };
    return icons[category] || 'box';
}

// Advanced Filters
function setupAdvancedFilters() {
    const filterCategory = document.getElementById('filterCategory');
    const filterDistance = document.getElementById('filterDistance');
    const filterAvailable = document.getElementById('filterAvailable');
    
    if (filterCategory) {
        filterCategory.addEventListener('change', applyFilters);
    }
    if (filterDistance) {
        filterDistance.addEventListener('change', applyFilters);
    }
    if (filterAvailable) {
        filterAvailable.addEventListener('change', applyFilters);
    }
}

// Apply filters
function applyFilters() {
    const category = document.getElementById('filterCategory')?.value;
    const maxDistance = parseFloat(document.getElementById('filterDistance')?.value) || Infinity;
    const availableOnly = document.getElementById('filterAvailable')?.checked;
    
    let filtered = [...allResources];
    
    // Filter by category
    if (category && category !== 'all') {
        filtered = filtered.filter(r => r.category === category);
    }
    
    // Filter by distance
    filtered = filtered.filter(r => {
        if (!r.distance) return true;
        return r.distance <= maxDistance;
    });
    
    // Filter by availability
    if (availableOnly) {
        filtered = filtered.filter(r => r.available);
    }
    
    displayResources(filtered);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeSearch();
    setupAdvancedFilters();
});
