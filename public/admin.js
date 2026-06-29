// Admin Dashboard Logic
document.addEventListener('DOMContentLoaded', () => {
  initAdminDashboard();
});

// Admin state
let adminKey = '';
let activeTab = 'manage-projects';

function initAdminDashboard() {
  const triggerBtn = document.getElementById('admin-trigger-btn');
  const modal = document.getElementById('admin-modal');
  const closeBtn = document.querySelector('.modal-close');
  
  const authPanel = document.getElementById('admin-auth-panel');
  const dashboardPanel = document.getElementById('admin-dashboard-panel');
  
  const loginBtn = document.getElementById('admin-login-btn');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const passcodeField = document.getElementById('admin-passcode');

  const tabButtons = document.querySelectorAll('.dash-tab');
  const tabContents = document.querySelectorAll('.dash-tab-content');

  // Project Form & Controls
  const addProjectBtn = document.getElementById('add-project-btn');
  const cancelProjectBtn = document.getElementById('cancel-project-btn');
  const projectForm = document.getElementById('project-form');
  const saveProjectBtn = document.getElementById('save-project-btn');

  // Trigger click (open modal)
  triggerBtn.addEventListener('click', () => {
    modal.classList.add('active');
    // If already logged in, skip auth
    if (adminKey) {
      showDashboard();
    } else {
      showAuth();
    }
  });

  // Close modal
  closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    projectForm.classList.add('hidden');
    projectForm.reset();
    document.getElementById('project-id').value = '';
    document.getElementById('project-form-title').textContent = 'Create Portfolio Project';
  });

  // Login event
  loginBtn.addEventListener('click', attemptLogin);
  passcodeField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') attemptLogin();
  });

  // Logout event
  logoutBtn.addEventListener('click', () => {
    adminKey = '';
    showAuth();
    window.showToast('Dashboard locked.', 'info');
  });

  // Tabs navigation
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      
      const target = e.target.getAttribute('data-target');
      activeTab = target;
      
      tabContents.forEach(content => {
        content.classList.add('hidden');
        if (content.getAttribute('id') === target) {
          content.classList.remove('hidden');
        }
      });

      if (target === 'manage-messages') {
        fetchAdminMessages();
      } else {
        fetchAdminProjects();
      }
    });
  });

  // Project Form: Show/Hide
  addProjectBtn.addEventListener('click', () => {
    projectForm.reset();
    document.getElementById('project-id').value = '';
    document.getElementById('project-form-title').textContent = 'Create Portfolio Project';
    projectForm.classList.remove('hidden');
    addProjectBtn.classList.add('hidden');
  });

  cancelProjectBtn.addEventListener('click', () => {
    projectForm.classList.add('hidden');
    addProjectBtn.classList.remove('hidden');
    projectForm.reset();
  });

  // Submit project form (Add or Edit)
  projectForm.addEventListener('submit', handleProjectSubmit);

  async function attemptLogin() {
    const code = passcodeField.value.trim();
    if (!code) {
      window.showToast('Please enter a passcode', 'error');
      return;
    }

    try {
      // Test the passcode against the admin messages endpoint
      const res = await fetch('/api/messages', {
        headers: { 'x-admin-key': code }
      });

      if (res.ok) {
        adminKey = code;
        passcodeField.value = '';
        showDashboard();
        window.showToast('Access granted! Dashboard unlocked.', 'success');
        fetchAdminProjects();
        fetchAdminMessages(); // Fetch to update message count badge
      } else {
        throw new Error('Access Denied: Invalid secret passcode');
      }
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  }

  function showAuth() {
    authPanel.classList.remove('hidden');
    dashboardPanel.classList.add('hidden');
  }

  function showDashboard() {
    authPanel.classList.add('hidden');
    dashboardPanel.classList.remove('hidden');
  }
}

