import express from 'express';
import db from './db.ts';
import { authenticateToken } from './auth.ts';

const applicationsRouter = express.Router();

// Apply to a job
applicationsRouter.post('/:jobId', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Only seekers can apply for jobs' });

  const jobId = req.params.jobId;
  const seekerId = req.user.id;
  const resumePath = req.file?.path;

  if (!resumePath) return res.status(400).json({ error: 'Resume file is required' });

  try {
    const stmt = db.prepare('INSERT INTO applications (job_id, seeker_id, resume_path) VALUES (?, ?, ?)');
    stmt.run(jobId, seekerId, resumePath);
    res.status(201).json({ message: 'Application submitted successfully' });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ error: 'You have already applied for this job' });
    } else {
      res.status(500).json({ error: 'Failed to submit application' });
    }
  }
});

// Get applications for a seeker
applicationsRouter.get('/my-applications', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Forbidden' });

  const apps = db.prepare(`
    SELECT applications.*, jobs.title, jobs.company
    FROM applications 
    JOIN jobs ON applications.job_id = jobs.id 
    WHERE seeker_id = ?
    ORDER BY applied_at DESC
  `).all(req.user.id);

  res.json(apps);
});

// Get applicants for a job (recruiter only)
applicationsRouter.get('/job/:jobId', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Forbidden' });

  const jobId = req.params.jobId;

  // Verify recruiter owns the job
  const job = db.prepare('SELECT id FROM jobs WHERE id = ? AND recruiter_id = ?').get(jobId, req.user.id);
  if (!job) return res.status(404).json({ error: 'Job not found or unauthorized' });

  const applicants = db.prepare(`
    SELECT applications.*, users.name as seeker_name, users.email as seeker_email
    FROM applications
    JOIN users ON applications.seeker_id = users.id
    WHERE job_id = ?
    ORDER BY applied_at DESC
  `).all(jobId);

  res.json(applicants);
});

// Update application status
applicationsRouter.put('/:appId/status', authenticateToken, (req: any, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Forbidden' });

  const { status } = req.body;
  const appId = req.params.appId;

  try {
    // Verify recruiter owns the job this application is for
    const stmtMatch = db.prepare(`
      SELECT applications.id FROM applications
      JOIN jobs ON applications.job_id = jobs.id
      WHERE applications.id = ? AND jobs.recruiter_id = ?
    `).get(appId, req.user.id);

    if (!stmtMatch) return res.status(404).json({ error: 'Application not found or unauthorized' });

    const stmt = db.prepare('UPDATE applications SET status = ? WHERE id = ?');
    stmt.run(status, appId);
    res.json({ message: 'Status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

export { applicationsRouter };
