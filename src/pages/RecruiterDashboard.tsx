import { useState, useEffect } from 'react';
import { User, Job, Application, ApplicationStatus } from '../types/index.ts';
import { useToast } from '../components/Toast.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Trash2, Users, Download, Calendar, LayoutDashboard, FileText, Briefcase, Bell, Search } from 'lucide-react';

interface RecruiterDashboardProps {
  user: User;
}

export default function RecruiterDashboard({ user }: RecruiterDashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState<'my-jobs' | 'post-job'>('my-jobs');
  const [viewingApplicantsFor, setViewingApplicantsFor] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // New job form state
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    description: '',
    skills: '',
    deadline: ''
  });

  const { showToast } = useToast();

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const res = await fetch('/api/jobs/my-jobs', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      showToast('Failed to fetch jobs', 'error');
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify(newJob)
      });

      if (!res.ok) throw new Error('Failed to post job');

      showToast('Job posted successfully!', 'success');
      setNewJob({ title: '', company: '', location: '', salary: '', description: '', skills: '', deadline: '' });
      setActiveTab('my-jobs');
      fetchMyJobs();
    } catch (err) {
      showToast('Failed to post job', 'error');
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to delete job');
      showToast('Job deleted', 'success');
      fetchMyJobs();
    } catch (err) {
      showToast('Failed to delete job', 'error');
    }
  };

  const fetchApplicants = async (job: Job) => {
    setViewingApplicantsFor(job);
    setLoadingApplicants(true);
    try {
      const res = await fetch(`/api/applications/job/${job.id}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setApplicants(data);
    } catch (err) {
      showToast('Failed to fetch applicants', 'error');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const updateStatus = async (appId: number, status: ApplicationStatus) => {
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update status');
      showToast('Status updated', 'success');
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="fixed inset-0 flex bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-white p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">J</div>
          <span className="text-xl font-bold tracking-tight">JobPortal <span className="text-blue-600 underline decoration-2 underline-offset-4 font-black">Pro</span></span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-3">Navigation</div>
          <button 
            onClick={() => setActiveTab('my-jobs')}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'my-jobs' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('my-jobs')}
            className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg font-medium"
          >
            <Briefcase className="w-5 h-5" />
            Active Postings
          </button>
          <button 
            className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg font-medium"
          >
            <Users className="w-5 h-5" />
            Candidates
          </button>
        </nav>

        <div className="mt-auto">
          <div className="bg-slate-900 rounded-xl p-4 text-white text-sm relative overflow-hidden text-left">
            <div className="relative z-10 font-bold">Recruiter Account</div>
            <div className="relative z-10 text-[10px] opacity-60 mb-3 tracking-wide">{user.company || 'Direct Recruit'}</div>
            <button 
              onClick={() => setActiveTab('post-job')}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 transition-colors rounded-md text-xs font-bold relative z-10 cursor-pointer"
            >
              Post New Job
            </button>
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-blue-500 rounded-full opacity-20"></div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <div className="text-sm text-slate-400 flex items-center gap-2">
            Home / <span className="text-slate-800 font-semibold">{activeTab === 'my-jobs' ? 'Dashboard' : 'New Listing'}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative cursor-pointer">
              <Bell className="w-5 h-5 text-slate-400" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold">{user.name}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-tighter">Recruiter</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border border-blue-50">
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Section */}
        <section className="p-8 flex-1 overflow-y-auto">
          {activeTab === 'my-jobs' ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.01]">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Active Job Listings</div>
                  <div className="text-3xl font-bold mb-1">{jobs.length}</div>
                  <div className="text-[10px] text-green-500 flex items-center gap-1 font-bold">
                    +2 this week
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.01]">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Pending Review</div>
                  <div className="text-3xl font-bold mb-1">24</div>
                  <div className="text-[10px] text-blue-500 flex items-center gap-1 font-bold">
                    Requires action
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.01]">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Success Rate</div>
                  <div className="text-3xl font-bold mb-1">84%</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-bold">Avg. last 6 months</div>
                </div>
              </div>

              {/* Jobs Table Layout */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-bold text-lg text-slate-800">Recent Job Postings</h2>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Filter jobs..." 
                        className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <tr>
                        <th className="px-6 py-4">Position</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-center">Applicants</th>
                        <th className="px-6 py-4">Posted Date</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jobs.map(job => (
                        <tr key={job.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800">{job.title}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{job.location} • {job.salary}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold border border-emerald-100 shadow-sm shadow-emerald-500/5">
                              ACTIVE
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-sm font-bold text-slate-700">12</span>
                          </td>
                          <td className="px-6 py-4 text-[11px] text-slate-500 font-medium whitespace-nowrap">
                            {new Date(job.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => fetchApplicants(job)}
                                className="px-3 py-1 bg-blue-50 text-blue-600 rounded text-[10px] font-bold hover:bg-blue-100 transition-colors border border-blue-100"
                              >
                                Review
                              </button>
                              <button 
                                onClick={() => handleDeleteJob(job.id)}
                                className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {jobs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                            No listings found. Start by adding a new job position.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
               <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="font-bold text-lg text-slate-800">Create New Job Specification</h2>
                  <p className="text-xs text-slate-400">Fill in the professional details for the open position</p>
               </div>
               <form onSubmit={handlePostJob} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-left">Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.title}
                    onChange={e => setNewJob({...newJob, title: e.target.value})}
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Company</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.company}
                    onChange={e => setNewJob({...newJob, company: e.target.value})}
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Location</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.location}
                    onChange={e => setNewJob({...newJob, location: e.target.value})}
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Salary Range</label>
                  <input
                    type="text"
                    required
                    placeholder="$120k - $150k"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.salary}
                    onChange={e => setNewJob({...newJob, salary: e.target.value})}
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Application Deadline</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.deadline}
                    onChange={e => setNewJob({...newJob, deadline: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2 text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Technical Skills (Comma separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="React, TypeScript, AWS"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm"
                    value={newJob.skills}
                    onChange={e => setNewJob({...newJob, skills: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2 text-left">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Full Description</label>
                  <textarea
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm resize-none"
                    value={newJob.description}
                    onChange={e => setNewJob({...newJob, description: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2 pt-2 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('my-jobs')}
                    className="flex-1 py-3 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
                  >
                    Publish Listing
                  </button>
                </div>
               </form>
            </div>
          )}
        </section>
      </main>

      {/* Applicants Modal */}
      <AnimatePresence>
        {viewingApplicantsFor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingApplicantsFor(null)}
              className="absolute inset-0 bg-slate-950/20 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-0 overflow-hidden flex flex-col border border-slate-200"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="text-left">
                  <h2 className="text-xl font-bold text-slate-800">Applicant Queue</h2>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{viewingApplicantsFor.title}</p>
                </div>
                <button 
                  onClick={() => setViewingApplicantsFor(null)}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loadingApplicants ? (
                  <div className="py-20 text-center text-slate-400 text-sm italic">Accessing talent records...</div>
                ) : (
                  <>
                    {applicants.map(app => (
                      <div key={app.id} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between group transition-all hover:bg-white hover:shadow-sm">
                        <div className="flex items-center gap-4 text-left">
                          <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                             <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm">{app.seeker_name}</h4>
                            <div className="flex items-center gap-4 mt-1">
                               <a 
                                href={`/${app.resume_path}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-700 transition-colors px-2 py-0.5 bg-blue-50 rounded"
                              >
                                <Download className="w-2.5 h-2.5" />
                                DOWNLOAD RESUME
                              </a>
                              <span className="text-[10px] text-slate-400 font-medium lowercase italic">{app.seeker_email}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <select
                            value={app.status}
                            onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider outline-none border transition-all cursor-pointer ${
                              app.status === ApplicationStatus.PENDING ? 'bg-amber-50 border-amber-200 text-amber-600' :
                              app.status === ApplicationStatus.SHORTLISTED ? 'bg-blue-50 border-blue-200 text-blue-600' :
                              app.status === ApplicationStatus.HIRED ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                              'bg-red-50 border-red-200 text-red-600'
                            }`}
                          >
                            <option value={ApplicationStatus.PENDING}>Pending</option>
                            <option value={ApplicationStatus.SHORTLISTED}>Shortlist</option>
                            <option value={ApplicationStatus.HIRED}>Hire</option>
                            <option value={ApplicationStatus.REJECTED}>Reject</option>
                          </select>
                        </div>
                      </div>
                    ))}
                    {applicants.length === 0 && (
                      <div className="py-12 text-center text-slate-400 text-sm">No applications have been processed for this listing yet.</div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