// Fetch projects specifically for the admin panel table view
async function fetchAdminProjects() {
  const tbody = document.getElementById('admin-projects-list');
  try {
    const res = await fetch('/api/projects');
    const projects = await res.json();
    
    tbody.innerHTML = projects.map(proj => {
      return `
        <tr>
          <td><strong>${proj.title}</strong></td>
          <td><span class="project-category-badge" style="position:static; padding:3px 8px;">${proj.category}</span></td>
          <td>${proj.tags}</td>
          <td>
            <div class="action-btns">
              <button class="btn-icon edit" onclick="editProject(${proj.id})" title="Edit Project"><i class="fa-solid fa-pen-to-square"></i></button>
              <button class="btn-icon delete" onclick="deleteProject(${proj.id})" title="Delete Project"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="4">Failed to load admin projects.</td></tr>`;
  }
}

// Fetch messages for the admin panel message board view
async function fetchAdminMessages() {
  const list = document.getElementById('admin-messages-list');
  const badge = document.getElementById('message-badge');
  try {
    const res = await fetch('/api/messages', {
      headers: { 'x-admin-key': adminKey }
    });
    
    if (!res.ok) throw new Error('Unauthorized or network error');
    
    const messages = await res.json();
    badge.textContent = messages.length;

    if (messages.length === 0) {
      list.innerHTML = `<div class="empty-msg" style="padding: 20px 0; text-align: center; color: var(--color-text-secondary);">No messages received yet.</div>`;
      return;
    }

    list.innerHTML = messages.map(msg => {
      const dateStr = new Date(msg.created_at).toLocaleString();
      return `
        <div class="message-item">
          <div class="message-item-header">
            <h5>${msg.name} (${msg.email})</h5>
            <span class="msg-meta">${dateStr}</span>
          </div>
          <div class="msg-subject">Subject: ${msg.subject}</div>
          <div class="msg-body">${msg.message}</div>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error(err);
    list.innerHTML = `<div class="error-msg">Failed to retrieve client messages: ${err.message}</div>`;
  }
}

// Handles project creation or edit
async function handleProjectSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('project-id').value;
  const projectData = {
    title: document.getElementById('proj-title').value.trim(),
    category: document.getElementById('proj-category').value,
    description: document.getElementById('proj-description').value.trim(),
    tags: document.getElementById('proj-tags').value.trim(),
    image_url: document.getElementById('proj-image').value.trim(),
    live_url: document.getElementById('proj-live').value.trim() || '#',
    github_url: document.getElementById('proj-github').value.trim() || '#'
  };

  const isEdit = !!id;
  const url = isEdit ? `/api/projects/${id}` : '/api/projects';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': adminKey
      },
      body: JSON.stringify(projectData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');

    window.showToast(isEdit ? 'Project updated successfully!' : 'Project created successfully!', 'success');
    
    // Reset and hide form
    document.getElementById('project-form').classList.add('hidden');
    document.getElementById('add-project-btn').classList.remove('hidden');
    document.getElementById('project-form').reset();
    document.getElementById('project-id').value = '';

    // Refresh UI lists
    fetchAdminProjects();
    if (window.fetchProjects) window.fetchProjects(); // Reload public projects grid
  } catch (err) {
    window.showToast(`Operation failed: ${err.message}`, 'error');
  }
}

// Global functions attached to window for inline onclick attributes
window.editProject = async (id) => {
  const form = document.getElementById('project-form');
  const addBtn = document.getElementById('add-project-btn');
  
  try {
    // We can extract project details from local allProjects state to avoid another API trip
    // Fetch all projects again if we don't have app.js loaded in window
    const res = await fetch('/api/projects');
    const projects = await res.json();
    const proj = projects.find(p => p.id === id);
    
    if (!proj) throw new Error('Project not found');

    document.getElementById('project-id').value = proj.id;
    document.getElementById('proj-title').value = proj.title;
    document.getElementById('proj-category').value = proj.category;
    document.getElementById('proj-description').value = proj.description;
    document.getElementById('proj-tags').value = proj.tags;
    document.getElementById('proj-image').value = proj.image_url;
    document.getElementById('proj-live').value = proj.live_url;
    document.getElementById('proj-github').value = proj.github_url;

    document.getElementById('project-form-title').textContent = 'Modify Project';
    form.classList.remove('hidden');
    addBtn.classList.add('hidden');
    
    // Scroll modal to top of form
    form.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    window.showToast(`Failed to edit: ${err.message}`, 'error');
  }
};

window.deleteProject = async (id) => {
  if (!confirm('Are you absolutely sure you want to delete this project from the database?')) {
    return;
  }

  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey }
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Delete failed');

    window.showToast('Project deleted successfully.', 'success');
    fetchAdminProjects();
    if (window.fetchProjects) window.fetchProjects();
  } catch (err) {
    window.showToast(`Delete failed: ${err.message}`, 'error');
  }
};
