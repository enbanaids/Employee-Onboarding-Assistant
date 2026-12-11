import { useEffect, useMemo, useState } from "react";
import { Users, CheckCircle2, Clock3, Search, UserPlus, LayoutDashboard, BookOpen, AlertCircle, RefreshCw, ArrowUpDown } from "lucide-react";
import { createEmployee, getEmployees, updateTask } from "./api.js";
import EmployeeCard from "./components/EmployeeCard.jsx";
import AIChat from "./components/AIChat.jsx";
import ResourceManager from "./components/ResourceManager.jsx";

function getProgress(employee) {
  const tasks = employee.tasks || [];
  return tasks.length ? Math.round(tasks.filter(task => task.completed).length / tasks.length * 100) : 0;
}

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [employees,setEmployees]=useState([]);
  const [search,setSearch]=useState("");
  const [employeeFilter,setEmployeeFilter]=useState("all");
  const [sortBy,setSortBy]=useState("recent");
  const [loadError,setLoadError]=useState("");
  const [toast,setToast]=useState(null);
  const [savingEmployee,setSavingEmployee]=useState(false);
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({name:"",email:"",department:"Engineering",role:"Employee"});

  async function load(){
    try {
      setEmployees(await getEmployees());
      setLoadError("");
    } catch (error) {
      setLoadError("Could not load employee data. Make sure the backend and MongoDB are running, then retry.");
      throw error;
    }
  }
  useEffect(()=>{load().catch(console.error)},[]);
  useEffect(()=>{
    if (!toast) return undefined;
    const timer=window.setTimeout(()=>setToast(null),3500);
    return ()=>window.clearTimeout(timer);
  },[toast]);

  const stats=useMemo(()=>{
    const total=employees.reduce((n,e)=>n+(e.tasks || []).length,0);
    const done=employees.reduce((n,e)=>n+(e.tasks || []).filter(t=>t.completed).length,0);
    return {employees:employees.length,total,done,pct:total?Math.round(done/total*100):0};
  },[employees]);

  const filterCounts={
    all:employees.length,
    inProgress:employees.filter(e=>getProgress(e)<100).length,
    completed:employees.filter(e=>getProgress(e)===100).length
  };
  const filtered=employees
    .filter(e=>`${e.name} ${e.email} ${e.department} ${e.role}`.toLowerCase().includes(search.toLowerCase()))
    .filter(e=>employeeFilter==="all" || (employeeFilter==="completed" ? getProgress(e)===100 : getProgress(e)<100))
    .sort((a,b)=>{
      if(sortBy==="name") return a.name.localeCompare(b.name);
      if(sortBy==="progress-high") return getProgress(b)-getProgress(a);
      if(sortBy==="progress-low") return getProgress(a)-getProgress(b);
      return new Date(b.createdAt || 0)-new Date(a.createdAt || 0);
    });
  const pageDetails = {
    dashboard: {
      eyebrow: "PEOPLE OPERATIONS",
      title: "Employee onboarding",
      description: "Manage progress, checklists and onboarding knowledge in one place."
    },
    employees: {
      eyebrow: "PEOPLE DIRECTORY",
      title: "Employees",
      description: "View employees and their onboarding plans."
    },
    checklists: {
      eyebrow: "ONBOARDING",
      title: "Checklists",
      description: "Track each employee's onboarding tasks and completion progress."
    },
    resources: {
      eyebrow: "KNOWLEDGE BASE",
      title: "Resources",
      description: "Manage handbook content and onboarding guides."
    }
  }[activePage];

  async function toggle(id,taskId,completed){
    try {
      const updated=await updateTask(id,taskId,completed);
      setEmployees(old=>old.map(e=>e._id===id?updated:e));
      setToast({message:completed?"Task completed!":"Task marked as incomplete.",type:"success"});
    } catch {
      setToast({message:"Couldn't update this task. Check your backend connection and try again.",type:"error"});
    }
  }

  async function addEmployee(e){
    e.preventDefault();
    setSavingEmployee(true);
    try {
      const employee=await createEmployee(form);
      setEmployees(old=>[employee,...old]);
      setEmployeeFilter("all");
      setShowForm(false);
      setForm({name:"",email:"",department:"Engineering",role:"Employee"});
      setToast({message:`Onboarding plan created for ${employee.name}.`,type:"success"});
    } catch {
      setToast({message:"Couldn't create the employee. Check your backend connection and try again.",type:"error"});
    } finally {
      setSavingEmployee(false);
    }
  }

  const employeeControls = <>
    <div className="filter-tabs" role="group" aria-label="Filter employees by onboarding status">
      <button type="button" className={employeeFilter==="all"?"selected":""} onClick={()=>setEmployeeFilter("all")}>All <span>{filterCounts.all}</span></button>
      <button type="button" className={employeeFilter==="inProgress"?"selected":""} onClick={()=>setEmployeeFilter("inProgress")}>In progress <span>{filterCounts.inProgress}</span></button>
      <button type="button" className={employeeFilter==="completed"?"selected":""} onClick={()=>setEmployeeFilter("completed")}>Completed <span>{filterCounts.completed}</span></button>
    </div>
    <div className="employee-tools">
      <label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search employees..." /></label>
      <label className="sort-control"><ArrowUpDown size={15}/><span className="sr-only">Sort employees</span>
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
          <option value="recent">Recently added</option>
          <option value="name">Name A–Z</option>
          <option value="progress-high">Most progress</option>
          <option value="progress-low">Least progress</option>
        </select>
      </label>
    </div>
  </>;

  function renderEmptyEmployees() {
    if (loadError) return <div className="empty empty-error"><AlertCircle size={22}/><strong>Employee data is unavailable</strong><span>Start the backend and MongoDB to view employee onboarding plans.</span></div>;
    if (employees.length===0) return <div className="empty empty-first"><Users size={25}/><strong>Your onboarding dashboard is ready</strong><span>Add your first employee to create a personalized onboarding checklist.</span><button type="button" className="primary" onClick={()=>setShowForm(true)}><UserPlus size={16}/> Add your first employee</button></div>;
    return <div className="empty">No employees match these filters. Try changing your search or status.</div>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">O</div><div><strong>OnboardAI</strong><small>People operations</small></div></div>
        <nav aria-label="Main navigation">
          <button type="button" className={activePage==="dashboard"?"active":""} aria-current={activePage==="dashboard"?"page":undefined} onClick={()=>setActivePage("dashboard")}><LayoutDashboard size={18}/> Dashboard</button>
          <button type="button" className={activePage==="employees"?"active":""} aria-current={activePage==="employees"?"page":undefined} onClick={()=>setActivePage("employees")}><Users size={18}/> Employees</button>
          <button type="button" className={activePage==="checklists"?"active":""} aria-current={activePage==="checklists"?"page":undefined} onClick={()=>setActivePage("checklists")}><CheckCircle2 size={18}/> Checklists</button>
          <button type="button" className={activePage==="resources"?"active":""} aria-current={activePage==="resources"?"page":undefined} onClick={()=>setActivePage("resources")}><BookOpen size={18}/> Resources</button>
        </nav>
        <div className="side-note"><strong>AI-powered onboarding</strong><p>Search your company handbook and onboarding guides with RAG.</p></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><span className="eyebrow">{pageDetails.eyebrow}</span><h1>{pageDetails.title}</h1><p className="muted">{pageDetails.description}</p></div>
          {(activePage==="dashboard" || activePage==="employees") && <button className="primary" onClick={()=>setShowForm(true)}><UserPlus size={18}/> Add employee</button>}
        </header>
        {loadError && <div className="connection-banner" role="alert"><AlertCircle size={17}/><span>{loadError}</span><button type="button" onClick={()=>load().catch(console.error)}><RefreshCw size={14}/> Retry</button></div>}

        {activePage==="dashboard" && <>
          <section className="stats">
            <button type="button" className="stat stat-button" onClick={()=>{setActivePage("employees");setEmployeeFilter("all");}}><Users/><div><span>Employees <small>View all</small></span><strong>{stats.employees}</strong></div></button>
            <button type="button" className="stat stat-button" onClick={()=>{setActivePage("checklists");setEmployeeFilter("all");}}><CheckCircle2/><div><span>Tasks completed <small>Review checklists</small></span><strong>{stats.done}/{stats.total}</strong></div></button>
            <button type="button" className="stat stat-button" onClick={()=>{setActivePage("checklists");setEmployeeFilter("inProgress");}}><Clock3/><div><span>Overall progress <small>View in-progress</small></span><strong>{stats.pct}%</strong></div></button>
          </section>

          <div className="grid-layout">
            <section>
              <div className="section-head"><div><h2>Onboarding progress</h2><p className="muted">Click a task to update its status.</p></div>
              </div>
              <div className="employee-controls">{employeeControls}</div>
              <div className="employee-grid">{filtered.map(e=><EmployeeCard key={e._id} employee={e} onToggle={toggle}/>)}</div>
              {!filtered.length && renderEmptyEmployees()}
            </section>
            <AIChat/>
          </div>
          <ResourceManager/>
        </>}

        {(activePage==="employees" || activePage==="checklists") && <section className="page-section">
          <div className="section-head">
            <div><h2>{activePage==="employees"?"Employee onboarding plans":"Employee checklists"}</h2><p className="muted">{activePage==="employees"?"Select an employee's tasks to update their onboarding progress.":"Click a task to mark it complete or incomplete."}</p></div>
          </div>
          <div className="employee-controls">{employeeControls}</div>
          <div className="employee-grid">{filtered.map(e=><EmployeeCard key={e._id} employee={e} onToggle={toggle}/>)}</div>
          {!filtered.length && renderEmptyEmployees()}
        </section>}

        {activePage==="resources" && <ResourceManager/>}

        {showForm && <div className="modal-backdrop">
          <form className="modal" onSubmit={addEmployee}>
            <div className="modal-head"><h3>Add employee</h3><button type="button" onClick={()=>setShowForm(false)}>×</button></div>
            <input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
            <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            <input placeholder="Department" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}/>
            <input placeholder="Role" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}/>
            <button className="primary" type="submit" disabled={savingEmployee}>{savingEmployee?"Creating plan…":"Create onboarding plan"}</button>
          </form>
        </div>}
        {toast && <div className={`toast ${toast.type}`} role={toast.type==="error"?"alert":"status"}><span>{toast.message}</span><button type="button" aria-label="Dismiss notification" onClick={()=>setToast(null)}>×</button></div>}
      </main>
    </div>
  );
}
