import { User, UserRole } from '../types/index.ts';
import { LogOut, Briefcase, User as UserIcon, Bell } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface NavbarProps {
  user: User | null;
  setUser: (user: User | null) => void;
}

export default function Navbar({ user, setUser }: NavbarProps) {
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Recruiter has a fixed sidebar, so we hide the top navbar for them to avoid redundancy
  if (user?.role === UserRole.RECRUITER) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/10">J</div>
          <span className="text-2xl font-black tracking-tight text-slate-900 italic">JobPortal <span className="text-blue-600 underline underline-offset-4 decoration-4">Pro</span></span>
        </Link>

        {user ? (
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-6">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 cursor-pointer transition-colors">Marketplace</span>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 cursor-pointer transition-colors">Career Pathways</span>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 cursor-pointer transition-colors">Nexus Docs</span>
            </div>
            
            <div className="h-8 w-[1px] bg-slate-100 mx-2"></div>

            <div className="flex items-center gap-6">
              <div className="relative cursor-pointer">
                <Bell className="w-5 h-5 text-slate-400" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-white"></span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-black text-slate-900 leading-none mb-1">{user.name}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Seeker Node</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                  <UserIcon className="w-5 h-5" />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className="flex items-center gap-2 p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer"
                title="Disconnect Session"
              >
                <LogOut className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
             <div className="hidden md:block">
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] flex items-center gap-2">
                 <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                 Network Status: Online
               </span>
             </div>
             <div className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest italic shadow-xl shadow-slate-900/10">
               Nexus Auth Active
             </div>
          </div>
        )}
      </div>
    </nav>
  );
}
