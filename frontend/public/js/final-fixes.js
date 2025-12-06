// ============================================
// FINAL COMPREHENSIVE FIXES - Yousif's Platform
// ============================================
console.log('🔧 Loading final fixes...');

// Fix 1: Auto-fill email in booking form from localStorage
(function fixBookingEmail() {
    const originalOpenBooking = window.openBookingModal;
    if (originalOpenBooking) {
        window.openBookingModal = function(resource) {
            originalOpenBooking(resource);
            
            // Auto-fill from localStorage after modal opens
            setTimeout(() => {
                const nameInput = document.getElementById('bookingName');
                const emailInput = document.getElementById('bookingEmail');
                const phoneInput = document.getElementById('bookingPhone');
                
                // Try multiple sources for user data
                const savedName = localStorage.getItem('userName') || 
                                 localStorage.getItem('currentUserName') || 
                                 window.currentUserName || '';
                const savedEmail = localStorage.getItem('userEmail') || 
                                  localStorage.getItem('currentUserEmail') || 
                                  window.currentUserEmail || 
                                  localStorage.getItem('adminEmail') || '';
                const savedPhone = localStorage.getItem('userPhone') || '';
                
                if (nameInput && !nameInput.value) nameInput.value = savedName;
                if (emailInput && !emailInput.value) emailInput.value = savedEmail;
                if (phoneInput && !phoneInput.value) phoneInput.value = savedPhone;
                
                console.log('✅ Booking form auto-filled:', {name: savedName, email: savedEmail});
                
                // Add visible feedback if fields are filled
                if (savedEmail) {
                    emailInput.style.background = '#e8f5e9';
                    setTimeout(() => emailInput.style.background = '', 2000);
                }
            }, 100);
        };
        console.log('✅ Booking email auto-fill enabled');
    }
})();

// Fix 2: Ensure gallery function is globally available
if (!window.openImageGallery) {
    window.openImageGallery = function(images, currentIndex = 0) {
        console.log('🖼️ Opening gallery with', images.length, 'images');
        
        // Create modal if doesn't exist
        let modal = document.querySelector('.image-gallery-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'image-gallery-modal';
            document.body.appendChild(modal);
        }
        
        modal.className = 'image-gallery-modal active';
        modal.innerHTML = `
            <div class="gallery-overlay" onclick="closeImageGallery()"></div>
            <div class="gallery-content">
                <button class="gallery-close" onclick="closeImageGallery()">
                    <i class="fas fa-times"></i>
                </button>
                <button class="gallery-prev" onclick="galleryNavigate(-1)">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="gallery-next" onclick="galleryNavigate(1)">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <div class="gallery-image-container">
                    <img id="galleryMainImage" src="${images[currentIndex].url}" alt="Gallery Image">
                    <div class="gallery-counter">${currentIndex + 1} / ${images.length}</div>
                </div>
                <div class="gallery-thumbnails">
                    ${images.map((img, index) => `
                        <img src="${img.url}" 
                             alt="Thumbnail ${index + 1}"
                             class="gallery-thumb ${index === currentIndex ? 'active' : ''}"
                             onclick="changeGalleryImage(${index})">
                    `).join('')}
                </div>
            </div>
        `;
        
        // Store current gallery state
        window.currentGalleryImages = images;
        window.currentGalleryIndex = currentIndex;
        
        // Keyboard navigation
        document.addEventListener('keydown', handleGalleryKeyboard);
    };
    
    window.closeImageGallery = function() {
        const modal = document.querySelector('.image-gallery-modal');
        if (modal) {
            modal.className = 'image-gallery-modal';
            setTimeout(() => modal.remove(), 300);
        }
        document.removeEventListener('keydown', handleGalleryKeyboard);
    };
    
    window.galleryNavigate = function(direction) {
        if (!window.currentGalleryImages) return;
        
        window.currentGalleryIndex += direction;
        if (window.currentGalleryIndex < 0) {
            window.currentGalleryIndex = window.currentGalleryImages.length - 1;
        } else if (window.currentGalleryIndex >= window.currentGalleryImages.length) {
            window.currentGalleryIndex = 0;
        }
        
        changeGalleryImage(window.currentGalleryIndex);
    };
    
    window.changeGalleryImage = function(index) {
        window.currentGalleryIndex = index;
        const mainImg = document.getElementById('galleryMainImage');
        const counter = document.querySelector('.gallery-counter');
        const thumbs = document.querySelectorAll('.gallery-thumb');
        
        if (mainImg) {
            mainImg.style.opacity = '0';
            setTimeout(() => {
                mainImg.src = window.currentGalleryImages[index].url;
                mainImg.style.opacity = '1';
            }, 150);
        }
        
        if (counter) {
            counter.textContent = `${index + 1} / ${window.currentGalleryImages.length}`;
        }
        
        thumbs.forEach((thumb, i) => {
            thumb.className = i === index ? 'gallery-thumb active' : 'gallery-thumb';
        });
    };
    
    function handleGalleryKeyboard(e) {
        if (e.key === 'Escape') closeImageGallery();
        if (e.key === 'ArrowLeft') galleryNavigate(-1);
        if (e.key === 'ArrowRight') galleryNavigate(1);
    }
    
    console.log('✅ Gallery functions created globally');
}

