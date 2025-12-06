// 🗺️ Complete Map Fix - Works Everywhere!

console.log('🗺️ Loading complete map fix...');

let globalMap = null;
let globalMapMarkers = [];
let mapInitialized = false;
let currentUserLocation = { lat: 31.5204, lon: 74.3587 }; // Lahore, Pakistan default

// Get user's real location
function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    currentUserLocation = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    };
                    console.log('📍 User location:', currentUserLocation);
                    resolve(currentUserLocation);
                },
                (error) => {
                    console.log('📍 Using default location (Lahore)');
                    resolve(currentUserLocation);
                }
            );
        } else {
            console.log('📍 Geolocation not supported, using Lahore');
            resolve(currentUserLocation);
        }
    });
}

// Initialize map properly
async function initializeMapComplete() {
    console.log('🗺️ ========== INITIALIZING MAP ==========');
    console.log('📊 Current state:', {
        mapInitialized,
        hasGlobalMap: !!globalMap,
        markersCount: globalMapMarkers.length,
        leafletLoaded: typeof L !== 'undefined'
    });
    
    // Wait for Leaflet
    if (typeof L === 'undefined') {
        console.log('⏳ Leaflet not loaded yet, retrying in 500ms...');
        setTimeout(initializeMapComplete, 500);
        return;
    }
    console.log('✅ Leaflet library loaded');
    
    // Find map container - prioritize map-canvas
    const mapContainer = document.getElementById('map-canvas') || 
                        document.getElementById('map') || 
                        document.querySelector('.map-container');
    
    if (!mapContainer) {
        console.log('⚠️ Map container not found in DOM');
        console.log('🔍 Searched for: #map-canvas, #map, .map-container');
        console.log('🔍 Available elements:', {
            'map-canvas': !!document.getElementById('map-canvas'),
            'map': !!document.getElementById('map'),
            '.map-container': !!document.querySelector('.map-container')
        });
        return;
    }
    
    console.log('✅ Map container found:', mapContainer.id);
    console.log('📏 Container dimensions:', {
        width: mapContainer.offsetWidth,
        height: mapContainer.offsetHeight,
        visible: mapContainer.offsetParent !== null
    });
    
    try {
        // Remove existing map
        if (globalMap) {
            console.log('🔄 Removing old map...');
            globalMap.remove();
            globalMap = null;
        }
        
        // Clear old markers
        globalMapMarkers.forEach(marker => {
            try {
                marker.remove();
            } catch (e) {}
        });
        globalMapMarkers = [];
        
        // Get user location
        await getUserLocation();
        
        // Create new map
        console.log('🆕 Creating new map...');
        globalMap = L.map(mapContainer, {
            center: [currentUserLocation.lat, currentUserLocation.lon],
            zoom: 12,
            zoomControl: true,
            scrollWheelZoom: true,
            dragging: true,
            touchZoom: true,
            doubleClickZoom: true
        });
        
        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 3
        }).addTo(globalMap);
        
        // Add user location marker
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: `<div style="
                background: #667eea;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.3), 0 2px 8px rgba(0,0,0,0.3);
                animation: pulse 2s infinite;
            "></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
        
        const userMarker = L.marker([currentUserLocation.lat, currentUserLocation.lon], { 
            icon: userIcon 
        }).addTo(globalMap);
        
        userMarker.bindPopup(`
            <div style="text-align: center; padding: 10px;">
                <strong>📍 Your Location</strong>
            </div>
        `);
        
        globalMapMarkers.push(userMarker);
        
        // Load resource markers
        await loadResourceMarkers();
        
        // Fix map size issues
        setTimeout(() => {
            if (globalMap) {
                globalMap.invalidateSize();
            }
        }, 100);
        
        mapInitialized = true;
        console.log('✅ Map initialized successfully!');
        
        // Add CSS for pulse animation
        if (!document.getElementById('map-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'map-animation-styles';
            style.textContent = `
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                }
                
                .leaflet-container {
                    font-family: inherit;
                }
                
                .leaflet-popup-content-wrapper {
                    border-radius: 12px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                }
                
                .leaflet-popup-content {
                    margin: 15px;
                    font-family: inherit;
                }
                
                .custom-marker {
                    cursor: pointer;
                    transition: transform 0.2s ease;
                }
                
                .custom-marker:hover {
                    transform: scale(1.2);
                    z-index: 1000 !important;
                }
            `;
            document.head.appendChild(style);
        }
        
    } catch (error) {
        console.error('❌ Map initialization error:', error);
        showToast('Map initialization failed', 'error');
    }
}

// Load resource markers
async function loadResourceMarkers() {
    if (!globalMap) {
        console.log('⚠️ Cannot load markers: globalMap is null');
        return;
    }
    
    console.log('📍 ========== LOADING MARKERS ==========');
    
    try {
        console.log('🌐 Fetching resources from:', `${API_URL}/resources`);
        const response = await fetch(`${API_URL}/resources`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const resources = await response.json();
        console.log(`📦 Received ${resources.length} resources from API`);
        
        // Check how many have valid locations
        const withLocation = resources.filter(r => r.location && r.location.coordinates);
        console.log(`📍 Resources with location: ${withLocation.length}/${resources.length}`);
        
        if (withLocation.length === 0) {
            console.log('⚠️ No resources have location data!');
            console.log('💡 Make sure resources are added with location coordinates');
            showToast('No resources with location found', 'info');
            return;
        }
        
        // Category colors
        const categoryColors = {
            'Tool': '#667eea',
            'Skill': '#2ecc71',
            'Book': '#f39c12',
            'Service': '#9b59b6',
            'Vehicle': '#e74c3c',
            'Equipment': '#1abc9c',
            'Space': '#3498db',
            'Other': '#95a5a6'
        };
        
        // Category icons
        const categoryIcons = {
            'Tool': '🛠️',
            'Skill': '🎯',
            'Book': '📚',
            'Service': '🔧',
            'Vehicle': '🚗',
            'Equipment': '⚙️',
            'Space': '🏢',
            'Other': '📦'
        };
        
        resources.forEach((resource, index) => {
            if (!resource.location || !resource.location.coordinates) {
                console.log(`⚠️ Resource #${index + 1} "${resource.title}" - No location`);
                return;
            }
            
            const [lon, lat] = resource.location.coordinates;
            
            // Validate coordinates
            if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
                console.log(`⚠️ Resource #${index + 1} "${resource.title}" - Invalid coordinates:`, { lat, lon });
                return;
            }
            
            console.log(`✅ Resource #${index + 1} "${resource.title}" - Valid location [${lat}, ${lon}]`);
            
            const color = categoryColors[resource.category] || '#95a5a6';
            const icon = categoryIcons[resource.category] || '📦';
            
            // Create custom marker
            const markerIcon = L.divIcon({
                className: 'custom-marker',
                html: `
                    <div style="
                        background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);
                        width: 40px;
                        height: 40px;
                        border-radius: 50% 50% 50% 0;
                        border: 3px solid white;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 20px;
                        transform: rotate(-45deg);
                        position: relative;
                    ">
                        <span style="transform: rotate(45deg);">${icon}</span>
                    </div>
                `,
                iconSize: [40, 40],
                iconAnchor: [20, 40],
                popupAnchor: [0, -40]
            });
            
            const marker = L.marker([lat, lon], { icon: markerIcon }).addTo(globalMap);
            
            // Create popup content
            const popupContent = `
                <div style="min-width: 250px; max-width: 300px;">
                    <div style="
                        background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);
                        color: white;
                        padding: 12px;
                        margin: -15px -15px 12px -15px;
                        border-radius: 12px 12px 0 0;
                    ">
                        <h3 style="margin: 0; font-size: 16px; font-weight: 700;">${resource.title}</h3>
                        <div style="margin-top: 6px; opacity: 0.95; font-size: 12px; display: flex; align-items: center; gap: 8px;">
                            <span>${icon} ${resource.category}</span>
                            <span>⭐ ${(resource.averageRating || 0).toFixed(1)}</span>
                        </div>
                    </div>
                    
                    <p style="margin: 0 0 12px; color: #666; font-size: 13px; line-height: 1.5;">
                        ${resource.description.substring(0, 120)}${resource.description.length > 120 ? '...' : ''}
                    </p>
                    
                    <div style="display: flex; gap: 8px; font-size: 11px; color: #888; margin-bottom: 12px;">
                        <span>👁️ ${resource.views || 0}</span>
                        <span>❤️ ${resource.likes || 0}</span>
                        <span>💬 ${resource.totalRatings || 0}</span>
                    </div>
                    
                    <button 
                        onclick="showResourceDetail('${resource._id}')" 
                        style="
                            width: 100%;
                            padding: 10px;
                            background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            font-weight: 600;
                            font-size: 13px;
                            transition: all 0.3s ease;
                        "
                        onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.2)'"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'"
                    >
                        View Details →
                    </button>
                </div>
            `;
            
            marker.bindPopup(popupContent, {
                maxWidth: 300,
                className: 'custom-popup'
            });
            
            globalMapMarkers.push(marker);
        });
        
        // Fit bounds to show all markers
        if (globalMapMarkers.length > 1) {
            const group = L.featureGroup(globalMapMarkers);
            globalMap.fitBounds(group.getBounds().pad(0.1));
        }
        
        console.log(`✅ Added ${globalMapMarkers.length} markers to map`);
        
    } catch (error) {
        console.error('❌ Error loading markers:', error);
    }
}

