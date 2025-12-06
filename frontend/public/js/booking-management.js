// 📋 Booking Management System - Owner Dashboard

console.log('📋 Loading booking management system...');

// Load all bookings for current user
async function loadMyBookings() {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
        console.log('⚠️ User not logged in');
        return;
    }

    console.log('📦 Loading bookings for:', userEmail);

    try {
        // Get resources owned by current user
        const resourcesResponse = await fetch(`${API_URL}/resources`);
        const allResources = await resourcesResponse.json();
        const myResources = allResources.filter(r => r.ownerEmail === userEmail);
        const myResourceIds = myResources.map(r => r._id);

        console.log(`📦 You own ${myResources.length} resources`);

        // Get all bookings
        const bookingsResponse = await fetch(`${API_URL}/bookings`);
        const allBookings = await bookingsResponse.json();

        // Filter bookings for my resources
        const myResourceBookings = allBookings.filter(booking => 
            myResourceIds.includes(booking.resourceId?._id || booking.resourceId)
        );

        // Get bookings I made
        const myMadeBookings = allBookings.filter(booking => 
            booking.bookedBy?.email === userEmail
        );

        console.log(`📋 Received bookings: ${myResourceBookings.length}`);
        console.log(`🎫 Made bookings: ${myMadeBookings.length}`);

        displayBookingsManagement(myResourceBookings, myMadeBookings);

    } catch (error) {
        console.error('❌ Error loading bookings:', error);
        showToast('Failed to load bookings', 'error');
    }
}

// Display bookings in management UI
function displayBookingsManagement(receivedBookings, madeBookings) {
    const bookingSection = document.getElementById('booking-section');
    if (!bookingSection) return;

    // Add management UI if not exists
    let managementContainer = document.getElementById('bookings-management');
    if (!managementContainer) {
        managementContainer = document.createElement('div');
        managementContainer.id = 'bookings-management';
        managementContainer.className = 'bookings-management-container';
        bookingSection.insertBefore(managementContainer, bookingSection.firstChild);
    }

    managementContainer.innerHTML = `
        <div class="bookings-tabs">
            <button class="booking-tab active" data-tab="received">
                <i class="fas fa-inbox"></i>
                <span>Received Bookings</span>
                <span class="badge">${receivedBookings.length}</span>
            </button>
            <button class="booking-tab" data-tab="made">
                <i class="fas fa-calendar-check"></i>
                <span>My Bookings</span>
                <span class="badge">${madeBookings.length}</span>
            </button>
        </div>

        <div class="bookings-content">
            <div id="received-bookings" class="booking-tab-content active">
                ${displayReceivedBookings(receivedBookings)}
            </div>
            <div id="made-bookings" class="booking-tab-content">
                ${displayMadeBookings(madeBookings)}
            </div>
        </div>
    `;

    // Setup tab switching
    document.querySelectorAll('.booking-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.booking-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.booking-tab-content').forEach(c => c.classList.remove('active'));
            
            tab.classList.add('active');
            const targetTab = tab.dataset.tab;
            document.getElementById(`${targetTab}-bookings`).classList.add('active');
        });
    });

    // Add CSS if not exists
    if (!document.getElementById('booking-management-styles')) {
        const style = document.createElement('style');
        style.id = 'booking-management-styles';
        style.textContent = `
            .bookings-management-container {
                margin-bottom: 30px;
            }

            .bookings-tabs {
                display: flex;
                gap: 10px;
                margin-bottom: 20px;
                border-bottom: 2px solid #e5e7eb;
            }

            .booking-tab {
                padding: 15px 25px;
                background: transparent;
                border: none;
                border-bottom: 3px solid transparent;
                cursor: pointer;
                font-size: 16px;
                font-weight: 600;
                color: #666;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .booking-tab:hover {
                color: #667eea;
                background: rgba(102, 126, 234, 0.05);
            }

            .booking-tab.active {
                color: #667eea;
                border-bottom-color: #667eea;
            }

            .booking-tab .badge {
                background: #667eea;
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 700;
            }

            .booking-tab-content {
                display: none;
            }

            .booking-tab-content.active {
                display: block;
            }

            .booking-card {
                background: white;
                border-radius: 15px;
                padding: 20px;
                margin-bottom: 15px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                border-left: 4px solid #667eea;
                transition: all 0.3s ease;
            }

            .booking-card:hover {
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                transform: translateY(-2px);
            }

            .booking-card.pending {
                border-left-color: #f59e0b;
            }

            .booking-card.confirmed {
                border-left-color: #10b981;
            }

            .booking-card.cancelled {
                border-left-color: #ef4444;
                opacity: 0.7;
            }

            .booking-card.completed {
                border-left-color: #3b82f6;
            }

            .booking-header {
                display: flex;
                justify-content: space-between;
                align-items: start;
                margin-bottom: 15px;
            }

            .booking-title {
                font-size: 18px;
                font-weight: 700;
                color: #1f2937;
                margin-bottom: 5px;
            }

            .booking-status {
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 700;
                text-transform: uppercase;
            }

            .booking-status.pending {
                background: #fef3c7;
                color: #92400e;
            }

            .booking-status.confirmed {
                background: #d1fae5;
                color: #065f46;
            }

            .booking-status.cancelled {
                background: #fee2e2;
                color: #991b1b;
            }

            .booking-status.completed {
                background: #dbeafe;
                color: #1e40af;
            }

            .booking-details {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-bottom: 15px;
            }

            .booking-detail-item {
                display: flex;
                align-items: center;
                gap: 8px;
                color: #6b7280;
                font-size: 14px;
            }

            .booking-detail-item i {
                color: #667eea;
                width: 20px;
            }

            .booking-actions {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
                margin-top: 15px;
                padding-top: 15px;
                border-top: 1px solid #e5e7eb;
            }

            .booking-btn {
                padding: 8px 16px;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }

            .booking-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }

            .booking-btn.approve {
                background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                color: white;
            }

            .booking-btn.reject {
                background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
                color: white;
            }

            .booking-btn.complete {
                background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                color: white;
            }

            .booking-btn.cancel {
                background: #f3f4f6;
                color: #6b7280;
                border: 1px solid #d1d5db;
            }

            .booking-btn.view {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }

            .empty-bookings {
                text-align: center;
                padding: 60px 20px;
                color: #9ca3af;
            }

            .empty-bookings i {
                font-size: 64px;
                margin-bottom: 20px;
                opacity: 0.3;
            }
        `;
        document.head.appendChild(style);
    }
}

