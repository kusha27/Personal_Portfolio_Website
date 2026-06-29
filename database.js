const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'portfolio.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to the SQLite database at:', dbPath);
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Create Projects Table
    db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        tags TEXT NOT NULL,
        image_url TEXT NOT NULL,
        live_url TEXT,
        github_url TEXT,
        category TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create Skills Table
    db.run(`
      CREATE TABLE IF NOT EXISTS skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        level INTEGER NOT NULL
      )
    `);

    // Create Messages Table
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed Data
    seedData();
  });
}

function seedData() {
  // Check if projects table is empty
  db.get('SELECT COUNT(*) AS count FROM projects', [], (err, row) => {
    if (err) {
      console.error('Error checking project count:', err.message);
      return;
    }

    if (row.count === 0) {
      console.log('Seeding initial project data...');
      const sampleProjects = [
        {
          title: 'College Management System',
          description: 'A comprehensive academic portal facilitating student registration, professor schedules, courses enrollments, and academic grades processing. Integrates Firebase notifications, AdminLTE layout dashboards, and Pillow image handling.',
          tags: 'Django 3.1.1,Python 3.x,Bootstrap 4,AdminLTE,jQuery,Chart.js,SQLite,PostgreSQL,Firebase FCM,Pillow',
          image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
          live_url: '#',
          github_url: 'https://github.com',
          category: 'Fullstack'
        },
        {
          title: 'SaaS Style Landing Page',
          description: 'A responsive software product showcase interface designed with interactive graphics, custom layout sections, and document database storage integration.',
          tags: 'React,Node.js,MongoDB,HTML5,CSS3',
          image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
          live_url: '#',
          github_url: 'https://github.com',
          category: 'Fullstack'
        },
        {
          title: 'Library Management System',
          description: 'A backend management utility facilitating book lending, return auditing, student membership verification, and catalog searches.',
          tags: 'Python,SQLite,Relational Schema',
          image_url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80',
          live_url: '#',
          github_url: 'https://github.com',
          category: 'Backend'
        },
        {
          title: 'Medicine Reminder Application',
          description: 'An automated prescription monitoring portal featuring recurring dose alerts, token security, and intelligent dose scheduling suggestions using Gemini Generative AI models.',
          tags: 'React 19,Vite 6,Tailwind CSS v4,Lucide Icons,Recharts SVG,Node.js,Express,JWT,Node Cron,Gemini AI SDK,JSON DB',
          image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
          live_url: '#',
          github_url: 'https://github.com',
          category: 'Fullstack'
        },
        {
          title: 'Yoga Pose Detection using Machine Learning',
          description: 'An intelligent video assessment web system that utilizes computer vision algorithms and machine learning classifiers to evaluate joints alignment and verify yoga poses in real-time.',
          tags: 'Python,Flask,OpenCV,MediaPipe,NumPy,Pandas,Scikit-Learn,Joblib,Random Forest Classifier',
          image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
          live_url: '#',
          github_url: 'https://github.com',
          category: 'Fullstack'
        }
      ];

      const stmt = db.prepare(`
        INSERT INTO projects (title, description, tags, image_url, live_url, github_url, category)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      sampleProjects.forEach((proj) => {
        stmt.run(proj.title, proj.description, proj.tags, proj.image_url, proj.live_url, proj.github_url, proj.category);
      });

      stmt.finalize();
      console.log('Seeded projects successfully.');
    }
  });

  // Check if skills table is empty
  db.get('SELECT COUNT(*) AS count FROM skills', [], (err, row) => {
    if (err) {
      console.error('Error checking skills count:', err.message);
      return;
    }

    if (row.count === 0) {
      console.log('Seeding initial skills data...');
      const sampleSkills = [
        { name: 'HTML', category: 'Frontend', level: 95 },
        { name: 'CSS', category: 'Frontend', level: 90 },
        { name: 'Python', category: 'Languages', level: 95 },
        { name: 'Django Framework', category: 'Backend', level: 92 },
        { name: 'MongoDB', category: 'Backend', level: 85 },
        { name: 'GitHub', category: 'Tools', level: 88 }
      ];

      const stmt = db.prepare(`
        INSERT INTO skills (name, category, level)
        VALUES (?, ?, ?)
      `);

      sampleSkills.forEach((skill) => {
        stmt.run(skill.name, skill.category, skill.level);
      });

      stmt.finalize();
      console.log('Seeded skills successfully.');
    }
  });
}

module.exports = db;
