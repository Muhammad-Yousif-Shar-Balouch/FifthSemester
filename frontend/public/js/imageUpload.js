// Image Upload & Gallery Features
let selectedImages = [];
let uploadedImageUrls = [];

// Handle image selection
function handleImageSelect(event) {
    const files = Array.from(event.target.files);
    
    console.log('📷 Images selected:', files.length);
    
    if (files.length > 5) {
        showToast('Maximum 5 images allowed', 'error');
        return;
    }
    
    selectedImages = files;
    displayImagePreviews(files);
}

// Display image previews
function displayImagePreviews(files) {
    const previewContainer = document.getElementById('imagePreview');
    previewContainer.innerHTML = '';
    
    files.forEach((file, index) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const previewCard = document.createElement('div');
            previewCard.className = 'image-preview-card';
            previewCard.innerHTML = `
                <img src="${e.target.result}" alt="Preview ${index + 1}">
                <button type="button" class="remove-image-btn" onclick="removeImage(${index})">
                    <i class="fas fa-times"></i>
                </button>
                <div class="image-info">
                    <span class="image-name">${file.name}</span>
                    <span class="image-size">${formatFileSize(file.size)}</span>
                </div>
            `;
            previewContainer.appendChild(previewCard);
        };
        
        reader.readAsDataURL(file);
    });
}

// Remove image from selection
function removeImage(index) {
    selectedImages.splice(index, 1);
    
    // Update file input
    const dt = new DataTransfer();
    selectedImages.forEach(file => dt.items.add(file));
    document.getElementById('imageUpload').files = dt.files;
    
    displayImagePreviews(selectedImages);
    
    if (selectedImages.length === 0) {
        document.getElementById('imagePreview').innerHTML = '';
    }
}

// Upload images to server
async function uploadImages() {
    if (selectedImages.length === 0) {
        return [];
    }
    
    const formData = new FormData();
    selectedImages.forEach(file => {
        formData.append('images', file);
    });
    
    try {
        showLoading('Uploading images...');
        
        // Use API_URL from config
        const uploadUrl = window.API_URL ? `${window.API_URL.replace('/api', '')}/api/upload/multiple` : '/api/upload/multiple';
        
        const response = await fetch(uploadUrl, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        hideLoading();
        
        if (response.ok && result.success) {
            uploadedImageUrls = result.images.map(img => ({
                url: img.url,
                filename: img.filename
            }));
            showToast(`✅ ${result.count} images uploaded successfully!`, 'success');
            return uploadedImageUrls;
        } else {
            throw new Error(result.error || 'Upload failed');
        }
    } catch (error) {
        hideLoading();
        console.error('Upload error:', error);
        showToast('❌ Failed to upload images: ' + error.message, 'error');
        return [];
    }
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Image gallery modal - GLOBAL FUNCTION
window.openImageGallery = function(images, currentIndex = 0) {
    if (!images || images.length === 0) return;
    
    console.log('🖼️ Opening gallery with', images.length, 'images, starting at index', currentIndex);
    
    const modal = document.createElement('div');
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
    
    document.body.appendChild(modal);
    window.galleryImages = images;
    window.currentGalleryIndex = currentIndex;
}

// Close image gallery - GLOBAL
window.closeImageGallery = function() {
    const modal = document.querySelector('.image-gallery-modal');
    if (modal) {
        modal.remove();
    }
};

// Navigate gallery - GLOBAL
window.galleryNavigate = function(direction) {
    const images = window.galleryImages;
    if (!images) return;
    
    window.currentGalleryIndex += direction;
    
    if (window.currentGalleryIndex < 0) {
        window.currentGalleryIndex = images.length - 1;
    } else if (window.currentGalleryIndex >= images.length) {
        window.currentGalleryIndex = 0;
    }
    
    changeGalleryImage(window.currentGalleryIndex);
}

// Change gallery image - GLOBAL
window.changeGalleryImage = function(index) {
    const images = window.galleryImages;
    if (!images) return;
    
    window.currentGalleryIndex = index;
    
    document.getElementById('galleryMainImage').src = images[index].url;
    document.querySelector('.gallery-counter').textContent = `${index + 1} / ${images.length}`;
    
    // Update thumbnails
    document.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

// Keyboard navigation for gallery
document.addEventListener('keydown', function(e) {
    if (document.querySelector('.image-gallery-modal')) {
        if (e.key === 'ArrowLeft') galleryNavigate(-1);
        if (e.key === 'ArrowRight') galleryNavigate(1);
        if (e.key === 'Escape') closeImageGallery();
    }
});