// Display received bookings (for resource owners)
function displayReceivedBookings(bookings) {
    if (bookings.length === 0) {
        return `
            <div class="empty-bookings">
                <i class="fas fa-inbox"></i>
                <h3>No booking requests yet</h3>
                <p>When someone books your resources, they will appear here</p>
            </div>
        `;
    }

    // Sort by status and date
    const sortedBookings = bookings.sort((a, b) => {
        const statusOrder = { pending: 0, confirmed: 1, completed: 2, cancelled: 3 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
            return statusOrder[a.status] - statusOrder[b.status];
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return sortedBookings.map(booking => {
        const resource = booking.resourceId;
        const startDate = new Date(booking.startDate).toLocaleDateString();
        const endDate = new Date(booking.endDate).toLocaleDateString();
        const createdAt = new Date(booking.createdAt).toLocaleDateString();
        
        return `
            <div class="booking-card ${booking.status}">
                <div class="booking-header">
                    <div>
                        <div class="booking-title">${resource?.title || booking.resourceTitle}</div>
                        <div style="color: #9ca3af; font-size: 12px;">Requested on ${createdAt}</div>
                    </div>
                    <span class="booking-status ${booking.status}">${booking.status}</span>
                </div>

                <div class="booking-details">
                    <div class="booking-detail-item">
                        <i class="fas fa-user"></i>
                        <span><strong>${booking.bookedBy.name}</strong></span>
                    </div>
                    <div class="booking-detail-item">
                        <i class="fas fa-envelope"></i>
                        <span>${booking.bookedBy.email}</span>
                    </div>
                    ${booking.bookedBy.phone ? `
                        <div class="booking-detail-item">
                            <i class="fas fa-phone"></i>
                            <span>${booking.bookedBy.phone}</span>
                        </div>
                    ` : ''}
                    <div class="booking-detail-item">
                        <i class="fas fa-calendar"></i>
                        <span>${startDate} → ${endDate}</span>
                    </div>
                    <div class="booking-detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${booking.duration?.days || 0} days, ${booking.duration?.hours || 0} hours</span>
                    </div>
                    ${booking.purpose ? `
                        <div class="booking-detail-item" style="grid-column: 1 / -1;">
                            <i class="fas fa-comment"></i>
                            <span><strong>Purpose:</strong> ${booking.purpose}</span>
                        </div>
                    ` : ''}
                </div>

                <div class="booking-actions">
                    ${booking.status === 'pending' ? `
                        <button class="booking-btn approve" onclick="approveBooking('${booking._id}')">
                            <i class="fas fa-check"></i> Approve
                        </button>
                        <button class="booking-btn reject" onclick="rejectBooking('${booking._id}')">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    ` : ''}
                    ${booking.status === 'confirmed' ? `
                        <button class="booking-btn complete" onclick="completeBooking('${booking._id}')">
                            <i class="fas fa-check-double"></i> Mark as Completed
                        </button>
                    ` : ''}
                    <button class="booking-btn view" onclick="viewBookingDetails('${booking._id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Display bookings made by current user
function displayMadeBookings(bookings) {
    if (bookings.length === 0) {
        return `
            <div class="empty-bookings">
                <i class="fas fa-calendar-times"></i>
                <h3>No bookings yet</h3>
                <p>Browse resources and make your first booking!</p>
            </div>
        `;
    }

    return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(booking => {
        const resource = booking.resourceId;
        const startDate = new Date(booking.startDate).toLocaleDateString();
        const endDate = new Date(booking.endDate).toLocaleDateString();
        
        return `
            <div class="booking-card ${booking.status}">
                <div class="booking-header">
                    <div>
                        <div class="booking-title">${resource?.title || booking.resourceTitle}</div>
                        <div style="color: #9ca3af; font-size: 12px;">Owner: ${resource?.owner || booking.resourceOwner}</div>
                    </div>
                    <span class="booking-status ${booking.status}">${booking.status}</span>
                </div>

                <div class="booking-details">
                    <div class="booking-detail-item">
                        <i class="fas fa-calendar"></i>
                        <span>${startDate} → ${endDate}</span>
                    </div>
                    <div class="booking-detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${booking.duration?.days || 0} days, ${booking.duration?.hours || 0} hours</span>
                    </div>
                    <div class="booking-detail-item">
                        <i class="fas fa-barcode"></i>
                        <span><strong>Code:</strong> ${booking.confirmationCode}</span>
                    </div>
                </div>

                <div class="booking-actions">
                    ${booking.status === 'pending' || booking.status === 'confirmed' ? `
                        <button class="booking-btn cancel" onclick="cancelMyBooking('${booking._id}')">
                            <i class="fas fa-ban"></i> Cancel Booking
                        </button>
                    ` : ''}
                    <button class="booking-btn view" onclick="viewBookingDetails('${booking._id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                    ${booking.qrCode ? `
                        <button class="booking-btn view" onclick="showQRCode('${booking.qrCode}')">
                            <i class="fas fa-qrcode"></i> Show QR
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Approve booking
window.approveBooking = async function(bookingId) {
    if (!confirm('Approve this booking?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'confirmed' })
        });

        if (response.ok) {
            showToast('✅ Booking approved!', 'success');
            loadMyBookings();
        } else {
            throw new Error('Failed to approve booking');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        showToast('Failed to approve booking', 'error');
    }
};

// Reject booking
window.rejectBooking = async function(bookingId) {
    const reason = prompt('Enter rejection reason (optional):');
    
    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                status: 'cancelled',
                reason: reason || 'Rejected by owner'
            })
        });

        if (response.ok) {
            showToast('❌ Booking rejected', 'info');
            loadMyBookings();
        } else {
            throw new Error('Failed to reject booking');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        showToast('Failed to reject booking', 'error');
    }
};

// Complete booking
window.completeBooking = async function(bookingId) {
    if (!confirm('Mark this booking as completed?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'completed' })
        });

        if (response.ok) {
            showToast('✅ Booking completed!', 'success');
            loadMyBookings();
        } else {
            throw new Error('Failed to complete booking');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        showToast('Failed to complete booking', 'error');
    }
};

// Cancel my booking
window.cancelMyBooking = async function(bookingId) {
    const reason = prompt('Why do you want to cancel?');
    if (!reason) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason })
        });

        if (response.ok) {
            showToast('❌ Booking cancelled', 'info');
            loadMyBookings();
        } else {
            throw new Error('Failed to cancel booking');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        showToast('Failed to cancel booking', 'error');
    }
};

