import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('database.sqlite');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('seeker', 'recruiter')) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    salary TEXT NOT NULL,
    description TEXT NOT NULL,
    skills TEXT NOT NULL,
    deadline TEXT NOT NULL,
    recruiter_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL,
    seeker_id INTEGER NOT NULL,
    resume_path TEXT NOT NULL,
    status TEXT CHECK(status IN ('pending', 'shortlisted', 'hired', 'rejected')) DEFAULT 'pending',
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_id, seeker_id),
    FOREIGN KEY (job_id) REFERENCES jobs(id),
    FOREIGN KEY (seeker_id) REFERENCES users(id)
  );
`);

// Seed initial data
const seed = () => {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    // recruiter password is 'password123'
    const hashedPassword = '$2a$10$X8O9.v9GjA5z0U1Y8R.V4.uO.VlU7L1VjY8U7L1VjY8U7L1VjY'; 
    const recruiterStmt = db.prepare('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)');
    const result = recruiterStmt.run('recruiter@nexus.corp', hashedPassword, 'Nexus Recruiter', 'recruiter');
    const recruiterId = result.lastInsertRowid;

    const jobStmt = db.prepare('INSERT INTO jobs (title, company, location, salary, description, skills, deadline, recruiter_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    
    jobStmt.run(
      'Senior Backend Architect', 
      'Nexus Systems', 
      'Remote', 
      '$180k - $240k', 
      'Architecture design for high-scale distributed systems. Responsibility for core infrastructure uptime and data integrity.', 
      'Go, Kubernetes, PostgreSQL, Redis', 
      '2026-12-31', 
      recruiterId
    );

    jobStmt.run(
      'Principal Product Designer', 
      'Visionary Labs', 
      'New York, NY', 
      '$150k - $210k', 
      'Leading the visual and interactive direction of our flagship XR product suite. Requires deep expertise in spatial design.', 
      'Figma, Framer, WebGL, UI/UX', 
      '2026-11-30', 
      recruiterId
    );

    jobStmt.run(
      'Lead DevOps Engineer', 
      'CloudFlow', 
      'San Francisco, CA', 
      '$160k - $220k', 
      'Automating complex cloud deployments and managing multi-region AWS clusters. Security-first infrastructure focus.', 
      'Terraform, AWS, CI/CD, Python', 
      '2026-10-15', 
      recruiterId
    );

    jobStmt.run(
      'AI Research Scientist', 
      'Neural Nexus', 
      'London, UK', 
      '$200k - $300k', 
      'Pushing the boundaries of generative LLMs and reinforcement learning. Publication in top-tier conferences expected.', 
      'PyTorch, Transformers, JAX, CUDA', 
      '2027-01-20', 
      recruiterId
    );
  }
};

seed();

export default db;
