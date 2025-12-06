// 🎯 Booking Modal Visibility Fix

console.log('🔧 Loading booking modal visibility fix...');

// Ensure booking modal is properly styled and visible
function ensureBookingModalStyles() {
    const style = document.createElement('style');
    style.id = 'booking-modal-fix-styles';
    style.textContent = `
        /* Booking Modal Display Fix */
        #bookingModal {
            display: none;
            position: fixed;
            z-index: 2000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            overflow: auto;
            background-color: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(5px);
            animation: fadeIn 0.3s;
        }

        #bookingModal.active {
            display: flex !important;
            align-items: center;
            justify-content: center;
        }

        #bookingModal .modal-content {
            position: relative;
            background: white;
            margin: auto;
            width: 90%;
            max-width: 700px;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideDown 0.3s ease;
        }

        body.dark-mode #bookingModal .modal-content {
            background: #2d3748;
        }

        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-50px) scale(0.9);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        /* Ensure modal is on top */
        #bookingModal {
            z-index: 2500 !important;
        }

        /* Close button styling */
        #bookingModal .close {
            color: white;
            font-size: 32px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s ease;
        }

        #bookingModal .close:hover {
            transform: rotate(90deg);
            opacity: 0.8;
        }

        /* Booking form enhancements */
        .booking-form {
            max-height: calc(90vh - 100px);
            overflow-y: auto;
            padding: 30px;
        }

        .booking-form::-webkit-scrollbar {
            width: 8px;
        }

        .booking-form::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
        }

        .booking-form::-webkit-scrollbar-thumb {
            background: #667eea;
            border-radius: 10px;
        }

        body.dark-mode .booking-form::-webkit-scrollbar-track {
            background: #1a1a1a;
        }

        body.dark-mode .booking-form::-webkit-scrollbar-thumb {
            background: #764ba2;
        }
    `;
    
    // Remove old style if exists
    const oldStyle = document.getElementById('booking-modal-fix-styles');
    if (oldStyle) oldStyle.remove();
    
    document.head.appendChild(style);
    console.log('✅ Booking modal styles injected');
}

// Enhanced open booking modal function
window.openBookingModalEnhanced = async function(resourceId) {
    try {
        console.log('🎯 Opening booking modal for resource:', resourceId);
        
        // Fetch resource details
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        if (!response.ok) throw new Error('Failed to fetch resource');
        
        const resource = await response.json();
        console.log('📦 Resource loaded for booking:', resource);
        
        // Set current booking resource
        window.currentBookingResource = resource;
        
        // Pre-fill user info
        const userName = localStorage.getItem('userName') || '';
        const userEmail = localStorage.getItem('userEmail') || '';
        
        const nameInput = document.getElementById('bookingName');
        const emailInput = document.getElementById('bookingEmail');
        
        if (nameInput) nameInput.value = userName;
        if (emailInput) emailInput.value = userEmail;
        
        // Set minimum dates
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const startInput = document.getElementById('bookingStart');
        const endInput = document.getElementById('bookingEnd');
        
        if (startInput) {
            startInput.min = now.toISOString().slice(0, 16);
            startInput.value = now.toISOString().slice(0, 16);
        }
        
        if (endInput) {
            endInput.min = tomorrow.toISOString().slice(0, 16);
            endInput.value = tomorrow.toISOString().slice(0, 16);
        }
        
        // Get modal element
        const modal = document.getElementById('bookingModal');
        if (!modal) {
            console.error('❌ Booking modal element not found!');
            showToast('Booking modal not found', 'error');
            return;
        }
        
        // Show modal with animation
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scroll
        
        console.log('✅ Booking modal opened successfully');
        showToast('📅 Fill in booking details', 'info');
        
    } catch (error) {
        console.error('❌ Error opening booking modal:', error);
        showToast('Error opening booking form', 'error');
    }
};

// Enhanced close booking modal
window.closeBookingModalEnhanced = function() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scroll
        
        // Reset form
        const form = document.querySelector('.booking-form');
        if (form) {
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.id !== 'bookingName' && input.id !== 'bookingEmail') {
                    input.value = '';
                }
            });
        }
        
        console.log('✅ Booking modal closed');
    }
};

// Override existing functions
function overrideBookingFunctions() {
    // Override openBookingForResource
    if (typeof window.openBookingForResource !== 'undefined') {
        window.openBookingForResource = window.openBookingModalEnhanced;
        console.log('✅ openBookingForResource overridden');
    }
    
    // Override closeBookingModal
    if (typeof window.closeBookingModal !== 'undefined') {
        window.closeBookingModal = window.closeBookingModalEnhanced;
        console.log('✅ closeBookingModal overridden');
    }
}

// Click outside to close
document.addEventListener('click', function(e) {
    const modal = document.getElementById('bookingModal');
    if (modal && e.target === modal) {
        closeBookingModalEnhanced();
    }
});

// ESC key to close
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('bookingModal');
        if (modal && modal.classList.contains('active')) {
            closeBookingModalEnhanced();
        }
    }
});

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        ensureBookingModalStyles();
        overrideBookingFunctions();
        console.log('✅ Booking modal visibility fix initialized');
    });
} else {
    ensureBookingModalStyles();
    overrideBookingFunctions();
    console.log('✅ Booking modal visibility fix initialized');
}

// Test function - console se call kar sakte ho
window.testBookingModal = function(resourceId = '673199d02b4ade5ce85ef83e') {
    console.log('🧪 Testing booking modal with resource:', resourceId);
    openBookingModalEnhanced(resourceId);
};

console.log('✅ Booking modal visibility fix loaded!');
console.log('💡 To test: testBookingModal() in console');
