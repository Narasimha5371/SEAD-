
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import { User, UserRole, Project, Assignment, ProjectStatus } from './types';
import { INITIAL_USERS, INITIAL_PROJECTS, DEPARTMENTS } from './constants';
import { HRDashboard, PMDashboard, EmployeeDashboard } from './components/Dashboards';
import ArchitectureView from './components/ArchitectureView';
import { LogIn, Key, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [emailInput, setEmailInput] = useState('');

  // Login Handler (Simulated Auth Logic)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email.toLowerCase() === emailInput.toLowerCase());
    if (user) {
      setCurrentUser(user);
      setActiveView('dashboard');
    } else {
      alert("No user found with that email. Try: hr@startup.com, pm@startup.com, or dev@startup.com");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setEmailInput('');
  };

  // State mutation handlers (Simulated Database Updates)
  const handleAddProject = (p: Partial<Project>) => {
    const project: Project = {
      ...p as any,
      id: `p-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setProjects(prev => [...prev, project]);
  };

  const handleAddUser = (u: Partial<User>) => {
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: u.name || 'New Employee',
      email: u.email || `emp${Date.now()}@startup.com`,
      role: u.role || UserRole.EMPLOYEE,
      department_id: u.department_id || DEPARTMENTS[0].id,
      current_workload: 0,
      skills: u.skills || []
    };
    setUsers(prev => [...prev, newUser]);
  };

  const handleAssign = (userId: string, projectId: string) => {
    const existing = assignments.find(a => a.user_id === userId && a.project_id === projectId);
    if (existing) return;

    const newAssignment: Assignment = {
      id: `a-${Date.now()}`,
      user_id: userId,
      project_id: projectId,
      progress_status: 10,
      weekly_updates: ['Assignment initiated']
    };
    setAssignments(prev => [...prev, newAssignment]);
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, current_workload: u.current_workload + 1 } : u));
  };

  const handleUpdateSkills = (skills: string[]) => {
    if (!currentUser) return;
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, skills } : u));
    setCurrentUser({ ...currentUser, skills });
  };

  const handleUpdateProgress = (projectId: string, update: string) => {
    if (!currentUser) return;
    setAssignments(prev => prev.map(a => 
      (a.user_id === currentUser.id && a.project_id === projectId)
        ? { ...a, progress_status: Math.min(100, a.progress_status + 5), weekly_updates: [...a.weekly_updates, update] }
        : a
    ));
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-slate-200">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-xl shadow-indigo-100">
              <Key className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black tracking-tight mb-2">SmartAlloc Login</h1>
            <p className="text-slate-500 text-sm">Enterprise Resource Intelligence System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">Enterprise Email</label>
              <input 
                type="email" 
                required
                className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="email@startup.com"
                value={emailInput}
                onChange={e => setEmailInput(e.target.value)}
              />
            </div>
            <button 
              type="submit" 
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              <LogIn className="w-5 h-5" />
              Access Dashboard
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100">
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">Demo Credentials</p>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => setEmailInput('hr@startup.com')} className="text-xs bg-slate-50 py-2 rounded-lg hover:bg-slate-100 transition-colors">Admin (hr@startup.com)</button>
              <button onClick={() => setEmailInput('pm@startup.com')} className="text-xs bg-slate-50 py-2 rounded-lg hover:bg-slate-100 transition-colors">Manager (pm@startup.com)</button>
              <button onClick={() => setEmailInput('dev@startup.com')} className="text-xs bg-slate-50 py-2 rounded-lg hover:bg-slate-100 transition-colors">Employee (dev@startup.com)</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout user={currentUser} onLogout={handleLogout} activeView={activeView} setActiveView={setActiveView}>
      {activeView === 'architecture' ? (
        <ArchitectureView />
      ) : (
        <>
          {currentUser.role === UserRole.HR && (
            <HRDashboard 
              projects={projects} 
              users={users} 
              onAddUser={handleAddUser} 
              onAddProject={handleAddProject} 
            />
          )}
          {currentUser.role === UserRole.PM && (
            <PMDashboard 
              user={currentUser} 
              projects={projects} 
              users={users} 
              assignments={assignments} 
              onAssign={handleAssign} 
            />
          )}
          {currentUser.role === UserRole.EMPLOYEE && (
            <EmployeeDashboard 
              user={currentUser} 
              projects={projects} 
              assignments={assignments} 
              onUpdateSkills={handleUpdateSkills}
              onUpdateProgress={handleUpdateProgress}
            />
          )}
        </>
      )}
    </Layout>
  );
};

export default App;
