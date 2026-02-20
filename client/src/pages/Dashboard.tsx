import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Users, PlusCircle, LogOut, HeartPulse } from 'lucide-react';
import api from '../api/axios';
import PatientList from '../components/PatientList';
import AddPatient from '../components/AddPatient';
import ChatInterface from '../components/ChatInterface';

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useState({ name: 'Dr. Smith' }); // Mock user for now

  // Navigation Items
  const navItems = [
    { label: 'Patient Records', path: '/dashboard', icon: Users },
    { label: 'Register Patient', path: '/dashboard/new', icon: PlusCircle },
  ];

  const handleLogout = async () => {
    try {
      await api.get('/auth/logout');
      navigate('/login');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) { 
      // Even if the API fails, we redirect to login
      navigate('/login'); 
    }
  };

  // Helper to determine page title dynamically
  const getPageTitle = () => {
    if (location.pathname === '/dashboard') return 'Patient Overview';
    if (location.pathname === '/dashboard/new') return 'Patient Registration';
    if (location.pathname.includes('/chat/')) return 'AI Clinical Assistant';
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* Sidebar - Dark Modern Theme */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col shadow-2xl z-20 shrink-0 transition-all duration-300">
        
        {/* Brand Header */}
        <div className="p-8 flex items-center gap-3 select-none">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <HeartPulse size={24} className="text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Teraleads<span className="text-blue-400">Dental</span>
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 space-y-2 mt-2 overflow-y-auto">
          <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Clinical Operations</p>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-blue-600 shadow-md shadow-blue-900/40 text-white translate-x-1' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-300 rounded-r-full" />
                )}
                <Icon size={20} className={`transition-colors ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
                <span className="font-medium tracking-wide text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 mt-auto border-t border-slate-800/50 bg-slate-900/50">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-lg bg-slate-800/50 border border-slate-800">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 border-2 border-slate-700 shadow-sm"></div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">Senior Dentist</p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 px-4 py-2.5 rounded-lg transition-all text-sm font-medium group"
          >
            <LogOut size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-50/50">
        
        {/* Header Bar */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-5 flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            {getPageTitle()}
          </h1>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-100 flex items-center gap-2 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              System Online
            </div>
          </div>
        </header>

        {/* Dynamic Content Container - With smooth scrolling */}
        <div className="flex-1 overflow-y-auto p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto min-h-[calc(100vh-8rem)]">
            <Routes>
              <Route path="/" element={<PatientList />} />
              <Route path="/new" element={<AddPatient />} />
              <Route path="/chat/:id" element={<ChatInterface />} />
            </Routes>
          </div>
          
          {/* Footer Copyright */}
          <div className="py-6 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Teraleads Dental System • v1.0.0
          </div>
        </div>
      </main>
    </div>
  );
}