// 👑 Admin Access Setup - Make Yourself Admin!

console.log('👑 Admin Setup Script Loading...');

// Function to make current user admin
window.makeAdmin = function(email = null, name = null) {
    const userEmail = email || localStorage.getItem('userEmail');
    const userName = name || localStorage.getItem('userName');
    
    if (!userEmail || !userName) {
        console.error('❌ Please provide email and name, or login first!');
        showToast('Please login first or provide email/name', 'error');
        return false;
    }
    
    // Set admin flags
    localStorage.setItem('userEmail', userEmail);
    localStorage.setItem('userName', userName);
    localStorage.setItem('userRole', 'admin');
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('adminEmail', userEmail);
    localStorage.setItem('adminName', userName);
    
    console.log('✅ Admin access granted to:', userName, '(' + userEmail + ')');
    showToast('👑 Admin access granted to ' + userName + '!', 'success');
    
    // Update UI
    if (typeof updateAuthUI === 'function') {
        updateAuthUI();
    }
    
    // Reload page to apply changes
    setTimeout(() => {
        location.reload();
    }, 1500);
    
    return true;
};

// Quick setup for project owners
window.setupProjectOwners = function() {
    console.log('👑 Setting up project owners as admins...');
    
    const owners = [
        { email: 'yousif@gmail.com', name: 'Muhammad Yousif Shah' },
        { email: 'amar@gmail.com', name: 'Amar' },
        { email: 'admin@community.com', name: 'Admin' }
    ];
    
    console.log('📋 Authorized admin emails:', owners.map(o => o.email));
    
    const currentEmail = localStorage.getItem('userEmail');
    const currentName = localStorage.getItem('userName');
    
    if (currentEmail && currentName) {
        const isOwner = owners.some(o => o.email === currentEmail);
        
        if (isOwner) {
            makeAdmin(currentEmail, currentName);
            return true;
        } else {
            console.warn('⚠️ Current user is not a project owner');
            console.log('Current email:', currentEmail);
            console.log('To make current user admin, run: makeAdmin()');
            return false;
        }
    } else {
        console.log('ℹ️ No user logged in. Login first, then run setupProjectOwners()');
        return false;
    }
};

// Auto-grant admin to Yousif if logged in
window.makeYousifAdmin = function() {
    console.log('👑 Setting up Yousif as admin...');
    
    localStorage.setItem('userEmail', 'yousif@gmail.com');
    localStorage.setItem('userName', 'Muhammad Yousif Shah');
    localStorage.setItem('userRole', 'admin');
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('adminEmail', 'yousif@gmail.com');
    localStorage.setItem('adminName', 'Muhammad Yousif Shah');
    
    showToast('👑 Welcome Admin Yousif!', 'success');
    
    console.log('✅ Yousif is now admin!');
    console.log('Email: yousif@gmail.com');
    console.log('Name: Muhammad Yousif Shah');
    
    setTimeout(() => location.reload(), 1500);
};

// Auto-grant admin to Amar if logged in
window.makeAmarAdmin = function() {
    console.log('👑 Setting up Amar as admin...');
    
    localStorage.setItem('userEmail', 'amar@gmail.com');
    localStorage.setItem('userName', 'Amar');
    localStorage.setItem('userRole', 'admin');
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('adminEmail', 'amar@gmail.com');
    localStorage.setItem('adminName', 'Amar');
    
    showToast('👑 Welcome Admin Amar!', 'success');
    
    console.log('✅ Amar is now admin!');
    console.log('Email: amar@gmail.com');
    console.log('Name: Amar');
    
    setTimeout(() => location.reload(), 1500);
};

// Check current user admin status
window.checkAdminStatus = function() {
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    const isAdminFlag = localStorage.getItem('isAdmin');
    const userRole = localStorage.getItem('userRole');
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 Current User Status:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Name:', userName || 'Not logged in');
    console.log('Email:', userEmail || 'Not logged in');
    console.log('Role:', userRole || 'user');
    console.log('Admin Flag:', isAdminFlag === 'true' ? '✅ YES' : '❌ NO');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (typeof isAdmin === 'function') {
        const adminCheck = isAdmin();
        console.log('Admin Function Check:', adminCheck ? '✅ IS ADMIN' : '❌ NOT ADMIN');
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (isAdminFlag !== 'true') {
        console.log('💡 To become admin, run one of:');
        console.log('   - makeAdmin()');
        console.log('   - makeYousifAdmin()');
        console.log('   - makeAmarAdmin()');
        console.log('   - setupProjectOwners()');
    }
    
    return {
        name: userName,
        email: userEmail,
        role: userRole,
        isAdmin: isAdminFlag === 'true'
    };
};

// Show admin help
window.adminHelp = function() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👑 ADMIN SETUP COMMANDS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('1️⃣ Check Current Status:');
    console.log('   checkAdminStatus()');
    console.log('');
    console.log('2️⃣ Make Current User Admin:');
    console.log('   makeAdmin()');
    console.log('');
    console.log('3️⃣ Setup Yousif as Admin:');
    console.log('   makeYousifAdmin()');
    console.log('');
    console.log('4️⃣ Setup Amar as Admin:');
    console.log('   makeAmarAdmin()');
    console.log('');
    console.log('5️⃣ Auto-Setup Project Owners:');
    console.log('   setupProjectOwners()');
    console.log('');
    console.log('6️⃣ Make Any User Admin:');
    console.log('   makeAdmin("email@example.com", "Name")');
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Authorized Admin Emails:');
    console.log('   - yousif@gmail.com (Yousif)');
    console.log('   - amar@gmail.com (Amar)');
    console.log('   - admin@community.com (Default)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
};

// Auto-check on load
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Admin Setup Script Loaded!');
    console.log('💡 Type adminHelp() for commands');
    
    // Auto-check current status
    const currentEmail = localStorage.getItem('userEmail');
    if (currentEmail) {
        console.log('👤 Current user:', currentEmail);
        
        const projectOwners = ['yousif@gmail.com', 'amar@gmail.com', 'admin@community.com'];
        if (projectOwners.includes(currentEmail)) {
            const isAdminNow = localStorage.getItem('isAdmin') === 'true';
            if (!isAdminNow) {
                console.log('💡 You are a project owner but not admin yet!');
                console.log('💡 Run: setupProjectOwners() to become admin');
            } else {
                console.log('✅ You are already admin!');
            }
        }
    }
});

console.log('✅ Admin setup script loaded!');
console.log('💡 Type adminHelp() for available commands');
