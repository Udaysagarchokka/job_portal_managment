import express from 'express';
import db from './db.ts';
import { authenticateToken } from './auth.ts';

const jobsRouter = express.Router();

// Get all jobs (for seekers)
jobsRouter.get('/', authenticateToken, (req, res) => {
  const jobs = db.prepare('SELECT jobs.*, users.name as recruiter_name FROM jobs JOIN users ON jobs.recruiter_id = users.id ORDER BY created_at DESC').all();
  res.json(jobs);
});

// Get jobs by recruiter id
jobsRouter.get('/my-jobs', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Only recruiters can see their jobs' });
  const jobs = db.prepare('SELECT * FROM jobs WHERE recruiter_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(jobs);
});

// Post a new job
jobsRouter.post('/', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Only recruiters can post jobs' });

  const { title, company, location, salary, description, skills, deadline } = req.body;

  try {
    const stmt = db.prepare('INSERT INTO jobs (title, company, location, salary, description, skills, deadline, recruiter_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(title, company, location, salary, description, skills, deadline, req.user.id);
    res.status(201).json({ id: result.lastInsertRowid, message: 'Job posted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to post job' });
  }
});

// Delete a job
jobsRouter.delete('/:id', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Forbidden' });

  try {
    const stmt = db.prepare('DELETE FROM jobs WHERE id = ? AND recruiter_id = ?');
    const result = stmt.run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Job not found or unauthorized' });
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

export { jobsRouter };
