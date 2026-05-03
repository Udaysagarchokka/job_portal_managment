import { useState, useEffect } from 'react';
import { User, Job, Application, ApplicationStatus } from '../types/index.ts';
import { useToast } from '../components/Toast.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Trash2, Users, Download, Calendar, LayoutDashboard, FileText, Briefcase, Bell, Search, LogOut } from 'lucide-react';

interface RecruiterDashboardProps {
  user: User;
}

export default function RecruiterDashboard({ user }: RecruiterDashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'post-job' | 'candidates'>('overview');
  const [viewingApplicantsFor, setViewingApplicantsFor] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [candidateSearch, setCandidateSearch] = useState('');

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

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
      setActiveTab('overview');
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
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xl">J</div>
          <span className="text-2xl font-display font-bold tracking-tight">JobPortal <span className="text-blue-600 underline decoration-4 underline-offset-4">Pro</span></span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <div className="text-[10px] uppercase tracking-[0.3em] text-slate-300 font-black mb-4">Navigation</div>
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${
              activeTab === 'overview' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button 
            onClick={() => {
              setActiveTab('overview');
              setTimeout(() => {
                document.getElementById('jobs-table')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${
              activeTab === 'overview' ? 'text-slate-600 bg-slate-50' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Active Postings
          </button>
          <button 
            onClick={() => setActiveTab('candidates')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${
              activeTab === 'candidates' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Users className="w-4 h-4" />
            Candidates
          </button>
        </nav>

        <div className="mt-auto space-y-4">
          <div className="bg-slate-900 rounded-2xl p-5 text-white text-sm relative overflow-hidden text-left border border-slate-800">
            <div className="relative z-10 font-display font-bold text-lg mb-1 leading-none">Recruiter</div>
            <div className="relative z-10 text-[9px] font-black text-slate-400 mb-4 tracking-[0.2em] uppercase">{user.company || 'Company Profile'}</div>
            <button 
              onClick={() => setActiveTab('post-job')}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 transition-all rounded-xl text-[9px] font-black uppercase tracking-[0.2em] relative z-10 cursor-pointer shadow-lg shadow-blue-600/20"
            >
              Post New Job
            </button>
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-blue-500 rounded-full opacity-10"></div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50/50 hover:border-red-100 transition-all text-[10px] font-black uppercase tracking-[0.3em] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-10">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
            Recruiter Portal / <span className="text-slate-900">{activeTab === 'overview' ? 'Dashboard' : activeTab === 'candidates' ? 'Candidates' : 'Post Job'}</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="relative cursor-pointer group">
              <Bell className="w-5 h-5 text-slate-300 group-hover:text-blue-500 transition-colors" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white"></span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-md font-display font-bold text-slate-900 leading-none mb-1">{user.name}</div>
                <div className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Recruiter Account</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 font-bold text-xl shadow-inner uppercase">
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Section */}
        <section className="p-12 flex-1 overflow-y-auto text-left">
          {activeTab === 'overview' ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:shadow-slate-200/50">
                  <div className="text-[9px] text-slate-300 font-black uppercase tracking-[0.4em] mb-3">Active Jobs</div>
                  <div className="text-5xl font-display font-bold mb-2 text-slate-900">{jobs.length}</div>
                  <div className="text-[10px] text-emerald-500 flex items-center gap-2 font-black uppercase tracking-widest">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                    Hiring Active
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:shadow-slate-200/50">
                  <div className="text-[9px] text-slate-300 font-black uppercase tracking-[0.4em] mb-3">Total Applications</div>
                  <div className="text-5xl font-display font-bold mb-2 text-slate-900">42</div>
                  <div className="text-[10px] text-blue-500 flex items-center gap-2 font-black uppercase tracking-widest">
                    <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
                    Action Required
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:shadow-slate-200/50">
                  <div className="text-[9px] text-slate-300 font-black uppercase tracking-[0.4em] mb-3">Time to Hire</div>
                  <div className="text-5xl font-display font-bold mb-2 text-slate-900">12d</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-2 font-black uppercase tracking-widest">
                    Average Duration
                  </div>
                </div>
              </div>

              {/* Jobs Table Layout */}
              <div id="jobs-table" className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden scroll-mt-10">
                <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                  <h2 className="font-display font-bold text-2xl text-slate-900 uppercase">Job Listings</h2>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input 
                        type="text" 
                        placeholder="Search jobs..." 
                        className="pl-11 pr-6 py-2.5 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all font-sans"
                      />
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
                      <tr>
                        <th className="px-10 py-6">Job Title</th>
                        <th className="px-10 py-6">Status</th>
                        <th className="px-10 py-6 text-center">Applicants</th>
                        <th className="px-10 py-6">Posted Date</th>
                        <th className="px-10 py-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jobs.map(job => (
                        <tr key={job.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-10 py-7">
                            <div className="font-display font-bold text-xl text-slate-900 leading-none mb-1 group-hover:text-blue-600 transition-colors">{job.title}</div>
                            <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{job.location} • {job.salary}</div>
                          </td>
                          <td className="px-10 py-7">
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                              ACTIVE
                            </span>
                          </td>
                          <td className="px-10 py-7 text-center">
                            <span className="text-lg font-display font-bold text-slate-900">08</span>
                          </td>
                          <td className="px-10 py-7 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            {new Date(job.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </td>
                          <td className="px-10 py-7 text-right">
                            <div className="flex items-center justify-end gap-3">
                              <button 
                                onClick={() => fetchApplicants(job)}
                                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-lg shadow-slate-900/10 cursor-pointer"
                              >
                                View Applicants
                              </button>
                              <button 
                                onClick={() => handleDeleteJob(job.id)}
                                className="p-2.5 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {jobs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-10 py-24 text-center text-slate-200 text-sm tracking-[0.4em] uppercase font-black">
                            No active listings found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : activeTab === 'candidates' ? (
            <div className="space-y-10">
               <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div>
                      <h2 className="font-display font-bold text-4xl text-slate-900 uppercase">Talent Database</h2>
                      <p className="text-[11px] text-slate-300 font-black uppercase tracking-[0.3em] mt-2">Search for qualified candidates</p>
                    </div>
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-200" />
                      <input 
                        type="text" 
                        placeholder="Search by name or skills..." 
                        className="pl-14 pr-8 py-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] w-full md:w-96 text-[10px] font-black uppercase tracking-[0.2em] outline-none focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all font-sans"
                        value={candidateSearch}
                        onChange={e => setCandidateSearch(e.target.value)}
                      />
                    </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/40 transition-all group relative overflow-hidden">
                       <div className="flex items-center gap-6 mb-8">
                          <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-[1.5rem] flex items-center justify-center text-slate-200 font-display font-bold text-2xl group-hover:bg-slate-900 group-hover:text-white transition-all">
                             {['JS', 'PY', 'TS', 'GO', 'RB', 'RS'][i-1]}
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-2xl text-slate-900 leading-none">Qualified Candidate {i}</h3>
                            <p className="text-[9px] text-blue-600 font-black uppercase tracking-[0.3em] mt-2">Senior Developer</p>
                          </div>
                       </div>
                       <div className="space-y-4 mb-10">
                          <div className="px-5 py-3 bg-slate-50 rounded-2xl text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-between border border-slate-50">
                             <span>Skill Match Score</span>
                             <span className="text-slate-900 font-display font-bold text-lg">9{i}%</span>
                          </div>
                          <div className="flex gap-2">
                             {['React', 'Rust', 'Go'].slice(0, (i%3)+1).map(tag => (
                               <span key={tag} className="px-3 py-1 bg-white border border-slate-100 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest">{tag}</span>
                             ))}
                          </div>
                       </div>
                       <button className="w-full py-5 bg-white border-2 border-slate-50 rounded-2xl text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] group-hover:border-slate-900 group-hover:text-slate-900 transition-all cursor-pointer">
                          View Profile
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          ) : (
            <div className="max-w-4xl bg-white border border-slate-100 rounded-[3rem] shadow-sm overflow-hidden text-left">
               <div className="p-12 border-b border-slate-50 bg-slate-50/40">
                  <h2 className="font-display font-bold text-4xl text-slate-900 uppercase">Post a New Job</h2>
                  <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.3em] mt-2 underline decoration-blue-500 underline-offset-8">Fill in the professional details for the open position</p>
               </div>
               <form onSubmit={handlePostJob} className="p-14 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.title}
                    onChange={e => setNewJob({...newJob, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Company Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.company}
                    onChange={e => setNewJob({...newJob, company: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Location</label>
                  <input
                    type="text"
                    required
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.location}
                    onChange={e => setNewJob({...newJob, location: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Salary Range</label>
                  <input
                    type="text"
                    required
                    placeholder="$120k - $150k"
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.salary}
                    onChange={e => setNewJob({...newJob, salary: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Application Deadline</label>
                  <input
                    type="date"
                    required
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.deadline}
                    onChange={e => setNewJob({...newJob, deadline: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Required Skills (Comma separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="React, TypeScript, AWS"
                    className="w-full px-8 py-5 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50"
                    value={newJob.skills}
                    onChange={e => setNewJob({...newJob, skills: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4">Job Description</label>
                  <textarea
                    required
                    rows={6}
                    className="w-full px-8 py-6 rounded-[1.5rem] border border-slate-100 focus:ring-8 focus:ring-blue-500/5 focus:border-blue-500/20 outline-none transition-all text-sm font-bold bg-slate-50/50 resize-none"
                    value={newJob.description}
                    onChange={e => setNewJob({...newJob, description: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2 pt-6 flex gap-8">
                  <button
                    type="button"
                    onClick={() => setActiveTab('my-jobs')}
                    className="flex-1 py-6 px-4 border border-slate-100 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-slate-900 hover:bg-slate-800 text-white font-black py-6 rounded-2xl transition-all shadow-2xl shadow-slate-900/20 cursor-pointer text-[10px] tracking-[0.5em] uppercase"
                  >
                    Post Job Listing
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
              className="absolute inset-0 bg-slate-950/20 backdrop-blur-[4px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white w-full max-w-2xl max-h-[85vh] rounded-[3rem] shadow-[0_40px_80px_rgba(0,0,0,0.12)] p-0 overflow-hidden flex flex-col border border-slate-100"
            >
              <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <div className="text-left">
                  <h2 className="text-2xl font-display font-bold text-slate-900 leading-none">Job Applicants</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">{viewingApplicantsFor.title}</p>
                </div>
                <button 
                  onClick={() => setViewingApplicantsFor(null)}
                  className="p-3 hover:bg-slate-200 rounded-2xl text-slate-400 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 space-y-4 custom-scrollbar">
                {loadingApplicants ? (
                  <div className="py-20 text-center text-slate-400 text-xs font-black uppercase tracking-[0.3em]">Loading applications...</div>
                ) : (
                  <>
                    {applicants.map(app => (
                      <div key={app.id} className="bg-white border border-slate-100 p-6 rounded-[2rem] flex items-center justify-between group transition-all hover:border-slate-300 hover:shadow-xl hover:shadow-slate-100">
                        <div className="flex items-center gap-6 text-left">
                          <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shadow-inner group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                             <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-lg text-slate-900">{app.seeker_name}</h4>
                            <div className="flex items-center gap-6 mt-1.5">
                               <a 
                                href={`/${app.resume_path}`} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="inline-flex items-center gap-2 text-[10px] font-black text-blue-600 hover:text-white transition-all px-3 py-1.5 bg-blue-50 hover:bg-blue-600 rounded-lg uppercase tracking-widest border border-blue-100"
                              >
                                <Download className="w-3 h-3" />
                                DOWNLOAD RESUME
                              </a>
                              <span className="text-[10px] text-slate-300 font-bold lowercase">{app.seeker_email}</span>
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
                      <div className="py-20 text-center text-slate-300 text-xs font-black uppercase tracking-[0.2em]">No applications received for this job listing.</div>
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
