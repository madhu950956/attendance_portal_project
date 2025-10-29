// Application state
let currentUser = null;
let currentPage = 'dashboard';
let sidebarOpen = false;
let attendanceData = [];
let leaveData = [];
let leaveRequests = [];

// Sample data from the provided JSON
const sampleData = {
  sampleUser: {
    name: "John Doe",
    id: "EMP001",
    email: "john.doe@company.com",
    department: "Engineering",
    position: "Software Developer"
  },
  attendanceData: [
    {"date": "2025-10-09", "checkIn": "09:00 AM", "checkOut": "06:00 PM", "status": "Present", "hours": "9.0"},
    {"date": "2025-10-08", "checkIn": "09:15 AM", "checkOut": "06:30 PM", "status": "Present", "hours": "9.25"},
    {"date": "2025-10-07", "checkIn": "09:00 AM", "checkOut": "06:00 PM", "status": "Present", "hours": "9.0"},
    {"date": "2025-10-06", "checkIn": "", "checkOut": "", "status": "Weekend", "hours": "0"},
    {"date": "2025-10-05", "checkIn": "", "checkOut": "", "status": "Weekend", "hours": "0"}
  ],
  leaveData: [
    {"type": "Annual Leave", "balance": 15, "used": 5, "total": 20},
    {"type": "Sick Leave", "balance": 8, "used": 2, "total": 10},
    {"type": "Personal Leave", "balance": 3, "used": 2, "total": 5}
  ],
  leaveRequests: [
    {"date": "2025-10-15", "type": "Annual Leave", "reason": "Family vacation", "status": "Pending", "days": 3},
    {"date": "2025-09-28", "type": "Sick Leave", "reason": "Medical appointment", "status": "Approved", "days": 1}
  ]
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  // Load sample data
  attendanceData = [...sampleData.attendanceData];
  leaveData = [...sampleData.leaveData];
  leaveRequests = [...sampleData.leaveRequests];
  
  // Set up event listeners
  setupEventListeners();
  
  // Start real-time clock
  startClock();
  
  // Show login page initially
  showPage('login');
}

function setupEventListeners() {
  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Navigation items
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', handleNavigation);
  });

  // Sidebar toggle
  const sidebarToggle = document.getElementById('sidebar-toggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', toggleSidebar);
  }

  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // Attendance buttons
  const checkinBtn = document.getElementById('checkin-btn');
  const checkoutBtn = document.getElementById('checkout-btn');
  const quickCheckin = document.getElementById('quick-checkin');
  const quickCheckout = document.getElementById('quick-checkout');

  if (checkinBtn) checkinBtn.addEventListener('click', handleCheckIn);
  if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckOut);
  if (quickCheckin) quickCheckin.addEventListener('click', handleCheckIn);
  if (quickCheckout) quickCheckout.addEventListener('click', handleCheckOut);

  // Leave management
  const applyLeaveBtn = document.getElementById('apply-leave-btn');
  const closeModal = document.getElementById('close-modal');
  const cancelLeave = document.getElementById('cancel-leave');
  const leaveForm = document.getElementById('leave-form');

  if (applyLeaveBtn) applyLeaveBtn.addEventListener('click', openLeaveModal);
  if (closeModal) closeModal.addEventListener('click', closeLeaveModal);
  if (cancelLeave) cancelLeave.addEventListener('click', closeLeaveModal);
  if (leaveForm) leaveForm.addEventListener('submit', handleLeaveApplication);

  // Close modal when clicking outside
  const modal = document.getElementById('leave-modal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeLeaveModal();
      }
    });
  }

  // Settings form
  const settingsForm = document.querySelector('.settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', handleSettingsUpdate);
  }
}

function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('login-error');
  
  // Simple validation - in real app, this would be server-side
  if (email === 'john.doe@company.com' && password === 'password123') {
    currentUser = sampleData.sampleUser;
    showMainApp();
    errorDiv.classList.add('hidden');
  } else {
    errorDiv.textContent = 'Invalid email or password';
    errorDiv.classList.remove('hidden');
  }
}

function showMainApp() {
  const loginPage = document.getElementById('login-page');
  const mainApp = document.getElementById('main-app');
  
  loginPage.classList.add('hidden');
  mainApp.classList.remove('hidden');
  
  // Initialize dashboard
  showPage('dashboard');
  loadDashboardData();
  generateCalendar();
  loadAttendanceRecords();
  initializeReports();
}

function handleLogout() {
  currentUser = null;
  const loginPage = document.getElementById('login-page');
  const mainApp = document.getElementById('main-app');
  
  mainApp.classList.add('hidden');
  loginPage.classList.remove('hidden');
  
  // Reset forms
  document.getElementById('login-form').reset();
  document.getElementById('login-error').classList.add('hidden');
}

