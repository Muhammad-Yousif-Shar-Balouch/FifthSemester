// Resource Booking System
// Use global API_URL from config.js
let currentBookingResource = null;
// Use shared user info from window (set by chat.js or here)
if (!window.currentUserName) window.currentUserName = localStorage.getItem('userName') || '';
if (!window.currentUserEmail) window.currentUserEmail = localStorage.getItem('userEmail') || '';

// Wrapper function for opening booking from resource detail
window.openBookingForResource = async function(resourceId) {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`);
        const resource = await response.json();
        openBookingModal(resource);
    } catch (error) {
        console.error('Error loading resource for booking:', error);
        showToast('Error loading resource', 'error');
    }
};

// Open booking modal
function openBookingModal(resource) {
    currentBookingResource = resource;
    
    // Pre-fill user info if available
    document.getElementById('bookingName').value = window.currentUserName || '';
    document.getElementById('bookingEmail').value = window.currentUserEmail || '';
    
    // Set minimum dates (today)
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const startInput = document.getElementById('bookingStart');
    const endInput = document.getElementById('bookingEnd');
    
    startInput.min = now.toISOString().slice(0, 16);
    endInput.min = tomorrow.toISOString().slice(0, 16);
    
    // Show modal
    const modal = document.getElementById('bookingModal');
    modal.style.display = 'flex';
    modal.classList.add('active');
    
    // Add event listeners for date changes and validation
    startInput.addEventListener('change', updateBookingSummary);
    endInput.addEventListener('change', updateBookingSummary);
    
    // Add email validation
    const emailInput = document.getElementById('bookingEmail');
    emailInput.addEventListener('input', validateEmail);
    
    // Add phone validation (only numbers)
    const phoneInput = document.getElementById('bookingPhone');
    phoneInput.addEventListener('input', validatePhone);
    
    // Load existing bookings to show availability
    loadResourceBookings(resource._id);
}

// Validate email format
function validateEmail(e) {
    const emailInput = e.target;
    const email = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailPattern.test(email)) {
        emailInput.style.borderColor = '#dc3545';
        emailInput.setCustomValidity('Please enter a valid email address');
    } else {
        emailInput.style.borderColor = '';
        emailInput.setCustomValidity('');
    }
}

// Validate phone (only numbers and common formats)
function validatePhone(e) {
    const phoneInput = e.target;
    // Allow only numbers, spaces, +, -, ()
    phoneInput.value = phoneInput.value.replace(/[^\d\s\+\-\(\)]/g, '');
}

// Close booking modal
function closeBookingModal() {
    document.getElementById('bookingModal').classList.remove('active');
    currentBookingResource = null;
}

// Load existing bookings for a resource
async function loadResourceBookings(resourceId) {
    try {
        const response = await fetch(`/api/bookings/resource/${resourceId}`);
        const bookings = await response.json();
        
        // Show booked dates (implement calendar view if needed)
        console.log('Existing bookings:', bookings);
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Update booking summary (duration, cost estimate)
function updateBookingSummary() {
    const startDate = new Date(document.getElementById('bookingStart').value);
    const endDate = new Date(document.getElementById('bookingEnd').value);
    
    if (!startDate || !endDate || endDate <= startDate) {
        document.getElementById('bookingSummary').innerHTML = '';
        return;
    }
    
    const diffMs = endDate - startDate;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    const summary = `
        <div class="summary-card">
            <h4><i class="fas fa-clock"></i> Duration</h4>
            <p><strong>${days}</strong> days, <strong>${hours}</strong> hours</p>
        </div>
        <div class="summary-card">
            <h4><i class="fas fa-calendar"></i> Dates</h4>
            <p><strong>From:</strong> ${startDate.toLocaleDateString()}<br>
            <strong>To:</strong> ${endDate.toLocaleDateString()}</p>
        </div>
    `;
    
    document.getElementById('bookingSummary').innerHTML = summary;
}

// Submit booking
async function submitBooking() {
    // 🔒 SECURITY: Require login to book resources
    if (typeof requireLogin === 'function' && !requireLogin('book this resource')) {
        closeBookingModal();
        return;
    }
    
    // Validate form
    const name = document.getElementById('bookingName').value.trim();
    const email = document.getElementById('bookingEmail').value.trim();
    const phone = document.getElementById('bookingPhone').value.trim();
    const country = document.getElementById('bookingCountry').value;
    const address = document.getElementById('bookingAddress').value.trim();
    const startDate = document.getElementById('bookingStart').value;
    const endDate = document.getElementById('bookingEnd').value;
    const purpose = document.getElementById('bookingPurpose').value.trim();
    
    // Required fields validation
    if (!name || !email || !phone || !country || !address || !startDate || !endDate) {
        showToast('❌ Please fill in all required fields', 'error');
        return;
    }
    
    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        showToast('❌ Please enter a valid email address', 'error');
        return;
    }
    
    // Phone validation (at least 10 digits)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        showToast('❌ Please enter a valid phone number (at least 10 digits)', 'error');
        return;
    }
    
    // Date validation
    if (new Date(endDate) <= new Date(startDate)) {
        showToast('❌ End date must be after start date', 'error');
        return;
    }
    
    // Create booking
    const bookingData = {
        resourceId: currentBookingResource._id,
        bookedBy: {
            name,
            email,
            phone,
            country,
            address
        },
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        purpose
    };
    
    try {
        showLoading('Processing booking...');
        
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        hideLoading();
        
        if (response.ok) {
            showToast('Booking confirmed! Check your email for confirmation.', 'success');
            closeBookingModal();
            showBookingConfirmation(result);
        } else {
            showToast(result.error || 'Booking failed', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Booking error:', error);
        showToast('Failed to create booking. Please try again.', 'error');
    }
}

// Show booking confirmation
function showBookingConfirmation(booking) {
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="booking-confirmation">
            <div class="confirmation-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2>Booking Confirmed!</h2>
            <div class="confirmation-details">
                <p><strong>Confirmation Code:</strong></p>
                <div class="confirmation-code">${booking.confirmationCode}</div>
                
                <p><strong>Resource:</strong> ${booking.resourceTitle}</p>
                <p><strong>Duration:</strong> ${booking.duration.days} days, ${booking.duration.hours} hours</p>
                
                <div class="qr-code-container">
                    <p><strong>QR Code for Verification:</strong></p>
                    <img src="${booking.qrCode}" alt="Booking QR Code" />
                    <p class="qr-instruction">Show this QR code when picking up the resource</p>
                </div>
                
                <div class="confirmation-actions">
                    <button onclick="downloadBookingPDF('${booking._id}')" class="btn-secondary">
                        <i class="fas fa-download"></i> Download PDF
                    </button>
                    <button onclick="viewMyBookings()" class="btn-primary">
                        <i class="fas fa-list"></i> View My Bookings
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('resourceModal').classList.add('active');
}

// View user's bookings
async function viewMyBookings() {
    if (!window.currentUserEmail) {
        showToast('Please provide your email', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/api/bookings/user/${window.currentUserEmail}`);
        const bookings = await response.json();
        
        const modalBody = document.getElementById('modalBody');
        
        if (bookings.length === 0) {
            modalBody.innerHTML = '<p class="no-data">You have no bookings yet.</p>';
        } else {
            let html = '<h2>My Bookings</h2><div class="bookings-list">';
            
            bookings.forEach(booking => {
                const statusClass = {
                    'pending': 'status-pending',
                    'confirmed': 'status-confirmed',
                    'cancelled': 'status-cancelled',
                    'completed': 'status-completed'
                }[booking.status];
                
                html += `
                    <div class="booking-card ${statusClass}">
                        <div class="booking-header">
                            <h3>${booking.resourceTitle}</h3>
                            <span class="booking-status">${booking.status.toUpperCase()}</span>
                        </div>
                        <p><strong>Confirmation:</strong> ${booking.confirmationCode}</p>
                        <p><strong>Dates:</strong> ${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</p>
                        <p><strong>Duration:</strong> ${booking.duration.days} days, ${booking.duration.hours} hours</p>
                        ${booking.status === 'pending' || booking.status === 'confirmed' ? `
                            <button onclick="cancelBooking('${booking._id}')" class="btn-danger">
                                <i class="fas fa-times"></i> Cancel Booking
                            </button>
                        ` : ''}
                    </div>
                `;
            });
            
            html += '</div>';
            modalBody.innerHTML = html;
        }
        
        document.getElementById('resourceModal').classList.add('active');
    } catch (error) {
        console.error('Error loading bookings:', error);
        showToast('Failed to load bookings', 'error');
    }
}

// Cancel booking
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }
    
    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;
    
    try {
        const response = await fetch(`/api/bookings/${bookingId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason })
        });
        
        if (response.ok) {
            showToast('Booking cancelled successfully', 'success');
            viewMyBookings(); // Refresh list
        } else {
            showToast('Failed to cancel booking', 'error');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showToast('Failed to cancel booking', 'error');
    }
}

// Download booking PDF
function downloadBookingPDF(bookingId) {
    // This would need a backend endpoint to generate PDF
    showToast('PDF download feature coming soon!', 'info');
    // window.open(`/api/bookings/${bookingId}/pdf`, '_blank');
}

// Show loading overlay
function showLoading(message = 'Loading...') {
    const overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `
        <div class="loading-spinner"></div>
        <p>${message}</p>
    `;
    document.body.appendChild(overlay);
}

// Hide loading overlay
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.remove();
    }
}

// Close booking modal
window.closeBookingModal = function() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.style.display = 'none';
    }
};