// View booking details
window.viewBookingDetails = async function(bookingId) {
    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        const booking = bookings.find(b => b._id === bookingId);

        if (!booking) {
            showToast('Booking not found', 'error');
            return;
        }

        const modal = document.getElementById('detailModal') || createDetailModal();
        const modalBody = document.getElementById('modalBody');

        modalBody.innerHTML = `
            <div style="padding: 20px;">
                <h2 style="margin-bottom: 20px;">📋 Booking Details</h2>
                
                <div style="background: #f9fafb; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                    <h3 style="margin-top: 0;">${booking.resourceTitle}</h3>
                    <div style="margin-bottom: 10px;">
                        <span class="booking-status ${booking.status}">${booking.status}</span>
                    </div>
                    <p><strong>Confirmation Code:</strong> <span style="font-size: 20px; color: #667eea;">${booking.confirmationCode}</span></p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
                    <div>
                        <strong>👤 Booked By:</strong><br>
                        ${booking.bookedBy.name}<br>
                        ${booking.bookedBy.email}<br>
                        ${booking.bookedBy.phone || ''}
                    </div>
                    <div>
                        <strong>📅 Duration:</strong><br>
                        From: ${new Date(booking.startDate).toLocaleString()}<br>
                        To: ${new Date(booking.endDate).toLocaleString()}<br>
                        ${booking.duration?.days || 0} days, ${booking.duration?.hours || 0} hours
                    </div>
                </div>

                ${booking.purpose ? `<p><strong>Purpose:</strong> ${booking.purpose}</p>` : ''}

                ${booking.qrCode ? `
                    <div style="text-align: center; margin-top: 30px;">
                        <h3>🎫 QR Code</h3>
                        <img src="${booking.qrCode}" alt="QR Code" style="max-width: 250px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" />
                    </div>
                ` : ''}
            </div>
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    } catch (error) {
        console.error('❌ Error:', error);
        showToast('Failed to load booking details', 'error');
    }
};

// Show QR Code
window.showQRCode = function(qrCode) {
    const modal = document.getElementById('detailModal') || createDetailModal();
    const modalBody = document.getElementById('modalBody');

    modalBody.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <h2>🎫 Your QR Code</h2>
            <p>Show this to verify your booking</p>
            <img src="${qrCode}" alt="QR Code" style="max-width: 400px; margin: 20px 0; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);" />
            <button onclick="downloadQRCode('${qrCode}')" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                <i class="fas fa-download"></i> Download QR Code
            </button>
        </div>
    `;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
};

// Download QR Code
window.downloadQRCode = function(qrCode) {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = 'booking-qr-code.png';
    link.click();
    showToast('✅ QR Code downloaded!', 'success');
};

// Create detail modal if not exists
function createDetailModal() {
    const modal = document.createElement('div');
    modal.id = 'detailModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.classList.remove('active'); document.body.style.overflow='';">&times;</span>
            <div id="modalBody"></div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

// Auto-load bookings when booking section is shown
document.addEventListener('DOMContentLoaded', () => {
    const bookingNavLink = document.querySelector('a[href="#bookings"]') || 
                          document.querySelector('[data-section="bookings"]');
    
    if (bookingNavLink) {
        bookingNavLink.addEventListener('click', () => {
            setTimeout(loadMyBookings, 300);
        });
    }

    // Load if booking section is already active
    const bookingSection = document.getElementById('booking-section');
    if (bookingSection && bookingSection.classList.contains('active')) {
        loadMyBookings();
    }
});

console.log('✅ Booking management system loaded!');
console.log('💡 Features:');
console.log('   - Received Bookings (approve/reject)');
console.log('   - My Bookings (view/cancel)');
console.log('   - QR Code display/download');
console.log('   - Auto status updates');