function handleNavigation(e) {
  const page = e.currentTarget.dataset.page;
  showPage(page);
  
  // Update active nav item
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  e.currentTarget.classList.add('active');
  
  // Update page title
  const pageTitle = document.getElementById('page-title');
  const titles = {
    'dashboard': 'Dashboard',
    'mark-attendance': 'Mark Attendance',
    'view-records': 'View Records',
    'leave-management': 'Leave Management',
    'reports': 'Reports',
    'settings': 'Settings'
  };
  pageTitle.textContent = titles[page] || 'Dashboard';
  
  // Close sidebar on mobile after navigation
  if (window.innerWidth <= 768) {
    closeSidebar();
  }
}

function showPage(page) {
  // Hide all content sections
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Show login page or main app page
  if (page === 'login') {
    document.getElementById('login-page').classList.remove('hidden');
    document.getElementById('main-app').classList.add('hidden');
  } else {
    const targetSection = document.getElementById(page);
    if (targetSection) {
      targetSection.classList.add('active');
    }
  }
  
  currentPage = page;
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebarOpen = !sidebarOpen;
  
  if (sidebarOpen) {
    sidebar.classList.add('open');
  } else {
    sidebar.classList.remove('open');
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.remove('open');
  sidebarOpen = false;
}

function startClock() {
  function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    const currentTimeElement = document.getElementById('current-time');
    if (currentTimeElement) {
      currentTimeElement.textContent = timeString;
    }
  }
  
  updateTime();
  setInterval(updateTime, 1000);
}

function loadDashboardData() {
  // Update today's check-in time
  const todayData = attendanceData.find(record => record.date === '2025-10-09');
  if (todayData) {
    const checkinElement = document.getElementById('today-checkin');
    if (checkinElement) {
      checkinElement.textContent = todayData.checkIn || 'Not checked in';
    }
  }
  
  // Update leave balances in dashboard
  const leaveItems = document.querySelectorAll('.leave-item');
  leaveItems.forEach((item, index) => {
    if (leaveData[index]) {
      const balanceSpan = item.querySelector('.leave-balance');
      if (balanceSpan) {
        balanceSpan.textContent = `${leaveData[index].balance} days left`;
      }
    }
  });
}

function handleCheckIn() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Update today's attendance
  const todayIndex = attendanceData.findIndex(record => record.date === '2025-10-09');
  if (todayIndex !== -1) {
    attendanceData[todayIndex].checkIn = timeString;
    attendanceData[todayIndex].status = 'Present';
  }
  
  // Show success message
  showAttendanceMessage('Successfully checked in at ' + timeString, 'success');
  
  // Update dashboard if on dashboard page
  if (currentPage === 'dashboard') {
    loadDashboardData();
  }
  
  // Update today's activity
  updateTodayActivity();
}

function handleCheckOut() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Update today's attendance
  const todayIndex = attendanceData.findIndex(record => record.date === '2025-10-09');
  if (todayIndex !== -1) {
    attendanceData[todayIndex].checkOut = timeString;
    // Calculate hours (simplified)
    attendanceData[todayIndex].hours = '8.5';
  }
  
  // Show success message
  showAttendanceMessage('Successfully checked out at ' + timeString, 'success');
  
  // Update today's activity
  updateTodayActivity();
}

function showAttendanceMessage(message, type) {
  const messageElement = document.getElementById('attendance-message');
  if (messageElement) {
    messageElement.textContent = message;
    messageElement.classList.remove('hidden', 'error');
    
    if (type === 'error') {
      messageElement.classList.add('error');
    }
    
    // Hide message after 3 seconds
    setTimeout(() => {
      messageElement.classList.add('hidden');
    }, 3000);
  }
}

function updateTodayActivity() {
  const activityList = document.getElementById('today-activity');
  const todayData = attendanceData.find(record => record.date === '2025-10-09');
  
  if (activityList && todayData) {
    let html = '';
    
    if (todayData.checkIn) {
      html += `
        <div class="activity-item">
          <span class="activity-time">${todayData.checkIn}</span>
          <span class="activity-type">Check In</span>
          <span class="activity-status status--success">✓</span>
        </div>
      `;
    }
    
    if (todayData.checkOut) {
      html += `
        <div class="activity-item">
          <span class="activity-time">${todayData.checkOut}</span>
          <span class="activity-type">Check Out</span>
          <span class="activity-status status--success">✓</span>
        </div>
      `;
    }
    
    if (!todayData.checkIn && !todayData.checkOut) {
      html = '<div class="activity-item">No activity recorded today</div>';
    }
    
    activityList.innerHTML = html;
  }
}

