import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.tsx';
import Login from './pages/Login.tsx';
import Dashboard from './pages/Dashboard.tsx';
import RecruiterDashboard from './pages/RecruiterDashboard.tsx';
import { User, UserRole } from './types/index.ts';
import { ToastContainer } from './components/Toast.tsx';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  if (loading) return <div className="h-screen w-screen flex items-center justify-center">Loading...</div>;

  return (
    <Router>
      <ToastContainer>
        <div className="min-h-screen bg-gray-50 text-slate-900 font-sans">
          <Navbar user={user} setUser={setUser} />
          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route 
                path="/login" 
                element={user ? <Navigate to="/dashboard" /> : <Login setUser={setUser} />} 
              />
              <Route 
                path="/dashboard" 
                element={
                  user ? (
                    user.role === UserRole.RECRUITER ? (
                      <RecruiterDashboard user={user} />
                    ) : (
                      <Dashboard user={user} />
                    )
                  ) : (
                    <Navigate to="/login" />
                  )
                } 
              />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </ToastContainer>
    </Router>
  );
}
