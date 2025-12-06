// ============================================
// INITIALIZATION & ERROR HANDLING
// Load this file FIRST after config.js
// ============================================

// Ensure API_URL is available globally
if (!window.API_URL) {
    window.API_URL = 'http://localhost:3000/api';
    console.warn('API_URL not found from config.js, using fallback');
}

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.message, e.filename, e.lineno);
});

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
});

// Ensure all required functions are available
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 App initializing...');
    console.log('📡 API_URL:', window.API_URL);
    console.log('⚙️ API_CONFIG:', window.API_CONFIG);
    
    // Check if all required libraries are loaded
    const checks = {
        'Leaflet': typeof L !== 'undefined',
        'Chart.js': typeof Chart !== 'undefined',
        'Socket.io': typeof io !== 'undefined',
        'API_URL': typeof window.API_URL !== 'undefined'
    };
    
    console.log('📦 Library check:', checks);
    
    // Verify critical elements exist
    const criticalElements = [
        'addResourceForm',
        'searchInput',
        'categoryFilter',
        'resourcesContainer'
    ];
    
    criticalElements.forEach(id => {
        const el = document.getElementById(id);
        if (!el) {
            console.warn(`⚠️ Missing element: #${id}`);
        } else {
            console.log(`✅ Found element: #${id}`);
        }
    });
    
    console.log('✅ Initialization complete!');
});

// Export global helper
window.getApiUrl = function() {
    return window.API_URL || 'http://localhost:3000/api';
};

console.log('📝 Init.js loaded - API_URL:', window.API_URL);
