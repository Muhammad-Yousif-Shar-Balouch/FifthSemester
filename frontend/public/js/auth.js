// Authentication & Authorization System
// Secure the platform - No actions without login!

// Check if user is logged in
function isLoggedIn() {
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    return !!(userEmail && userName);
}

// Check if user is admin
function isAdmin() {
    const adminEmails = [
        'admin@community.com',  // Default admin
        'yousif@gmail.com',     // Project Owner - Yousif
        'amar@gmail.com'        // Project Owner - Amar
    ];
    
    const userEmail = localStorage.getItem('userEmail');
    const isAdminFlag = localStorage.getItem('isAdmin') === 'true';
    
    return isAdminFlag && adminEmails.includes(userEmail);
}

// Get current user info
function getCurrentUser() {
    if (!isLoggedIn()) return null;
    
    return {
        email: localStorage.getItem('userEmail'),
        name: localStorage.getItem('userName'),
        role: localStorage.getItem('userRole') || 'user',
        phone: localStorage.getItem('userPhone') || '',
        address: localStorage.getItem('userAddress') || '',
        isAdmin: isAdmin()
    };
}

// Require login - Redirect to login page if not logged in
function requireLogin(actionName = 'this action') {
    if (!isLoggedIn()) {
        showToast(`⚠️ Please login to ${actionName}`, 'warning');
        
        // Show login prompt modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.display = 'flex';
        modal.style.zIndex = '10000';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content" style="max-width: 500px; text-align: center; padding: 40px;">
                <i class="fas fa-lock" style="font-size: 60px; color: #667eea; margin-bottom: 20px;"></i>
                <h2 style="margin-bottom: 15px; color: #2d3748;">Login Required</h2>
                <p style="color: #718096; margin-bottom: 30px; font-size: 16px;">
                    You need to login to ${actionName}.<br>
                    Create an account or sign in to continue.
                </p>
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    <a href="login.html" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; border-radius: 10px; text-decoration: none; font-weight: 600; display: inline-flex; align-items: center; gap: 8px;">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </a>
                    <a href="signup.html" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 12px 30px; border-radius: 10px; text-decoration: none; font-weight: 600; display: inline-flex; align-items: center; gap: 8px;">
                        <i class="fas fa-user-plus"></i> Sign Up
                    </a>
                    <button onclick="this.closest('.modal').remove()" style="background: #e2e8f0; color: #2d3748; padding: 12px 30px; border-radius: 10px; border: none; cursor: pointer; font-weight: 600;">
                        Cancel
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        return false;
    }
    return true;
}

// Require admin access
function requireAdmin(actionName = 'access this section') {
    if (!isLoggedIn()) {
        requireLogin(actionName);
        return false;
    }
    
    if (!isAdmin()) {
        showToast('⛔ Admin access required!', 'error');
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.display = 'flex';
        modal.style.zIndex = '10000';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content" style="max-width: 500px; text-align: center; padding: 40px;">
                <i class="fas fa-shield-alt" style="font-size: 60px; color: #f5576c; margin-bottom: 20px;"></i>
                <h2 style="margin-bottom: 15px; color: #2d3748;">Admin Access Required</h2>
                <p style="color: #718096; margin-bottom: 30px; font-size: 16px;">
                    You don't have permission to ${actionName}.<br>
                    This section is only for administrators.
                </p>
                <button onclick="this.closest('.modal').remove(); showSection('home')" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; border-radius: 10px; border: none; cursor: pointer; font-weight: 600;">
                    <i class="fas fa-home"></i> Go to Home
                </button>
            </div>
        `;
        document.body.appendChild(modal);
        
        return false;
    }
    
    return true;
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear all user data
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userPhone');
        localStorage.removeItem('userAddress');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminEmail');
        localStorage.removeItem('adminName');
        
        showToast('👋 Logged out successfully', 'success');
        
        // Redirect to home
        window.location.href = 'index.html';
    }
}

// Update UI based on login status
function updateAuthUI() {
    const user = getCurrentUser();
    const loginBtn = document.querySelector('.btn-login');
    
    if (loginBtn) {
        if (user) {
            // User is logged in - Show user menu
            loginBtn.outerHTML = `
                <div class="user-menu" style="position: relative; margin-left: 15px;">
                    <button onclick="toggleUserMenu()" style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); color: white; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-user-circle"></i> ${user.name}
                        <i class="fas fa-chevron-down" style="font-size: 12px;"></i>
                    </button>
                    <div id="userDropdown" class="user-dropdown" style="display: none; position: absolute; top: 100%; right: 0; margin-top: 10px; background: white; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); min-width: 200px; z-index: 1000;">
                        <div style="padding: 15px; border-bottom: 1px solid #e2e8f0;">
                            <div style="font-weight: 600; color: #2d3748;">${user.name}</div>
                            <div style="font-size: 12px; color: #718096;">${user.email}</div>
                            ${user.isAdmin ? '<span style="display: inline-block; background: #f093fb; color: white; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-top: 5px;">ADMIN</span>' : ''}
                        </div>
                        <a href="#dashboard" onclick="showSection('dashboard'); toggleUserMenu(); event.preventDefault();" style="display: flex; align-items: center; gap: 10px; padding: 12px 15px; color: #2d3748; text-decoration: none; transition: all 0.3s;">
                            <i class="fas fa-tachometer-alt" style="width: 20px;"></i> Dashboard
                        </a>
                        ${user.isAdmin ? `
                        <a href="#admin" onclick="showSection('admin'); toggleUserMenu(); event.preventDefault();" style="display: flex; align-items: center; gap: 10px; padding: 12px 15px; color: #2d3748; text-decoration: none; transition: all 0.3s;">
                            <i class="fas fa-shield-alt" style="width: 20px;"></i> Admin Panel
                        </a>
                        ` : ''}
                        <a href="#" onclick="logout(); event.preventDefault();" style="display: flex; align-items: center; gap: 10px; padding: 12px 15px; color: #f5576c; text-decoration: none; border-top: 1px solid #e2e8f0; transition: all 0.3s;">
                            <i class="fas fa-sign-out-alt" style="width: 20px;"></i> Logout
                        </a>
                    </div>
                </div>
            `;
        }
    }
}

// Toggle user dropdown menu
window.toggleUserMenu = function() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
};

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.getElementById('userDropdown');
    
    if (dropdown && userMenu && !userMenu.contains(e.target)) {
        dropdown.style.display = 'none';
    }
});

// Initialize auth UI on page load
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
});

// Make functions globally available
window.isLoggedIn = isLoggedIn;
window.isAdmin = isAdmin;
window.getCurrentUser = getCurrentUser;
window.requireLogin = requireLogin;
window.requireAdmin = requireAdmin;
window.logout = logout;
window.updateAuthUI = updateAuthUI;
