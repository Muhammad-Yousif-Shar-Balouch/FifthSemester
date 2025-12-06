// Reviews & Rating System - Frontend
console.log('⭐ Reviews System Loading...');

// Load reviews for a resource
window.loadReviews = async function(resourceId) {
    try {
        const response = await fetch(`${API_URL}/reviews/resource/${resourceId}`);
        const reviews = await response.json();
        displayReviews(reviews, resourceId);
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
};

// Display reviews
function displayReviews(reviews, resourceId) {
    const container = document.getElementById('reviewsContainer');
    if (!container) return;

    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    const ratingDistribution = calculateRatingDistribution(reviews);

    container.innerHTML = `
        <div class="reviews-header">
            <h3><i class="fas fa-star"></i> Reviews & Ratings</h3>
            <div class="reviews-summary">
                <div class="average-rating">
                    <div class="rating-number">${avgRating}</div>
                    <div class="rating-stars">${'⭐'.repeat(Math.round(avgRating))}</div>
                    <div class="rating-count">${reviews.length} review${reviews.length !== 1 ? 's' : ''}</div>
                </div>
                <div class="rating-distribution">
                    ${[5,4,3,2,1].map(star => `
                        <div class="rating-bar">
                            <span>${star}⭐</span>
                            <div class="bar">
                                <div class="fill" style="width: ${ratingDistribution[star] || 0}%"></div>
                            </div>
                            <span>${Math.round(ratingDistribution[star] || 0)}%</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <div class="write-review-section">
            <button onclick="openReviewModal('${resourceId}')" class="btn btn-primary">
                <i class="fas fa-edit"></i> Write a Review
            </button>
        </div>

        <div class="reviews-list">
            ${reviews.length === 0 ? `
                <div class="no-reviews">
                    <i class="fas fa-comments" style="font-size: 48px; color: #ddd;"></i>
                    <p>No reviews yet. Be the first to review!</p>
                </div>
            ` : reviews.map(createReviewCard).join('')}
        </div>
    `;
}

// Calculate rating distribution
function calculateRatingDistribution(reviews) {
    if (reviews.length === 0) return {};
    
    const distribution = {};
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    reviews.forEach(r => counts[r.rating]++);
    
    Object.keys(counts).forEach(star => {
        distribution[star] = (counts[star] / reviews.length) * 100;
    });
    
    return distribution;
}

// Create review card
function createReviewCard(review) {
    const stars = '⭐'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    const verifiedBadge = review.verified 
        ? '<span class="verified-badge"><i class="fas fa-check-circle"></i> Verified Booking</span>'
        : '';
    
    const photos = review.photos && review.photos.length > 0
        ? `<div class="review-photos">
            ${review.photos.map(photo => `
                <img src="${photo}" alt="Review photo" onclick="window.open('${photo}', '_blank')">
            `).join('')}
           </div>`
        : '';

    return `
        <div class="review-card">
            <div class="review-header">
                <div class="reviewer-info">
                    <div class="reviewer-avatar">
                        ${review.reviewer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div class="reviewer-name">${review.reviewer.name} ${verifiedBadge}</div>
                        <div class="review-date">${new Date(review.createdAt).toLocaleDateString()}</div>
                    </div>
                </div>
                <div class="review-rating">${stars}</div>
            </div>
            ${review.title ? `<h4 class="review-title">${review.title}</h4>` : ''}
            <p class="review-comment">${review.comment}</p>
            ${photos}
            <div class="review-actions">
                <button onclick="voteReview('${review._id}', 'helpful')" class="vote-btn">
                    <i class="fas fa-thumbs-up"></i> Helpful (${review.helpful || 0})
                </button>
                <button onclick="voteReview('${review._id}', 'notHelpful')" class="vote-btn">
                    <i class="fas fa-thumbs-down"></i> Not Helpful (${review.notHelpful || 0})
                </button>
            </div>
        </div>
    `;
}

// Open review modal
window.openReviewModal = function(resourceId) {
    // Check if user info exists
    const userName = localStorage.getItem('userName') || window.currentUserName;
    const userEmail = localStorage.getItem('userEmail') || window.currentUserEmail;

    if (!userName || !userEmail || userEmail.includes('@guest.com')) {
        showToast('Please set your name and email first to write a review', 'error');
        return;
    }

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'reviewModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3><i class="fas fa-star"></i> Write a Review</h3>
                <span class="close" onclick="closeReviewModal()">&times;</span>
            </div>
            <div class="modal-body">
                <form id="reviewForm" onsubmit="submitReview(event, '${resourceId}')">
                    <div class="form-group">
                        <label>Your Rating *</label>
                        <div class="star-rating-input" id="starRatingInput">
                            ${[1,2,3,4,5].map(n => `
                                <span class="star" data-rating="${n}" onclick="selectRating(${n})">☆</span>
                            `).join('')}
                        </div>
                        <input type="hidden" id="reviewRating" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Review Title (Optional)</label>
                        <input type="text" id="reviewTitle" placeholder="Summarize your experience">
                    </div>
                    
                    <div class="form-group">
                        <label>Your Review *</label>
                        <textarea id="reviewComment" rows="5" 
                                  placeholder="Share your experience with this resource..." 
                                  required></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Add Photos (Optional)</label>
                        <input type="file" id="reviewPhotos" multiple accept="image/*" 
                               onchange="previewReviewPhotos(event)">
                        <div id="reviewPhotosPreview" class="photos-preview"></div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" onclick="closeReviewModal()" class="btn btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i> Submit Review
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

window.closeReviewModal = function() {
    const modal = document.getElementById('reviewModal');
    if (modal) modal.remove();
};

// Select rating stars
window.selectRating = function(rating) {
    document.getElementById('reviewRating').value = rating;
    const stars = document.querySelectorAll('#starRatingInput .star');
    stars.forEach((star, index) => {
        star.textContent = index < rating ? '⭐' : '☆';
        star.classList.toggle('selected', index < rating);
    });
};

// Preview review photos
window.previewReviewPhotos = function(event) {
    const preview = document.getElementById('reviewPhotosPreview');
    preview.innerHTML = '';
    
    Array.from(event.target.files).forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const div = document.createElement('div');
            div.className = 'photo-preview';
            div.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button onclick="removeReviewPhoto(${index})" type="button">×</button>
            `;
            preview.appendChild(div);
        };
        reader.readAsDataURL(file);
    });
};

