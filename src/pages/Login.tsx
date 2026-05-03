import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, UserRole } from '../types/index.ts';
import { useToast } from '../components/Toast.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, UserPlus, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface LoginProps {
  setUser: (user: User) => void;
}

export default function Login({ setUser }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.SEEKER);
  const [loading, setLoading] = useState(false);
  
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { email, password, name, role };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Operation failed');

      if (isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        showToast('Login successful', 'success');
        navigate('/dashboard');
      } else {
        showToast('Account created successfully. Please login.', 'success');
        setIsLogin(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[85vh] gap-12 items-center justify-center p-4">
      {/* Brand Side */}
      <div className="flex-1 max-w-lg lg:text-left text-center">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="space-y-6"
        >
          <div className="flex items-center gap-4 lg:justify-start justify-center">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-blue-500/20">J</div>
            <span className="text-3xl font-display font-bold tracking-tight text-slate-900">JobPortal <span className="text-blue-600 underline underline-offset-4 decoration-4">Pro</span></span>
          </div>
          <h1 className="text-6xl font-display font-bold text-slate-900 tracking-tight leading-[1] uppercase">
            Architecting the future of <span className="text-blue-600">work.</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-sm ml-0 lg:ml-1">
            The premium recruitment workspace connecting top-tier talent with leading companies worldwide.
          </p>
          <div className="flex items-center gap-8 pt-4 lg:justify-start justify-center">
            <div className="flex flex-col">
              <span className="text-2xl font-black text-slate-900 italic">4k+</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active users</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black text-slate-900 italic">12ms</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Match speed</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black text-slate-900 italic">99%</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Success rate</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Auth Card */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex-1 w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.06)] border border-slate-100 flex flex-col"
      >
          <div className="mb-8">
            <div className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-2">{isLogin ? 'Login' : 'Register'}</div>
            <h2 className="text-3xl font-black text-slate-900 uppercase leading-none">
              {isLogin ? 'Sign In' : 'Join the Network'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Full Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm font-bold"
                    placeholder="e.g. Alex Hunter"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Email Address</label>
              <input
                type="email"
                required
                className="w-full px-5 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm font-bold placeholder:font-normal"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Password</label>
              <input
                type="password"
                required
                className="w-full px-5 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all text-sm font-bold"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!isLogin && (
              <div className="pt-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1 text-center italic">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.SEEKER)}
                    className={`py-3 px-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                      role === UserRole.SEEKER 
                        ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-sm' 
                        : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    Job Seeker
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.RECRUITER)}
                    className={`py-3 px-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                      role === UserRole.RECRUITER 
                        ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-sm' 
                        : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    Recruiter
                  </button>
                </div>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              disabled={loading}
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl transition-all shadow-2xl shadow-slate-900/10 mt-6 flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-[10px] cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2 italic">Processing... <Zap className="w-4 h-4 animate-pulse fill-white" /></span>
              ) : (
                isLogin ? (
                  <><LogIn className="w-4 h-4" /> Sign In <ArrowRight className="w-3 h-3 ml-auto opacity-40" /></>
                ) : (
                  <><UserPlus className="w-4 h-4" /> Create Account <ArrowRight className="w-3 h-3 ml-auto opacity-40" /></>
                )
              )}
            </motion.button>
          </form>

          <div className="mt-10 pt-6 border-t border-slate-50 text-center flex flex-col items-center gap-4">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] font-black text-slate-400 hover:text-blue-600 transition-colors cursor-pointer uppercase tracking-widest underline decoration-2 underline-offset-4"
            >
              {isLogin ? "Create an Account" : 'Back to Login'}
            </button>
          
          <div className="flex items-center gap-2 text-slate-300">
             <ShieldCheck className="w-3 h-3" />
             <span className="text-[9px] font-bold uppercase tracking-widest">Secure TLS 1.3 Encryption Active</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
