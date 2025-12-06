// 🗺️ Map Navigation Fix - Click Resource → Map Focus!

console.log('🗺️ Loading map navigation fix...');

// Store original showResourceDetail
const originalShowResourceDetail = window.showResourceDetail;

// Global variable to track highlighted marker
let highlightedMarker = null;

// Enhanced showResourceDetail with map navigation
window.showResourceDetailWithMap = async function(resourceId, options = {}) {
    console.log('🎯 Showing resource with map focus:', resourceId);
    
    try {
        // First, call original function to show modal
        if (originalShowResourceDetail) {
            await originalShowResourceDetail(resourceId);
        }
        
        // Fetch resource details
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        if (!response.ok) throw new Error('Failed to fetch resource');
        
        const resource = await response.json();
        
        // Check if resource has location
        if (!resource.location || !resource.location.coordinates) {
            console.log('⚠️ Resource has no location data');
            return;
        }
        
        const [lon, lat] = resource.location.coordinates;
        console.log('📍 Resource location:', { lat, lon });
        
        // Add "View on Map" button to modal if not exists
        setTimeout(() => {
            addViewOnMapButton(resourceId, lat, lon, resource);
        }, 100);
        
        // If auto-navigate option is enabled
        if (options.navigateToMap) {
            navigateToMapLocation(lat, lon, resource);
        }
        
    } catch (error) {
        console.error('❌ Error in showResourceDetailWithMap:', error);
    }
};

// Add "View on Map" button to modal
function addViewOnMapButton(resourceId, lat, lon, resource) {
    const modalBody = document.getElementById('modalBody');
    if (!modalBody) return;
    
    // Check if button already exists
    if (modalBody.querySelector('.view-on-map-btn')) return;
    
    // Create button
    const buttonHTML = `
        <div class="detail-section" style="text-align: center; margin-top: 20px;">
            <button 
                class="view-on-map-btn"
                onclick="navigateToMapLocation(${lat}, ${lon}, ${JSON.stringify(resource).replace(/"/g, '&quot;')})"
                style="
                    padding: 12px 30px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 25px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
                    transition: all 0.3s ease;
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                "
                onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(102, 126, 234, 0.4)'"
                onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(102, 126, 234, 0.3)'"
            >
                <i class="fas fa-map-marked-alt"></i>
                <span>View on Map</span>
            </button>
        </div>
    `;
    
    // Find a good place to insert (after owner info)
    const detailSections = modalBody.querySelectorAll('.detail-section');
    if (detailSections.length >= 2) {
        detailSections[1].insertAdjacentHTML('afterend', buttonHTML);
    } else {
        modalBody.insertAdjacentHTML('beforeend', buttonHTML);
    }
}