// Submit review
window.submitReview = async function(event, resourceId) {
    event.preventDefault();
    
    const rating = parseInt(document.getElementById('reviewRating').value);
    if (!rating) {
        showToast('Please select a rating', 'error');
        return;
    }

    const title = document.getElementById('reviewTitle').value;
    const comment = document.getElementById('reviewComment').value;
    const userName = localStorage.getItem('userName') || window.currentUserName;
    const userEmail = localStorage.getItem('userEmail') || window.currentUserEmail;

    try {
        showLoading('Submitting review...');

        // TODO: Upload photos if any (similar to resource images)
        const photos = []; // For now, empty array

        const response = await fetch(`${API_URL}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                resourceId,
                reviewer: { name: userName, email: userEmail },
                rating,
                title,
                comment,
                photos
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to submit review');
        }

        hideLoading();
        showToast('✅ Review submitted successfully!', 'success');
        closeReviewModal();
        
        // Reload reviews
        loadReviews(resourceId);

    } catch (error) {
        hideLoading();
        showToast(error.message, 'error');
    }
};

// Vote on review
window.voteReview = async function(reviewId, vote) {
    try {
        await fetch(`${API_URL}/reviews/${reviewId}/vote`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vote })
        });
        
        showToast('Thanks for your feedback!', 'success');
        
        // Reload current resource's reviews
        const resourceId = currentViewingResourceId; // Set this when viewing resource
        if (resourceId) loadReviews(resourceId);

    } catch (error) {
        console.error('Vote error:', error);
    }
};

console.log('✅ Reviews System Ready!');
