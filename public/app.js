// Global App Controller
document.addEventListener('DOMContentLoaded', () => {
  // Navigation & UI Triggers
  initNavigation();
  
  // Data Loading
  fetchProjects();
  fetchSkills();
  
  // Form Submission
  initContactForm();
  
  // Typing Effect
  initTypingEffect();
});

// State
let allProjects = [];
let allSkills = [];

// Dynamic Typing Effect in Hero
function initTypingEffect() {
  const target = document.querySelector('.typed-text');
  if (!target) return;

  const words = ['Python Full Stack Developer', 'Django Developer', 'MongoDB Architect', 'GitHub Versioner'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      target.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      target.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 70 : 150;

    if (!isDeleting && charIndex === currentWord.length) {
      typeSpeed = 1500; // Pause at end of word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 500; // Pause before typing next word
    }

    setTimeout(type, typeSpeed);
  }

  // Start typing
  setTimeout(type, 1000);
}

// Navigation & Scrolling Mechanics
function initNavigation() {
  const navbar = document.querySelector('.navbar');
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  // Change navbar appearance on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.style.padding = '12px 5%';
      navbar.style.background = 'rgba(10, 12, 20, 0.8)';
      navbar.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
    } else {
      navbar.style.padding = '20px 5%';
      navbar.style.background = 'rgba(10, 12, 20, 0.5)';
      navbar.style.boxShadow = 'none';
    }

    // Scroll active link highlight
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').slice(1) === current) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Menu Toggle
  mobileNavToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const icon = mobileNavToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Close Mobile Menu on Link Click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      mobileNavToggle.querySelector('i').className = 'fa-solid fa-bars';
    });
  });
}

// Fetch and Populate Projects
async function fetchProjects() {
  const grid = document.getElementById('projects-grid');
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error('Failed to retrieve project listings');
    
    allProjects = await res.json();
    renderProjects(allProjects);
    
    // Setup Filter Listeners
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Toggle Active
        filterButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const filterValue = e.target.getAttribute('data-filter');
        if (filterValue === 'All') {
          renderProjects(allProjects);
        } else {
          const filtered = allProjects.filter(p => p.category.toLowerCase() === filterValue.toLowerCase());
          renderProjects(filtered);
        }
      });
    });

  } catch (err) {
    console.error(err);
    grid.innerHTML = `<div class="error-msg"><i class="fa-solid fa-triangle-exclamation"></i> Error loading projects: ${err.message}</div>`;
  }
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  
  if (projects.length === 0) {
    grid.innerHTML = `<div class="empty-msg">No projects found in this category.</div>`;
    return;
  }

  grid.innerHTML = projects.map(proj => {
    const tagsArray = proj.tags.split(',').map(t => t.trim());
    const tagsHTML = tagsArray.map(tag => `<span class="tag-pill">${tag}</span>`).join('');
    
    return `
      <div class="project-card" data-id="${proj.id}">
        <div class="project-thumbnail">
          <img src="${proj.image_url}" alt="${proj.title}" loading="lazy">
          <span class="project-category-badge">${proj.category}</span>
          <div class="project-links-overlay">
            <a href="${proj.live_url}" class="overlay-link" target="_blank" title="Live Site" rel="noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
            <a href="${proj.github_url}" class="overlay-link" target="_blank" title="GitHub Code" rel="noreferrer"><i class="fa-brands fa-github"></i></a>
          </div>
        </div>
        <div class="project-details">
          <h3 class="project-title">${proj.title}</h3>
          <p class="project-desc">${proj.description}</p>
          <div class="project-tags">
            ${tagsHTML}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Fetch and Populate Skills
async function fetchSkills() {
  const grid = document.getElementById('skills-grid');
  try {
    const res = await fetch('/api/skills');
    if (!res.ok) throw new Error('Failed to retrieve skills directory');
    
    allSkills = await res.json();
    renderSkills(allSkills);
    
    // Setup Skill Nav Filters
    const catButtons = document.querySelectorAll('.skill-cat-btn');
    catButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        catButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const cat = e.target.getAttribute('data-category');
        if (cat === 'all') {
          renderSkills(allSkills);
        } else {
          const filtered = allSkills.filter(s => s.category.toLowerCase() === cat.toLowerCase());
          renderSkills(filtered);
        }
      });
    });

  } catch (err) {
    console.error(err);
    grid.innerHTML = `<div class="error-msg">Error loading skills.</div>`;
  }
}

function renderSkills(skills) {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  grid.innerHTML = skills.map(skill => {
    // Choose icon depending on name/category
    let iconClass = 'fa-solid fa-code';
    const nameLower = skill.name.toLowerCase();
    if (nameLower.includes('javascript') || nameLower.includes('js')) iconClass = 'fa-brands fa-js';
    else if (nameLower.includes('html') || nameLower.includes('css')) iconClass = 'fa-brands fa-html5';
    else if (nameLower.includes('python')) iconClass = 'fa-brands fa-python';
    else if (nameLower.includes('node')) iconClass = 'fa-brands fa-node-js';
    else if (nameLower.includes('git')) iconClass = 'fa-brands fa-git-alt';
    else if (nameLower.includes('npm')) iconClass = 'fa-brands fa-npm';
    else if (nameLower.includes('database') || nameLower.includes('sql')) iconClass = 'fa-solid fa-database';
    else if (nameLower.includes('rest') || nameLower.includes('api')) iconClass = 'fa-solid fa-gears';
    else if (nameLower.includes('design') || nameLower.includes('ux')) iconClass = 'fa-solid fa-bezier-curve';

    return `
      <div class="skill-card" data-category="${skill.category}">
        <div class="skill-icon-placeholder"><i class="${iconClass}"></i></div>
        <div class="skill-name">${skill.name}</div>
        <div class="skill-bar-bg" title="Proficiency: ${skill.level}%">
          <div class="skill-bar-fill" style="width: ${skill.level}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// Contact Form submission
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('.btn-submit');
    const submitBtnText = submitBtn.querySelector('span');
    const originalText = submitBtnText.textContent;
    
    // Set loading state
    submitBtn.disabled = true;
    submitBtnText.textContent = 'Sending...';

    const formData = {
      name: document.getElementById('contact-name').value.trim(),
      email: document.getElementById('contact-email').value.trim(),
      subject: document.getElementById('contact-subject').value.trim(),
      message: document.getElementById('contact-message').value.trim()
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error occurred');

      // Success
      showToast('Message sent successfully! I will reach out soon.', 'success');
      form.reset();
    } catch (err) {
      console.error(err);
      showToast(`Failed to send message: ${err.message}`, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtnText.textContent = originalText;
    }
  });
}

// Global Toast Notification Helper
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '<i class="fa-solid fa-circle-check"></i>';
  if (type === 'error') {
    icon = '<i class="fa-solid fa-circle-exclamation"></i>';
  }

  toast.innerHTML = `
    ${icon}
    <div class="toast-body">${message}</div>
  `;

  container.appendChild(toast);

  // Auto remove toast
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// Export for Admin logic access
window.showToast = showToast;
window.fetchProjects = fetchProjects;
