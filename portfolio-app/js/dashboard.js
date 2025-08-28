import { auth, db } from './firebase-config.js';

// DOM Elements
const projectsGrid = document.getElementById('projects-grid');
const addProjectBtn = document.getElementById('add-project-btn');
const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('project-form');
const closeModalBtn = document.getElementById('close-modal');
const cancelProjectBtn = document.getElementById('cancel-project');
const deleteModal = document.getElementById('delete-modal');
const closeDeleteModalBtn = document.getElementById('close-delete-modal');
const cancelDeleteBtn = document.getElementById('cancel-delete');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const logoutBtn = document.getElementById('logout-btn');

// Global variables
let currentUser = null;
let projects = [];
let projectToDelete = null;

// Initialize the dashboard
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        loadUserProjects();
    } else {
        window.location.href = 'login.html';
    }
});

// Load user's projects
function loadUserProjects() {
    if (!projectsGrid) return;

    projectsGrid.innerHTML = `
    <div class="skeleton-project-card"></div>
    <div class="skeleton-project-card"></div>
    <div class="skeleton-project-card"></div>
  `;

    db.collection('users').doc(currentUser.uid).collection('projects')
        .orderBy('createdAt', 'desc')
        .get()
        .then(snapshot => {
            projectsGrid.innerHTML = ''; // Clear skeleton loading

            if (snapshot.empty) {
                projectsGrid.innerHTML = '<p class="no-projects">You haven\'t added any projects yet.</p>';
                return;
            }

            projects = [];
            snapshot.forEach(doc => {
                const project = {
                    id: doc.id,
                    ...doc.data()
                };
                projects.push(project);

                const projectCard = createProjectCard(project);
                projectsGrid.appendChild(projectCard);
            });
        })
        .catch(error => {
            console.error('Error loading projects:', error);
            projectsGrid.innerHTML = '<p class="error-message">Failed to load projects</p>';
        });
}

// Create project card element
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.innerHTML = `
    <img src="${project.imageUrl}" alt="${project.title}" class="project-image" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
    <div class="project-content">
      <h3 class="project-title">${project.title}</h3>
      <p class="project-description">${project.description}</p>
      <div class="project-links">
        ${project.demoUrl ? `<a href="${project.demoUrl}" target="_blank" class="project-link"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : ''}
        ${project.codeUrl ? `<a href="${project.codeUrl}" target="_blank" class="project-link"><i class="fab fa-github"></i> View Code</a>` : ''}
      </div>
      <div class="project-actions">
        <button class="action-btn edit-btn" data-id="${project.id}">
          <i class="fas fa-edit"></i>
        </button>
        <button class="action-btn delete-btn" data-id="${project.id}">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `;

    // Add event listeners to action buttons
    card.querySelector('.edit-btn').addEventListener('click', () => {
        editProject(project.id);
    });

    card.querySelector('.delete-btn').addEventListener('click', () => {
        showDeleteModal(project.id);
    });

    return card;
}

// Add new project
if (addProjectBtn) {
    addProjectBtn.addEventListener('click', () => {
        document.getElementById('modal-title').textContent = 'Add New Project';
        document.getElementById('project-id').value = '';
        document.getElementById('project-form').reset();
        projectModal.classList.add('active');
    });
}

// Edit project
function editProject(projectId) {
    const project = projects.find(p => p.id === projectId);

    if (project) {
        document.getElementById('modal-title').textContent = 'Edit Project';
        document.getElementById('project-id').value = project.id;
        document.getElementById('project-title').value = project.title;
        document.getElementById('project-image').value = project.imageUrl;
        document.getElementById('project-description').value = project.description;
        document.getElementById('project-demo').value = project.demoUrl || '';
        document.getElementById('project-code').value = project.codeUrl || '';

        projectModal.classList.add('active');
    }
}

// Save project (add or edit)
if (projectForm) {
    projectForm.addEventListener('submit', e => {
        e.preventDefault();

        const projectId = document.getElementById('project-id').value;
        const title = document.getElementById('project-title').value;
        const imageUrl = document.getElementById('project-image').value;
        const description = document.getElementById('project-description').value;
        const demoUrl = document.getElementById('project-demo').value;
        const codeUrl = document.getElementById('project-code').value;

        const projectData = {
            title,
            imageUrl,
            description,
            demoUrl: demoUrl || null,
            codeUrl: codeUrl || null,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        let promise;

        if (projectId) {
            // Update existing project
            promise = db.collection('users').doc(currentUser.uid)
                .collection('projects').doc(projectId).update(projectData);
        } else {
            // Add new project
            projectData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            promise = db.collection('users').doc(currentUser.uid)
                .collection('projects').add(projectData);
        }

        promise
            .then(() => {
                projectModal.classList.remove('active');
                loadUserProjects();
            })
            .catch(error => {
                console.error('Error saving project:', error);
                alert('Failed to save project: ' + error.message);
            });
    });
}

// Show delete confirmation modal
function showDeleteModal(projectId) {
    projectToDelete = projectId;
    deleteModal.classList.add('active');
}

// Confirm delete
if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', () => {
        if (projectToDelete) {
            db.collection('users').doc(currentUser.uid)
                .collection('projects').doc(projectToDelete).delete()
                .then(() => {
                    deleteModal.classList.remove('active');
                    projectToDelete = null;
                    loadUserProjects();
                })
                .catch(error => {
                    console.error('Error deleting project:', error);
                    alert('Failed to delete project: ' + error.message);
                });
        }
    });
}

// Close modals
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        projectModal.classList.remove('active');
    });
}

if (cancelProjectBtn) {
    cancelProjectBtn.addEventListener('click', () => {
        projectModal.classList.remove('active');
    });
}

if (closeDeleteModalBtn) {
    closeDeleteModalBtn.addEventListener('click', () => {
        deleteModal.classList.remove('active');
        projectToDelete = null;
    });
}

if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.classList.remove('active');
        projectToDelete = null;
    });
}

// Close modals when clicking outside
window.addEventListener('click', e => {
    if (e.target === projectModal) {
        projectModal.classList.remove('active');
    }
    if (e.target === deleteModal) {
        deleteModal.classList.remove('active');
        projectToDelete = null;
    }
});

// Handle logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', e => {
        e.preventDefault();
        auth.signOut().then(() => {
            window.location.href = 'index.html';
        });
    });
}