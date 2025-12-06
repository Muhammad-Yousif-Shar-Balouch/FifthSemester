// API Configuration - Single source of truth for all API endpoints
const API_CONFIG = {
    BASE_URL: 'http://localhost:3000',
    API_URL: 'http://localhost:3000/api',
    SOCKET_URL: 'http://localhost:3000'
};

// Export for use in other files - Make API_URL a global variable (not const)
if (typeof window !== 'undefined') {
    window.API_CONFIG = API_CONFIG;
    window.API_URL = API_CONFIG.API_URL; // This creates a property, not a const
}
