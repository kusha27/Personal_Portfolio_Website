const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple Auth Middleware for Admin Routes
function requireAdmin(req, res, next) {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey === ADMIN_KEY) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized: Invalid admin key' });
  }
}

// --- PROJECT ENDPOINTS ---

// GET /api/projects - Fetch all projects
app.get('/api/projects', (req, res) => {
  db.all('SELECT * FROM projects ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST /api/projects - Add new project (Admin)
app.post('/api/projects', requireAdmin, (req, res) => {
  const { title, description, tags, image_url, live_url, github_url, category } = req.body;
  
  if (!title || !description || !tags || !image_url || !category) {
    return res.status(400).json({ error: 'Missing required project fields' });
  }

  const query = `
    INSERT INTO projects (title, description, tags, image_url, live_url, github_url, category)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [title, description, tags, image_url, live_url || '#', github_url || '#', category], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Project created successfully' });
  });
});

// PUT /api/projects/:id - Update project (Admin)
app.put('/api/projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, description, tags, image_url, live_url, github_url, category } = req.body;

  if (!title || !description || !tags || !image_url || !category) {
    return res.status(400).json({ error: 'Missing required project fields' });
  }

  const query = `
    UPDATE projects
    SET title = ?, description = ?, tags = ?, image_url = ?, live_url = ?, github_url = ?, category = ?
    WHERE id = ?
  `;

  db.run(query, [title, description, tags, image_url, live_url, github_url, category, id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project updated successfully' });
  });
});

// DELETE /api/projects/:id - Delete project (Admin)
app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM projects WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  });
});

// --- SKILLS ENDPOINTS ---

// GET /api/skills - Fetch all skills
app.get('/api/skills', (req, res) => {
  db.all('SELECT * FROM skills ORDER BY category, level DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// --- CONTACT ENDPOINTS ---

// POST /api/contact - Submit contact message
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const query = `
    INSERT INTO messages (name, email, subject, message)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [name, email, subject, message], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Message sent successfully' });
  });
});

// GET /api/messages - Fetch all contact messages (Admin)
app.get('/api/messages', requireAdmin, (req, res) => {
  db.all('SELECT * FROM messages ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Catch-all middleware to serve the SPA
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