function generateCalendar() {
  const calendarElement = document.getElementById('attendance-calendar');
  if (!calendarElement) return;
  
  // Generate calendar for October 2025
  const daysInMonth = 31;
  const firstDay = 3; // October 1, 2025 is a Wednesday (0 = Sunday)
  
  let html = '';
  
  // Day headers
  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayHeaders.forEach(day => {
    html += `<div class="calendar-day" style="font-weight: bold; background: var(--color-bg-1);">${day}</div>`;
  });
  
  // Empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    html += '<div class="calendar-day"></div>';
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `2025-10-${day.toString().padStart(2, '0')}`;
    const record = attendanceData.find(r => r.date === dateStr);
    
    let classes = 'calendar-day';
    if (day === 9) classes += ' today'; // Current day
    
    if (record) {
      if (record.status === 'Present') classes += ' present';
      else if (record.status === 'Weekend') classes += ' weekend';
      else classes += ' absent';
    } else {
      // Future dates or weekends
      const date = new Date(2025, 9, day); // Month is 0-indexed
      if (date.getDay() === 0 || date.getDay() === 6) {
        classes += ' weekend';
      }
    }
    
    html += `<div class="${classes}">${day}</div>`;
  }
  
  calendarElement.innerHTML = html;
}

function loadAttendanceRecords() {
  const tbody = document.getElementById('records-tbody');
  if (!tbody) return;
  
  let html = '';
  attendanceData.forEach(record => {
    const statusClass = record.status === 'Present' ? 'status--success' : 
                       record.status === 'Weekend' ? 'status--info' : 'status--error';
    
    html += `
      <tr>
        <td>${formatDate(record.date)}</td>
        <td>${record.checkIn || '-'}</td>
        <td>${record.checkOut || '-'}</td>
        <td>${record.hours || '-'}</td>
        <td><span class="status ${statusClass}">${record.status}</span></td>
      </tr>
    `;
  });
  
  tbody.innerHTML = html;
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function openLeaveModal() {
  const modal = document.getElementById('leave-modal');
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function closeLeaveModal() {
  const modal = document.getElementById('leave-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.getElementById('leave-form').reset();
  }
}

function handleLeaveApplication(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const leaveType = document.getElementById('leave-type').value;
  const startDate = document.getElementById('leave-start').value;
  const endDate = document.getElementById('leave-end').value;
  const reason = document.getElementById('leave-reason').value;
  
  // Calculate days (simplified)
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
  // Add to leave requests
  const newRequest = {
    date: startDate,
    type: leaveType === 'annual' ? 'Annual Leave' : 
          leaveType === 'sick' ? 'Sick Leave' : 'Personal Leave',
    reason: reason,
    status: 'Pending',
    days: days
  };
  
  leaveRequests.unshift(newRequest);
  
  // Update the leave requests table
  updateLeaveRequestsTable();
  
  // Close modal
  closeLeaveModal();
  
  // Show success message (you could implement this)
  alert('Leave request submitted successfully!');
}

function updateLeaveRequestsTable() {
  const tbody = document.getElementById('leave-requests-tbody');
  if (!tbody) return;
  
  let html = '';
  leaveRequests.forEach(request => {
    const statusClass = request.status === 'Approved' ? 'status--success' : 
                       request.status === 'Pending' ? 'status--warning' : 'status--error';
    
    html += `
      <tr>
        <td>${formatDate(request.date)}</td>
        <td>${request.type}</td>
        <td>${request.days}</td>
        <td>${request.reason}</td>
        <td><span class="status ${statusClass}">${request.status}</span></td>
      </tr>
    `;
  });
  
  tbody.innerHTML = html;
}

function initializeReports() {
  // Initialize Chart.js chart
  const ctx = document.getElementById('attendance-chart');
  if (ctx) {
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Present', 'Absent', 'Leave'],
        datasets: [{
          data: [20, 2, 0],
          backgroundColor: ['#1FB8CD', '#B4413C', '#FFC185'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              usePointStyle: true
            }
          }
        }
      }
    });
  }
}

function handleSettingsUpdate(e) {
  e.preventDefault();
  
  // In a real app, this would save to server
  alert('Settings updated successfully!');
}

// Handle window resize
window.addEventListener('resize', function() {
  if (window.innerWidth > 768) {
    closeSidebar();
  }
});

// Initialize today's activity on page load
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(() => {
    updateTodayActivity();
  }, 100);
});