// Fix 3: Enhanced form validation with helpful messages
(function enhanceFormValidation() {
    const originalSubmit = window.submitBooking;
    if (originalSubmit) {
        window.submitBooking = async function() {
            const name = document.getElementById('bookingName')?.value.trim();
            const email = document.getElementById('bookingEmail')?.value.trim();
            const phone = document.getElementById('bookingPhone')?.value.trim();
            const startDate = document.getElementById('bookingStart')?.value;
            const endDate = document.getElementById('bookingEnd')?.value;
            
            // Enhanced validation with specific messages
            if (!name) {
                showToast('❌ Please enter your name', 'error');
                document.getElementById('bookingName')?.focus();
                return;
            }
            
            if (!email) {
                showToast('❌ Please enter your email address', 'error');
                document.getElementById('bookingEmail')?.focus();
                return;
            }
            
            if (!email.includes('@') || !email.includes('.')) {
                showToast('❌ Please enter a valid email (e.g., your@email.com)', 'error');
                document.getElementById('bookingEmail')?.focus();
                return;
            }
            
            if (!startDate) {
                showToast('❌ Please select start date', 'error');
                document.getElementById('bookingStart')?.focus();
                return;
            }
            
            if (!endDate) {
                showToast('❌ Please select end date', 'error');
                document.getElementById('bookingEnd')?.focus();
                return;
            }
            
            // Save user data for next time
            localStorage.setItem('userName', name);
            localStorage.setItem('userEmail', email);
            if (phone) localStorage.setItem('userPhone', phone);
            
            console.log('✅ Form validated, saved user data:', {name, email, phone});
            
            // Call original submit
            return originalSubmit();
        };
        console.log('✅ Enhanced form validation enabled');
    }
})();

// Fix 4: Image click handlers for resource cards
(function fixImageClicks() {
    document.addEventListener('click', function(e) {
        // Check if clicked element or parent is resource image
        const imgElement = e.target.closest('.resource-image img, .resource-images-grid img');
        if (imgElement) {
            // Find parent resource card
            const card = imgElement.closest('.resource-card, .resource-detail');
            if (card) {
                // Try to get images from data attribute or from card
                const imagesData = card.dataset.images;
                if (imagesData) {
                    try {
                        const images = JSON.parse(imagesData);
                        const index = parseInt(imgElement.dataset.index || 0);
                        window.openImageGallery(images, index);
                    } catch (err) {
                        console.error('Error parsing images:', err);
                    }
                }
            }
        }
    });
    console.log('✅ Image click handlers ready');
})();

// Fix 5: Auto-save chat user info for booking form
if (window.socket) {
    const originalJoinChat = window.joinChatRoom;
    if (originalJoinChat) {
        window.joinChatRoom = function(resourceId, resourceTitle) {
            const result = originalJoinChat(resourceId, resourceTitle);
            
            // Save user info from chat
            const userName = document.getElementById('chatUserName')?.value;
            const userEmail = document.getElementById('chatUserEmail')?.value;
            
            if (userName) {
                localStorage.setItem('userName', userName);
                window.currentUserName = userName;
            }
            if (userEmail) {
                localStorage.setItem('userEmail', userEmail);
                window.currentUserEmail = userEmail;
            }
            
            return result;
        };
        console.log('✅ Chat-to-booking data sync enabled');
    }
}

// Fix 6: Visual feedback for required fields
(function addRequiredFieldIndicators() {
    const style = document.createElement('style');
    style.textContent = `
        input:required:invalid:not(:placeholder-shown) {
            border-color: #ff6b6b !important;
            background-color: #fff5f5 !important;
        }
        input:required:valid {
            border-color: #51cf66 !important;
        }
        .form-group label:after {
            content: ' *';
            color: #ff6b6b;
            font-weight: bold;
        }
        .form-group label:not(:has(input:required)):after {
            content: '';
        }
    `;
    document.head.appendChild(style);
    console.log('✅ Visual field indicators added');
})();

// Fix 7: Gallery CSS injection (if not loaded)
(function ensureGalleryStyles() {
    const hasGalleryCSS = Array.from(document.styleSheets).some(sheet => {
        try {
            return sheet.href && sheet.href.includes('gallery.css');
        } catch (e) {
            return false;
        }
    });
    
    if (!hasGalleryCSS) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/gallery.css';
        document.head.appendChild(link);
        console.log('✅ Gallery CSS loaded');
    }
})();

// Fix 8: Console helper for debugging
window.debugBooking = function() {
    console.log('🔍 Booking Form Debug Info:');
    console.log('Name:', document.getElementById('bookingName')?.value);
    console.log('Email:', document.getElementById('bookingEmail')?.value);
    console.log('Phone:', document.getElementById('bookingPhone')?.value);
    console.log('Start:', document.getElementById('bookingStart')?.value);
    console.log('End:', document.getElementById('bookingEnd')?.value);
    console.log('Purpose:', document.getElementById('bookingPurpose')?.value);
    console.log('Saved Data:', {
        name: localStorage.getItem('userName'),
        email: localStorage.getItem('userEmail'),
        phone: localStorage.getItem('userPhone')
    });
};

console.log('✅ All final fixes loaded successfully!');
console.log('💡 Type debugBooking() in console to check form data');
