import { useState, useEffect } from 'react';
import { User, Job, Application, ApplicationStatus } from '../types/index.ts';
import { useToast } from '../components/Toast.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, MapPin, DollarSign, Calendar, CheckCircle, Clock, FileCheck, Upload, Search, Filter } from 'lucide-react';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activeTab, setActiveTab] = useState<'available' | 'applied'>('available');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [applying, setApplying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { showToast } = useToast();

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      showToast('Failed to fetch jobs', 'error');
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications/my-applications', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setApplications(data);
    } catch (err) {
      showToast('Failed to fetch applications', 'error');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !resume) return;

    setApplying(true);
    const formData = new FormData();
    formData.append('resume', resume);

    try {
      const res = await fetch(`/api/applications/${selectedJob.id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to apply');

      showToast('Application submitted successfully!', 'success');
      setSelectedJob(null);
      setResume(null);
      fetchApplications();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  const isApplied = (jobId: number) => applications.some(app => app.job_id === jobId);

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    job.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-5xl font-serif font-black text-slate-900 tracking-tight mb-2 italic">Explore Opportunities</h1>
          <p className="text-slate-500 font-medium tracking-tight">Personalized career pathways for <span className="text-blue-600 font-bold underline decoration-2 underline-offset-4">{user.name}</span></p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-[300px]">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'available' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Marketplace
          </button>
          <button
            onClick={() => setActiveTab('applied')}
            className={`flex-1 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'applied' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Submissions
          </button>
        </div>
      </header>

      {activeTab === 'available' ? (
        <>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
             <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by role, company or keywords..." 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="flex items-center gap-2 px-6 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-widest">
              <Filter className="w-3.5 h-3.5" />
              Advanced
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map(job => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-7 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col group hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 font-black text-xl shadow-inner italic">
                      {job.company.charAt(0)}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                      <Clock className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-1 leading-tight group-hover:text-blue-600 transition-colors uppercase italic">{job.title}</h3>
                  <p className="text-xs font-bold text-slate-400 mb-6 uppercase tracking-wider">{job.company}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="space-y-1">
                      <div className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Location</div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                        <MapPin className="w-3 h-3 text-blue-500" />
                        {job.location}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Budget</div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                        <DollarSign className="w-3 h-3 text-emerald-500 font-bold" />
                        {job.salary}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-8">
                    {job.skills.split(',').map(skill => (
                      <span key={skill} className="px-2 py-0.5 bg-slate-50 text-slate-500 rounded text-[9px] font-black uppercase tracking-tighter border border-slate-100">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
                
                {isApplied(job.id) ? (
                  <div className="w-full py-3.5 bg-emerald-50 text-emerald-600 rounded-2xl text-center text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 border border-emerald-100">
                    <CheckCircle className="w-4 h-4" />
                    Applied
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="w-full py-4 bg-slate-900 border border-slate-900 hover:bg-white hover:text-slate-900 text-white rounded-2xl text-center text-xs font-black uppercase tracking-[0.2em] transition-all cursor-pointer shadow-lg shadow-slate-900/10"
                  >
                    View & Apply
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Application Target</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Submission Date</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Acquisition Phase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map(app => (
                <tr key={app.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-black text-slate-800 text-lg uppercase italic leading-none">{app.title}</div>
                    <div className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest">{app.company}</div>
                  </td>
                  <td className="px-8 py-6 text-slate-500 text-xs font-bold font-mono">
                    {new Date(app.applied_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] border ${
                      app.status === ApplicationStatus.PENDING ? 'bg-amber-50 border-amber-200 text-amber-600' :
                      app.status === ApplicationStatus.SHORTLISTED ? 'bg-blue-50 border-blue-200 text-blue-600' :
                      app.status === ApplicationStatus.HIRED ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                      'bg-red-50 border-red-200 text-red-600'
                    }`}>
                      {app.status === ApplicationStatus.PENDING && <Clock className="w-3 h-3" />}
                      {app.status === ApplicationStatus.SHORTLISTED && <FileCheck className="w-3 h-3" />}
                      {app.status === ApplicationStatus.HIRED && <CheckCircle className="w-3 h-3" />}
                      {app.status}
                    </span>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-8 py-20 text-center text-slate-300 italic text-sm tracking-widest uppercase font-bold">
                    No active transmissions. Marketplace exploration required.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Application Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedJob(null)}
              className="absolute inset-0 bg-slate-950/20 backdrop-blur-[4px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl p-10 border border-slate-100"
            >
              <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase italic leading-none">{selectedJob.title}</h2>
              <div className="flex items-center gap-3 mb-8">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedJob.company}</span>
                 <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedJob.location}</span>
              </div>
              
              <div className="mb-10 text-sm text-slate-600 leading-relaxed max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                <p className="font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em] mb-2">Technical Description</p>
                {selectedJob.description}
              </div>

              <form onSubmit={handleApply} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-4 uppercase tracking-[0.3em] text-center italic">Package Transmission (.pdf)</label>
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-[2rem] hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-slate-300 group-hover:text-blue-500 mb-3 transition-colors" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {resume ? <span className="text-blue-600 underline underline-offset-4">{resume.name}</span> : 'Primary Resume Node Selection'}
                      </p>
                    </div>
                    <input 
                      type="file" 
                      accept=".pdf" 
                      className="hidden" 
                      onChange={(e) => setResume(e.target.files?.[0] || null)}
                      required
                    />
                  </label>
                </div>

                <div className="flex gap-4 mt-8">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="flex-1 py-4 px-4 border border-slate-200 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
                  >
                    Abort
                  </button>
                  <button
                    type="submit"
                    disabled={applying || !resume}
                    className="flex-[2] py-4 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-slate-900/20 cursor-pointer"
                  >
                    {applying ? 'TRANSMITTING...' : 'INITIATE APPLICATION'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