// Reinitialize map when section changes
function setupMapReinitialization() {
    console.log('👀 Setting up map section observer...');
    
    // Watch for map section activation
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            const target = mutation.target;
            
            // Check if this is the map section becoming active
            if (target.id === 'map' && target.classList.contains('active')) {
                console.log('🔄 Map section activated! Initializing...');
                setTimeout(() => {
                    if (globalMap) {
                        console.log('♻️ Map exists, refreshing...');
                        globalMap.invalidateSize();
                        // Center on user location
                        globalMap.setView([currentUserLocation.lat, currentUserLocation.lon], 12);
                    } else {
                        console.log('🆕 Creating new map...');
                        initializeMapComplete();
                    }
                }, 300);
            }
        });
    });
    
    // Observe all sections
    const sections = document.querySelectorAll('.section, section');
    console.log(`👀 Observing ${sections.length} sections`);
    sections.forEach(section => {
        observer.observe(section, { 
            attributes: true, 
            attributeFilter: ['class'] 
        });
    });
}

// Override window.initializeMap
window.initializeMap = initializeMapComplete;

// Auto-initialize when map section is shown
document.addEventListener('DOMContentLoaded', () => {
    console.log('📋 Setting up map auto-initialization...');
    
    setupMapReinitialization();
    
    // Check if map section is already active
    const mapSection = document.getElementById('map');
    if (mapSection && mapSection.classList.contains('active')) {
        console.log('🗺️ Map section is active, initializing in 1 second...');
        setTimeout(initializeMapComplete, 1000);
    }
    
    // Add click listener to map nav link
    const mapLink = document.querySelector('a[href="#map"]') || 
                    document.querySelector('[data-section="map"]');
    if (mapLink) {
        console.log('✅ Map nav link found, adding click listener');
        mapLink.addEventListener('click', (e) => {
            console.log('🗺️ Map link clicked!');
            setTimeout(() => {
                console.log('🔄 Initializing map after click...');
                if (!mapInitialized || !globalMap) {
                    initializeMapComplete();
                } else {
                    console.log('♻️ Map exists, just refreshing size');
                    globalMap.invalidateSize();
                    // Reload markers if empty
                    if (globalMapMarkers.length <= 1) {
                        console.log('📍 Reloading markers...');
                        loadResourceMarkers();
                    }
                }
            }, 500);
        });
    } else {
        console.log('⚠️ Map nav link not found');
    }
});

// Export for global use
window.globalMap = globalMap;
window.initializeMapComplete = initializeMapComplete;
window.loadResourceMarkers = loadResourceMarkers;

console.log('✅ Complete map fix loaded!');
console.log('💡 Map will auto-initialize when you visit the Map section');
