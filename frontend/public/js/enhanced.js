// ============================================
// NEXT LEVEL FEATURES - ENHANCED JAVASCRIPT
// ============================================

let map = null;
let markers = [];
let categoryChart = null;

// Dark Mode Toggle
function initDarkMode() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
            localStorage.setItem('theme', currentTheme);
        });
    }
}

// Initialize Map
function initMap() {
    if (typeof L === 'undefined') {
        console.log('Leaflet not loaded yet');
        return;
    }
    
    try {
        if (map) {
            map.remove();
        }
        
        map = L.map('map-canvas').setView([currentLocation.lat, currentLocation.lon], 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        
        loadMapMarkers();
    } catch (error) {
        console.error('Map initialization error:', error);
    }
}

// Load markers on map
async function loadMapMarkers() {
    if (!map) return;
    
    // Clear existing markers
    markers.forEach(marker => marker.remove());
    markers = [];
    
    try {
        const response = await fetch(`${API_URL}/resources`);
        const resources = await response.json();
        
        const categoryColors = {
            'Tool': '#3498db',
            'Skill': '#2ecc71',
            'Book': '#f39c12',
            'Service': '#9b59b6',
            'Other': '#95a5a6'
        };
        
        resources.forEach(resource => {
            const [lon, lat] = resource.location.coordinates;
            
            const markerColor = categoryColors[resource.category] || '#95a5a6';
            
            const customIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="background-color: ${markerColor}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });
            
            const marker = L.marker([lat, lon], { icon: customIcon }).addTo(map);
            
            marker.bindPopup(`
                <div style="min-width: 200px;">
                    <h3 style="margin: 0 0 0.5rem; color: #2c3e50;">${resource.title}</h3>
                    <p style="margin: 0 0 0.5rem; color: #666; font-size: 0.9rem;">${resource.description.substring(0, 100)}...</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
                        <span style="background: ${markerColor}; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem;">${resource.category}</span>
                        <span style="color: #f39c12;">⭐ ${resource.averageRating.toFixed(1)}</span>
                    </div>
                    <button onclick="showResourceDetail('${resource._id}')" style="margin-top: 0.75rem; width: 100%; padding: 0.5rem; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">View Details</button>
                </div>
            `);
            
            markers.push(marker);
        });
        
        if (resources.length > 0) {
            const bounds = markers.map(m => m.getLatLng());
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    } catch (error) {
        console.error('Error loading map markers:', error);
    }
}

// Initialize Statistics Dashboard
async function initStatsDashboard() {
    try {
        const response = await fetch(`${API_URL}/resources`);
        const resources = await response.json();
        
        // Calculate statistics
        const totalResources = resources.length;
        const avgRating = resources.reduce((sum, r) => sum + (r.averageRating || 0), 0) / totalResources;
        const totalViews = resources.reduce((sum, r) => sum + (r.views || 0), 0);
        
        // Count comments
        let totalReviews = 0;
        for (const resource of resources) {
            const commentsRes = await fetch(`${API_URL}/resources/${resource._id}/comments`);
            const comments = await commentsRes.json();
            totalReviews += comments.length;
        }
        
        // Update stats cards
        document.getElementById('statsTotal').textContent = totalResources;
        document.getElementById('statsAvgRating').textContent = avgRating.toFixed(1) + '⭐';
        document.getElementById('statsViews').textContent = totalViews.toLocaleString();
        document.getElementById('statsReviews').textContent = totalReviews;
        
        // Create category chart
        createCategoryChart(resources);
        
        // Show top rated resources
        showTopRated(resources);
        
        // Show activity timeline
        showActivityTimeline(resources);
        
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Create Category Distribution Chart
function createCategoryChart(resources) {
    const categoryCounts = {};
    resources.forEach(r => {
        categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    });
    
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;
    
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    const isDarkMode = document.body.classList.contains('dark-mode');
    const textColor = isDarkMode ? '#eee' : '#2c3e50';
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryCounts),
            datasets: [{
                data: Object.values(categoryCounts),
                backgroundColor: [
                    '#3498db',
                    '#2ecc71',
                    '#f39c12',
                    '#9b59b6',
                    '#95a5a6'
                ],
                borderWidth: 3,
                borderColor: isDarkMode ? '#16213e' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// Show Top Rated Resources
function showTopRated(resources) {
    const topRated = resources
        .filter(r => r.totalRatings > 0)
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, 5);
    
    const container = document.getElementById('topRatedList');
    if (!container) return;
    
    container.innerHTML = topRated.map(resource => `
        <div class="top-rated-item" onclick="showResourceDetail('${resource._id}')">
            <div class="top-rated-info">
                <h4>${resource.title}</h4>
                <p>${resource.category} • ${resource.owner}</p>
            </div>
            <div class="top-rated-rating">
                <span>${resource.averageRating.toFixed(1)}</span>
                <span>⭐</span>
            </div>
        </div>
    `).join('');
}

// Show Activity Timeline
function showActivityTimeline(resources) {
    const sorted = resources
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    const container = document.getElementById('activityTimeline');
    if (!container) return;
    
    container.innerHTML = sorted.map(resource => {
        const date = new Date(resource.createdAt);
        const timeAgo = getTimeAgo(date);
        
        return `
            <div class="activity-item">
                <h4>${resource.title} added</h4>
                <p>by ${resource.owner} in ${resource.category}</p>
                <span class="activity-time">${timeAgo}</span>
            </div>
        `;
    }).join('');
}

// Time ago helper function
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

// Show Loading Skeleton
function showLoadingSkeleton(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = Array(6).fill('').map(() => `
        <div class="skeleton-card">
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
        </div>
    `).join('');
}

// Enhanced section show with initialization
const originalShowSection = showSection;
showSection = function(sectionId) {
    originalShowSection(sectionId);
    
    // Initialize specific features for each section
    setTimeout(() => {
        if (sectionId === 'map') {
            initMap();
        } else if (sectionId === 'stats') {
            initStatsDashboard();
        }
    }, 100);
};

// Initialize all enhanced features on load
document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();
    
    // Add loading skeleton on initial load
    showLoadingSkeleton('featuredResources');
    showLoadingSkeleton('resourcesGrid');
});

// Export functions for global access
window.initMap = initMap;
window.initStatsDashboard = initStatsDashboard;
