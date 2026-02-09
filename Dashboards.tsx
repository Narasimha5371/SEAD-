
import React, { useState, useEffect } from 'react';
import { User, UserRole, Project, Department, Assignment, ProjectStatus } from '../types';
import { DEPARTMENTS, INITIAL_USERS } from '../constants';
import { AIService } from '../services/aiService';
import { 
  Users, Briefcase, Plus, Search, Star, 
  CheckCircle2, Clock, AlertCircle, ChevronRight,
  TrendingUp, Sparkles, UserPlus, AlertTriangle, Calendar, X
} from 'lucide-react';

// --- HELPERS ---
const getDeadlineStatus = (deadlineStr: string) => {
  const deadline = new Date(deadlineStr);
  const now = new Date();
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: 'Overdue', color: 'text-red-600 bg-red-50 border-red-100', icon: AlertCircle, urgent: true };
  } else if (diffDays <= 7) {
    return { label: `Due in ${diffDays}d`, color: 'text-amber-600 bg-amber-50 border-amber-100', icon: AlertTriangle, urgent: true };
  } else {
    return { label: `Due ${deadline.toLocaleDateString()}`, color: 'text-slate-500 bg-slate-50 border-slate-100', icon: Calendar, urgent: false };
  }
};

// --- HR DASHBOARD ---
export const HRDashboard: React.FC<{ 
  projects: Project[]; 
  users: User[]; 
  onAddUser: (user: Partial<User>) => void;
  onAddProject: (project: Partial<Project>) => void;
}> = ({ projects, users, onAddUser, onAddProject }) => {
  const [newProject, setNewProject] = useState<Partial<Project>>({
    title: '', description: '', required_skills: [], assigned_department_id: ''
  });
  const [isSuggesting, setIsSuggesting] = useState(false);
  
  // New User State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState<Partial<User>>({
    name: '', email: '', role: UserRole.EMPLOYEE, department_id: DEPARTMENTS[0].id, skills: []
  });
  const [skillInput, setSkillInput] = useState('');

  const handleSuggestDept = async () => {
    if (!newProject.title || !newProject.description) return;
    setIsSuggesting(true);
    const deptId = await AIService.recommendDepartment(newProject, DEPARTMENTS);
    setNewProject(prev => ({ ...prev, assigned_department_id: deptId }));
    setIsSuggesting(false);
  };

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.email) return;
    onAddUser(newEmployee);
    setIsAddUserOpen(false);
    setNewEmployee({ name: '', email: '', role: UserRole.EMPLOYEE, department_id: DEPARTMENTS[0].id, skills: [] });
    setSkillInput('');
  };

  const addSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && skillInput) {
      setNewEmployee(prev => ({ ...prev, skills: [...(prev.skills || []), skillInput] }));
      setSkillInput('');
    }
  };

  const overdueCount = projects.filter(p => new Date(p.deadline) < new Date()).length;

  return (
    <div className="space-y-8 relative">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600"><Users /></div>
          <div><p className="text-sm text-slate-500">Total Employees</p><p className="text-2xl font-bold">{users.length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600"><Briefcase /></div>
          <div><p className="text-sm text-slate-500">Active Projects</p><p className="text-2xl font-bold">{projects.length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-xl text-red-600"><AlertCircle /></div>
          <div><p className="text-sm text-slate-500">Overdue Items</p><p className="text-2xl font-bold">{overdueCount}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600"><Star /></div>
          <div><p className="text-sm text-slate-500">System Usage</p><p className="text-2xl font-bold">94%</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create Project Form */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Create New Project</h3>
            <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">Step 1: Planning</div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Project Title</label>
              <input 
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                placeholder="e.g. Next-Gen Mobile App"
                value={newProject.title}
                onChange={e => setNewProject({...newProject, title: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea 
                className="w-full px-4 py-2 border rounded-xl h-24 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                placeholder="Core objectives and scope..."
                value={newProject.description}
                onChange={e => setNewProject({...newProject, description: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Assigned Department</label>
              <div className="flex gap-2">
                <select 
                  className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newProject.assigned_department_id || ''}
                  onChange={e => setNewProject({...newProject, assigned_department_id: e.target.value})}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button 
                  onClick={handleSuggestDept}
                  disabled={isSuggesting}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 flex items-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {isSuggesting ? 'Analyzing...' : 'Auto-Suggest'}
                </button>
              </div>
            </div>
            <button 
              onClick={() => {
                onAddProject({...newProject, deadline: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], status: ProjectStatus.PLANNING, required_skills: ['React']});
                setNewProject({title: '', description: '', required_skills: [], assigned_department_id: ''});
              }}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Initialize Project
            </button>
          </div>
        </div>

        {/* User Management */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Manage Workforce</h3>
            <button 
              onClick={() => setIsAddUserOpen(true)}
              className="text-indigo-600 text-sm font-semibold flex items-center gap-1 hover:underline bg-indigo-50 px-3 py-1.5 rounded-lg"
            >
              <UserPlus className="w-4 h-4" /> Add Employee
            </button>
          </div>
          <div className="flex-1 overflow-auto space-y-3 max-h-[400px]">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.role} • {DEPARTMENTS.find(d => d.id === u.department_id)?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${u.current_workload >= 2 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    Workload: {u.current_workload}/2
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Onboard New Talent</h3>
              <button onClick={() => setIsAddUserOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input 
                  className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" 
                  placeholder="e.g. John Doe"
                  value={newEmployee.name}
                  onChange={e => setNewEmployee({ ...newEmployee, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <input 
                  className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" 
                  placeholder="e.g. john@startup.com"
                  value={newEmployee.email}
                  onChange={e => setNewEmployee({ ...newEmployee, email: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Role</label>
                  <select 
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newEmployee.role}
                    onChange={e => setNewEmployee({ ...newEmployee, role: e.target.value as UserRole })}
                  >
                    {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <select 
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newEmployee.department_id}
                    onChange={e => setNewEmployee({ ...newEmployee, department_id: e.target.value })}
                  >
                    {DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Skills (Press Enter)</label>
                <div className="border rounded-xl p-2 focus-within:ring-2 focus-within:ring-indigo-500 flex flex-wrap gap-2 min-h-[50px]">
                  {newEmployee.skills?.map(s => (
                    <span key={s} className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-lg flex items-center gap-1">
                      {s}
                      <button onClick={() => setNewEmployee(p => ({...p, skills: p.skills?.filter(sk => sk !== s)}))} className="hover:text-indigo-900"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                  <input 
                    className="flex-1 outline-none text-sm min-w-[100px]"
                    placeholder="Type skill & enter..."
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={addSkill}
                  />
                </div>
              </div>
              <button 
                onClick={handleAddEmployee}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold mt-4 hover:bg-indigo-700 transition-colors"
              >
                Upload Employee Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- PM DASHBOARD ---
export const PMDashboard: React.FC<{ 
  user: User; 
  projects: Project[]; 
  users: User[];
  assignments: Assignment[];
  onAssign: (userId: string, projectId: string) => void;
}> = ({ user, projects, users, assignments, onAssign }) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isFinding, setIsFinding] = useState(false);

  const myDeptProjects = projects.filter(p => p.assigned_department_id === user.department_id);

  const handleFindTeam = async (project: Project) => {
    setSelectedProject(project);
    setIsFinding(true);
    const recs = await AIService.recommendEmployees(project, users);
    setRecommendations(recs);
    setIsFinding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Department Oversight</h2>
        <div className="flex gap-2">
          <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
            {DEPARTMENTS.find(d => d.id === user.department_id)?.name}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {myDeptProjects.map(p => {
          const deadlineInfo = getDeadlineStatus(p.deadline);
          return (
            <div key={p.id} className={`bg-white p-6 rounded-2xl border shadow-sm group transition-all relative overflow-hidden ${deadlineInfo.urgent ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-200 hover:border-indigo-300'}`}>
              {deadlineInfo.urgent && (
                <div className="absolute top-0 right-0 p-1 bg-amber-400">
                  <AlertTriangle className="w-3 h-3 text-white" />
                </div>
              )}
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold group-hover:text-indigo-600 transition-colors">{p.title}</h3>
                <span className="text-xs bg-slate-100 px-2 py-1 rounded-lg text-slate-600">{p.status}</span>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                 <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-bold uppercase tracking-tight ${deadlineInfo.color}`}>
                   <deadlineInfo.icon className="w-3 h-3" />
                   {deadlineInfo.label}
                 </div>
              </div>

              <p className="text-sm text-slate-500 mb-6 line-clamp-2">{p.description}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex -space-x-2">
                  {assignments.filter(a => a.project_id === p.id).map(a => (
                     <div key={a.id} className="w-8 h-8 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">
                      {users.find(u => u.id === a.user_id)?.name.charAt(0)}
                     </div>
                  ))}
                </div>
                <button 
                  onClick={() => handleFindTeam(p)}
                  className="flex items-center gap-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Find Best Team
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommendation Modal-like section */}
      {selectedProject && (
        <div className="mt-8 bg-slate-900 text-white rounded-3xl p-8 shadow-2xl animate-in slide-in-from-bottom duration-500">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="text-indigo-400" />
                AI Team Matching for: {selectedProject.title}
              </h3>
              <p className="text-slate-400 text-sm">Identifying top 3 suitable candidates based on skills and availability.</p>
            </div>
            <button onClick={() => setSelectedProject(null)} className="text-slate-400 hover:text-white">Close</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isFinding ? (
              <div className="col-span-3 py-12 text-center text-slate-400 animate-pulse">Running Neural Matching Algorithm...</div>
            ) : recommendations.length > 0 ? (
              recommendations.map(rec => {
                const candidate = users.find(u => u.id === rec.userId);
                if (!candidate) return null;
                const isAssigned = assignments.some(a => a.project_id === selectedProject.id && a.user_id === candidate.id);
                return (
                  <div key={rec.userId} className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xl">
                        {candidate.name.charAt(0)}
                      </div>
                      <div className="text-right">
                        <p className="text-indigo-400 font-bold text-lg">{(rec.score * 100).toFixed(0)}%</p>
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Fit Score</p>
                      </div>
                    </div>
                    <p className="font-bold text-lg mb-1">{candidate.name}</p>
                    <p className="text-xs text-slate-400 mb-3">{candidate.skills.slice(0, 3).join(", ")}</p>
                    <p className="text-xs text-slate-300 italic mb-6">"{rec.reasoning}"</p>
                    <button 
                      onClick={() => onAssign(candidate.id, selectedProject.id)}
                      disabled={isAssigned}
                      className={`mt-auto w-full py-2 rounded-xl font-bold transition-all ${
                        isAssigned 
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-default' 
                        : 'bg-white text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      {isAssigned ? 'Assigned ✓' : 'Add to Team'}
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="col-span-3 text-center py-8 text-slate-500">No available matches found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- EMPLOYEE DASHBOARD ---
export const EmployeeDashboard: React.FC<{ 
  user: User; 
  projects: Project[]; 
  assignments: Assignment[];
  onUpdateSkills: (skills: string[]) => void;
  onUpdateProgress: (projectId: string, update: string) => void;
}> = ({ user, projects, assignments, onUpdateSkills, onUpdateProgress }) => {
  const [skillInput, setSkillInput] = useState("");
  const myAssignments = assignments.filter(a => a.user_id === user.id);
  const myProjects = projects.filter(p => myAssignments.some(a => a.project_id === p.id));

  const addSkill = () => {
    if (!skillInput || user.skills.includes(skillInput)) return;
    onUpdateSkills([...user.skills, skillInput]);
    setSkillInput("");
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile / Skills */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-xl shadow-indigo-100">
              {user.name.charAt(0)}
            </div>
            <h3 className="text-xl font-bold">{user.name}</h3>
            <p className="text-slate-500 text-sm">Level 4 Software Engineer</p>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">My Skills Profile</label>
              <div className="flex flex-wrap gap-2 mb-4">
                {user.skills.map(s => (
                  <span key={s} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold flex items-center gap-1">
                    {s}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input 
                  className="flex-1 px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  placeholder="Add skill..." 
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSkill()}
                />
                <button onClick={addSkill} className="p-2 bg-indigo-600 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Projects */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Clock className="text-amber-500" />
            Active Assignments
          </h3>
          {myProjects.length === 0 ? (
            <div className="p-12 text-center bg-slate-100 rounded-3xl text-slate-500 font-medium">
              You currently have no active project assignments.
            </div>
          ) : (
            myProjects.map(p => {
              const assignment = myAssignments.find(a => a.project_id === p.id);
              const deadlineInfo = getDeadlineStatus(p.deadline);
              return (
                <div key={p.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-lg">{p.title}</h4>
                      <p className={`text-xs flex items-center gap-1 font-medium ${deadlineInfo.urgent ? 'text-amber-600' : 'text-slate-500'}`}>
                        <deadlineInfo.icon className="w-3 h-3" />
                        Deadline: {deadlineInfo.label}
                      </p>
                    </div>
                    <div className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-bold">
                      {assignment?.progress_status}% Done
                    </div>
                  </div>
                  
                  <div className="w-full bg-slate-100 h-2 rounded-full mb-6">
                    <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${assignment?.progress_status}%` }}></div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Post Weekly Progress Update</label>
                    <div className="flex gap-3">
                      <input 
                        className="flex-1 px-4 py-2 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="What did you achieve this week?"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            onUpdateProgress(p.id, (e.target as HTMLInputElement).value);
                            (e.target as HTMLInputElement).value = '';
                          }
                        }}
                      />
                      <button className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold">Submit</button>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Recent Activity</p>
                      {assignment?.weekly_updates.slice(-2).map((u, i) => (
                        <p key={i} className="text-xs text-slate-600 border-l-2 border-indigo-200 pl-3 py-1">{u}</p>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