// Navigate to map location and highlight marker
window.navigateToMapLocation = function(lat, lon, resource) {
    console.log('🗺️ Navigating to map location:', { lat, lon });
    
    // Close modal first
    const modal = document.getElementById('detailModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Switch to map section
    const mapSection = document.querySelector('[data-section="map"]');
    const mapNavLink = document.querySelector('a[href="#map"]') || 
                       document.querySelector('[data-section="map"]');
    
    if (mapNavLink) {
        mapNavLink.click();
    } else {
        // Manual section switch
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        
        const mapSectionElement = document.getElementById('map-section');
        if (mapSectionElement) {
            mapSectionElement.classList.add('active');
        }
    }
    
    // Wait for map to initialize/become visible
    setTimeout(() => {
        focusMapOnLocation(lat, lon, resource);
    }, 500);
};

// Focus map on specific location
function focusMapOnLocation(lat, lon, resource) {
    // Check if globalMap exists
    if (typeof globalMap === 'undefined' || !globalMap) {
        console.log('⚠️ Map not initialized, initializing now...');
        if (typeof initializeMapComplete === 'function') {
            initializeMapComplete().then(() => {
                setTimeout(() => focusMapOnLocation(lat, lon, resource), 1000);
            });
        }
        return;
    }
    
    console.log('✅ Focusing map on:', { lat, lon });
    
    // Fly to location with animation
    globalMap.flyTo([lat, lon], 16, {
        duration: 1.5,
        easeLinearity: 0.5
    });
    
    // Remove previous highlight
    if (highlightedMarker) {
        try {
            highlightedMarker.remove();
        } catch (e) {}
    }
    
    // Create pulsing highlight marker
    setTimeout(() => {
        const highlightIcon = L.divIcon({
            className: 'highlight-marker',
            html: `
                <div style="
                    width: 80px;
                    height: 80px;
                    position: relative;
                    animation: pulseHighlight 2s ease-out infinite;
                ">
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 60px;
                        height: 60px;
                        background: rgba(102, 126, 234, 0.3);
                        border: 3px solid #667eea;
                        border-radius: 50%;
                        box-shadow: 0 0 20px rgba(102, 126, 234, 0.6);
                    "></div>
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 20px;
                        height: 20px;
                        background: #667eea;
                        border: 3px solid white;
                        border-radius: 50%;
                        box-shadow: 0 0 10px rgba(102, 126, 234, 0.8);
                    "></div>
                </div>
            `,
            iconSize: [80, 80],
            iconAnchor: [40, 40]
        });
        
        highlightedMarker = L.marker([lat, lon], { icon: highlightIcon }).addTo(globalMap);
        
        // Auto-remove highlight after 5 seconds
        setTimeout(() => {
            if (highlightedMarker) {
                highlightedMarker.remove();
                highlightedMarker = null;
            }
        }, 5000);
        
        // Open popup for the resource marker
        if (globalMapMarkers && globalMapMarkers.length > 0) {
            globalMapMarkers.forEach(marker => {
                const markerPos = marker.getLatLng();
                if (Math.abs(markerPos.lat - lat) < 0.0001 && 
                    Math.abs(markerPos.lng - lon) < 0.0001) {
                    setTimeout(() => marker.openPopup(), 800);
                }
            });
        }
        
    }, 1500);
    
    // Add animation CSS if not exists
    if (!document.getElementById('highlight-animation-styles')) {
        const style = document.createElement('style');
        style.id = 'highlight-animation-styles';
        style.textContent = `
            @keyframes pulseHighlight {
                0% {
                    transform: scale(0.8);
                    opacity: 1;
                }
                50% {
                    transform: scale(1.2);
                    opacity: 0.7;
                }
                100% {
                    transform: scale(0.8);
                    opacity: 1;
                }
            }
            
            .highlight-marker {
                z-index: 10000 !important;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Show success toast
    if (typeof showToast === 'function' && resource) {
        showToast(`📍 Showing "${resource.title}" on map`, 'success');
    }
}

// Override original showResourceDetail
window.showResourceDetail = window.showResourceDetailWithMap;

// Add keyboard shortcut: Press 'M' to open map for current resource
document.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
        const modal = document.getElementById('detailModal');
        if (modal && modal.classList.contains('active')) {
            const viewMapBtn = document.querySelector('.view-on-map-btn');
            if (viewMapBtn) {
                viewMapBtn.click();
                console.log('⌨️ Keyboard shortcut: M pressed - Opening map');
            }
        }
    }
});

// Enhance map popup buttons to close and show detail
if (typeof loadResourceMarkers !== 'undefined') {
    const originalLoadResourceMarkers = loadResourceMarkers;
    
    window.loadResourceMarkers = async function() {
        await originalLoadResourceMarkers();
        console.log('✅ Map markers loaded with enhanced navigation');
    };
}

console.log('✅ Map navigation fix loaded!');
console.log('💡 Features:');
console.log('   - Click resource → Auto "View on Map" button');
console.log('   - Press "M" in modal to view on map');
console.log('   - Animated fly-to with highlight pulse');
console.log('   - Auto-opens marker popup');
