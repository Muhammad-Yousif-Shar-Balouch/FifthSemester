// IMMEDIATE ADMIN FIX - Force Load Admin Data
console.log('🔧 Loading admin emergency fix...');

// Force clear old admin sessions
if (localStorage.getItem('adminEmail') === 'admin@community.com') {
    console.log('Clearing old admin session...');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('adminName');
}

// Override admin init to force data load
const originalInitAdmin = window.initializeAdminPanel;
window.initializeAdminPanel = function() {
    console.log('🚀 FORCE INIT ADMIN PANEL');
    
    if (originalInitAdmin) {
        originalInitAdmin();
    }
    
    // Force load even if already called
    setTimeout(() => {
        if (window.isAdmin && window.isAdmin()) {
            console.log('✅ Admin detected, forcing data load...');
            if (typeof loadAdminData === 'function') {
                loadAdminData();
            }
        }
    }, 300);
};

// Force admin display after login
const originalHandleAdminLogin = window.handleAdminLogin;
window.handleAdminLogin = function(event) {
    event.preventDefault();
    
    const email = document.getElementById('adminEmailInput').value;
    const password = document.getElementById('adminPasswordInput').value;
    
    // Check against ADMIN_CREDENTIALS (updated to yousif@gmail.com)
    const validEmails = ['yousif@gmail.com', 'admin@community.com']; // Support both
    const validPassword = (email === 'yousif@gmail.com' && password === 'yousif123') || 
                          (email === 'admin@community.com' && password === 'admin123');
    
    if (validEmails.includes(email) && validPassword) {
        // Set admin session
        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminEmail', email);
        localStorage.setItem('adminName', email === 'yousif@gmail.com' ? 'Yousif' : 'Administrator');
        
        // Close modal
        document.querySelector('.modal')?.remove();
        
        showToast('✅ Welcome Yousif! Admin login successful!', 'success');
        
        // FORCE admin panel display
        console.log('🔥 FORCING ADMIN PANEL LOAD...');
        setTimeout(() => {
            if (typeof loadAdminData === 'function') {
                loadAdminData();
            } else {
                console.error('loadAdminData not found!');
            }
            
            // Double check - manually populate if needed
            setTimeout(() => {
                const statsContainer = document.getElementById('adminStats');
                if (statsContainer && !statsContainer.innerHTML) {
                    console.warn('Stats empty, forcing display...');
                    if (typeof displayAdminStats === 'function') {
                        displayAdminStats();
                    }
                }
            }, 500);
        }, 200);
    } else {
        showToast('❌ Invalid credentials! Use: yousif@gmail.com / yousif123', 'error');
    }
    
    return false;
};

// Auto-display admin panel when section becomes active
const originalShowSection = window.showSection;
if (originalShowSection) {
    window.showSection = function(sectionId) {
        originalShowSection(sectionId);
        
        if (sectionId === 'admin') {
            console.log('🎯 Admin section activated');
            setTimeout(() => {
                if (window.isAdmin && window.isAdmin()) {
                    console.log('✅ Loading admin data for admin user...');
                    if (typeof loadAdminData === 'function') {
                        loadAdminData();
                    }
                    if (typeof initializeAdminPanel === 'function') {
                        initializeAdminPanel();
                    }
                }
            }, 100);
        }
    };
}

// Force refresh button for admin
function addAdminRefreshButton() {
    const adminSection = document.getElementById('admin');
    if (adminSection && window.isAdmin && window.isAdmin()) {
        const header = adminSection.querySelector('.section-header-with-back');
        if (header && !document.getElementById('adminForceRefresh')) {
            const refreshBtn = document.createElement('button');
            refreshBtn.id = 'adminForceRefresh';
            refreshBtn.className = 'btn btn-primary';
            refreshBtn.style.marginLeft = '10px';
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Data';
            refreshBtn.onclick = () => {
                console.log('🔄 Manual admin refresh triggered');
                if (typeof loadAdminData === 'function') {
                    loadAdminData();
                    showToast('🔄 Admin data refreshed!', 'success');
                }
            };
            header.insertBefore(refreshBtn, header.querySelector('.btn-danger'));
        }
    }
}

// Watch for admin section visibility
setInterval(() => {
    const adminSection = document.getElementById('admin');
    if (adminSection && adminSection.classList.contains('active')) {
        addAdminRefreshButton();
    }
}, 1000);

console.log('✅ Admin emergency fix loaded!');
