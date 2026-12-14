import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowDownUp, ArrowRight, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, Circle, CircleHelp, Clock3, Command, Compass, LayoutDashboard, ListTodo, LogOut, MoreHorizontal, Moon, Pencil, Plus, Search, Settings2, Sparkles, Sun, Tag, Trash2, UserRound, X } from 'lucide-react';
import './style.css';

const starter = [
  { id: 1, title: 'Sketch the homepage layout', category: 'Work', priority: 'High', status: 'In progress', due: '2026-12-13', description: 'Map out the key sections before the design review.' },
  { id: 2, title: 'Pick up groceries for the week', category: 'Personal', priority: 'Medium', status: 'To do', due: '2026-12-14', description: 'Oat milk, greens, and something for dinner.' },
  { id: 3, title: 'Read a chapter before bed', category: 'Personal', priority: 'Low', status: 'Done', due: '2026-12-11', description: 'A little time away from screens.' },
  { id: 4, title: 'Review React component patterns', category: 'Learning', priority: 'Medium', status: 'To do', due: '2026-12-15', description: 'Make a few notes for the next project.' },
];
const get = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
const dateLabel = d => d ? new Date(`${d}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' }) : 'No date';

function App() {
  const [tasks, setTasks] = useState(() => get('daymark.tasks', starter));
  const [profile, setProfile] = useState(() => get('daymark.profile', { name: 'Alex Morgan', email: 'alex@example.com' }));
  const [dark, setDark] = useState(() => get('daymark.dark', false));
  const [page, setPage] = useState('Overview');
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All tasks');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState('Soonest first');
  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState('');
  const searchRef = useRef(null);
  const persistTasks = next => { setTasks(next); localStorage.setItem('daymark.tasks', JSON.stringify(next)); setSaved(true); };
  const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 2300); };
  const completed = tasks.filter(t => t.status === 'Done').length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const categories = ['Work', 'Personal', 'Learning', 'Wellbeing'];
  const shown = useMemo(() => {
    let list = tasks.filter(t => `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(query.toLowerCase()));
    if (filter === 'To do') list = list.filter(t => t.status === 'To do');
    if (filter === 'In progress') list = list.filter(t => t.status === 'In progress');
    if (filter === 'Done') list = list.filter(t => t.status === 'Done');
    if (filter === 'Today') list = list.filter(t => t.due === new Date().toISOString().slice(0, 10));
    if (category !== 'All categories') list = list.filter(t => t.category === category);
    return [...list].sort((a, b) => sort === 'Newest first' ? b.id - a.id : sort === 'Priority' ? ['High','Medium','Low'].indexOf(a.priority) - ['High','Medium','Low'].indexOf(b.priority) : (a.due || '9999').localeCompare(b.due || '9999'));
  }, [tasks, query, filter, category, sort]);
  const openNew = () => setModal({ mode: 'new', title: '', category: 'Work', priority: 'Medium', status: 'To do', due: '', description: '' });
  const saveTask = e => { e.preventDefault(); if (!modal?.title.trim()) return; const next = modal.mode === 'edit' ? tasks.map(t => t.id === modal.id ? { ...modal, title: modal.title.trim() } : t) : [{ ...modal, id: Date.now(), title: modal.title.trim() }, ...tasks]; persistTasks(next); setModal(null); notify(modal.mode === 'edit' ? 'Task updated' : 'Task added to your list'); };
  const toggle = id => persistTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'Done' ? 'To do' : 'Done' } : t));
  const remove = id => { persistTasks(tasks.filter(t => t.id !== id)); notify('Task removed'); };
  const changeStatus = (id, status) => persistTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
  const updateProfile = e => { e.preventDefault(); localStorage.setItem('daymark.profile', JSON.stringify(profile)); notify('Your profile is up to date'); };
  const changeTheme = () => { const n = !dark; setDark(n); localStorage.setItem('daymark.dark', JSON.stringify(n)); };
  const go = p => { setPage(p); setFilter(p === 'Today' ? 'Today' : 'All tasks'); };
  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') { e.preventDefault(); openNew(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); go('Tasks'); setTimeout(() => searchRef.current?.focus(), 0); }
      if (e.key === 'Escape') setModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return <div className={dark ? 'app dark' : 'app'}>
    <aside className="sidebar">
      <button className="brand" onClick={() => go('Overview')}><span className="brand-mark"><Sparkles size={17}/></span><span>daymark<span className="brand-dot">.</span></span></button>
      <div className="space-switch"><div className="space-avatar">A</div><div className="space-copy"><small>YOUR SPACE</small><b>Personal</b></div><ChevronDown size={15}/></div>
      <button className="create-side" onClick={openNew}><Plus size={17}/> New task <kbd>⌘ N</kbd></button>
      <div className="nav-label">YOUR DAY</div>
      <nav>
        {[['Overview',LayoutDashboard],['All tasks',ListTodo],['Today',CalendarDays],['In progress',Activity],['Done',CheckCircle2]].map(([label, Icon]) => <button key={label} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => { go(label === 'All tasks' ? 'Tasks' : label === 'Done' ? 'Done' : label); if (label === 'Done') setFilter('Done'); if (label === 'In progress') setFilter('In progress'); }}><Icon size={17}/><span>{label}</span>{label === 'All tasks' && <i>{tasks.length}</i>}</button>)}
      </nav>
      <div className="nav-label category-heading">CATEGORIES</div>
      <div className="category-list">{categories.map((c, i) => <button key={c} onClick={() => { setCategory(c); go('Tasks'); }}><span className={`cat-dot dot-${i}`}/>{c}<i>{tasks.filter(t => t.category === c).length}</i></button>)}<button className="all-cats" onClick={() => { setCategory('All categories'); go('Tasks'); }}><Tag size={14}/> All categories</button></div>
      <div className="sidebar-spacer"/><div className="side-note"><span className="note-icon"><Sparkles size={15}/></span><b>A little at a time.</b><p>Small steps make space for good things.</p><div className="mini-progress"><span style={{ width: `${progress}%` }}/></div><small>{completed} of {tasks.length} tasks complete</small></div>
      <button className="theme-switch" onClick={changeTheme}>{dark ? <Sun size={17}/> : <Moon size={17}/>}<span>{dark ? 'Light appearance' : 'Dark appearance'}</span><span className={`switch ${dark ? 'on' : ''}`}><i/></span></button>
      <button className="user-card" onClick={() => go('Profile')}><span className="user-avatar">{(profile.name || 'A')[0].toUpperCase()}</span><span><b>{profile.name || 'Your name'}</b><small>Personal space</small></span><MoreHorizontal size={17}/></button>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb"><span>Workspace</span><span className="slash">/</span><b>{page}</b></div><div className="top-actions"><span className="save-state"><i className={saved ? '' : 'saving'}/>{saved ? 'All changes saved' : 'Saving changes'}</span><button className="icon-button" aria-label="Notifications" onClick={() => notify('You’re all caught up')}><Bell size={17}/><i className="bell-dot"/></button><button className="top-avatar" onClick={() => go('Profile')}>{(profile.name || 'A')[0].toUpperCase()}</button></div></header>
      <div className="content">
        {page === 'Overview' && <>
          <div className="welcome-row"><div><div className="eyebrow"><span/> A FRESH LOOK AT YOUR DAY</div><h1>Make room for<br/><em>what matters.</em></h1><p className="lead">A little clarity goes a long way. Here’s your day, at a glance.</p></div><button className="primary" onClick={openNew}><Plus size={17}/> Create a task <span className="button-arrow">↗</span></button></div>
          <section className="stats-grid"><Stat icon={ListTodo} label="All tasks" value={tasks.length} note="Everything on your list" color="violet"/><Stat icon={CheckCircle2} label="Completed" value={completed} note="Nicely taken care of" color="green"/><Stat icon={Clock3} label="In the works" value={tasks.filter(t=>t.status !== 'Done').length} note="Moving at your pace" color="amber"/><Stat icon={Activity} label="Your progress" value={`${progress}%`} note="One step at a time" color="rose"/></section>
          <div className="overview-grid"><section className="panel progress-panel"><div className="panel-head"><div><span className="eyebrow">KEEP YOUR RHYTHM</span><h2>A good day, in progress.</h2></div><span className="progress-ring" style={{'--pct': `${progress}%`}}><b>{progress}<small>%</small></b></span></div><div className="progress-track"><span style={{width:`${progress}%`}}/></div><div className="progress-meta"><span>{completed} finished</span><span>{pending} still on your list</span></div><div className="panel-rule"/><p className="gentle-note"><Sparkles size={16}/> Consistency beats a perfect plan.</p></section>
            <section className="panel category-panel"><div className="section-top"><div><span className="eyebrow">WHERE IT GOES</span><h2>By category</h2></div><button className="text-link" onClick={()=>{setCategory('All categories');go('Tasks')}}>See tasks <ArrowRight size={14}/></button></div><div className="category-bars">{categories.filter(c=>tasks.some(t=>t.category===c)).map((c,i)=>{const n=tasks.filter(t=>t.category===c).length;return <div className="category-row" key={c}><span className={`cat-dot dot-${i}`}/><span>{c}</span><div className="tiny-track"><i style={{width:`${tasks.length ? n/tasks.length*100 : 0}%`}}/></div><b>{n}</b></div>})}{!tasks.length&&<p className="empty-small">Add a task to see your categories.</p>}</div></section></div>
          <section className="panel recent-panel"><div className="section-top"><div><span className="eyebrow">JUST ADDED</span><h2>Pick up where you left off</h2></div><button className="text-link" onClick={()=>go('Tasks')}>All tasks <ArrowRight size={14}/></button></div><TaskRows tasks={tasks.slice(0,3)} onToggle={toggle} onEdit={t=>setModal({...t,mode:'edit'})} onRemove={remove} onStatus={changeStatus}/></section>
        </>}
        {(page === 'Tasks' || ['Done','Today','In progress'].includes(page)) && <>
          <PageHeading eyebrow="YOUR PERSONAL SPACE" title={page === 'Tasks' ? 'All tasks' : page} subtitle="Make a little progress, one thing at a time." action={<button className="primary" onClick={openNew}><Plus size={17}/> Create a task</button>}/>
          <section className="stats-strip"><span><b>{tasks.length}</b> total</span><i/><span><b>{pending}</b> to do</span><i/><span><b>{completed}</b> done</span><i/><span><b>{progress}%</b> complete</span></section>
          <section className="panel tasks-panel"><div className="section-top task-section-head"><div><span className="eyebrow">THE LIST</span><h2>Your tasks <span className="count-pill">{shown.length}</span></h2></div><button className="subtle-button" onClick={openNew}><Plus size={16}/> Add task</button></div><div className="toolbar"><label className="searchbox"><Search size={16}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find something…"/><kbd>⌘ K</kbd></label><label className="selectbox"><Tag size={15}/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={13}/></label><label className="selectbox"><ArrowDownUp size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option>Soonest first</option><option>Newest first</option><option>Priority</option></select><ChevronDown size={13}/></label></div><div className="filter-tabs">{['All tasks','To do','In progress','Done'].map(f=><button key={f} onClick={()=>{setFilter(f);setPage('Tasks')}} className={(filter===f?'selected':'')}>{f}<span>{f==='All tasks'?tasks.length:tasks.filter(t=>t.status===f).length}</span></button>)}</div><TaskRows tasks={shown} onToggle={toggle} onEdit={t=>setModal({...t,mode:'edit'})} onRemove={remove} onStatus={changeStatus}/></section>
        </>}
        {page === 'Profile' && <><PageHeading eyebrow="A FEW DETAILS" title="Your profile" subtitle="Make this space feel a little more like yours."/><section className="panel profile-panel"><div className="profile-banner"><span className="profile-avatar">{(profile.name||'A')[0].toUpperCase()}</span></div><form onSubmit={updateProfile} className="profile-form"><div className="profile-intro"><span className="eyebrow">PERSONAL INFORMATION</span><h2>Nice to meet you.</h2><p>Your details stay on this device.</p></div><label>Your name<input required value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} placeholder="Your name"/></label><label>Email address<input type="email" value={profile.email} onChange={e=>setProfile({...profile,email:e.target.value})} placeholder="you@example.com"/></label><div className="form-actions"><button type="button" className="outline-button" onClick={()=>setProfile(get('daymark.profile',{name:'Alex Morgan',email:'alex@example.com'}))}>Discard</button><button className="primary" type="submit"><Check size={16}/> Save changes</button></div></form></section></>}
      </div>
    </main>
    {modal && modal.mode !== 'category' && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(null)}><form className="modal" onSubmit={saveTask}><div className="modal-heading"><div><span className="eyebrow">A MOMENT FOR WHAT MATTERS</span><h2>{modal.mode==='edit'?'Edit this task':'A new task'}</h2></div><button type="button" className="icon-button" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button></div><label className="field-label">What needs doing?<input autoFocus required maxLength="100" value={modal.title} onChange={e=>setModal({...modal,title:e.target.value})} placeholder="e.g. Send the project update"/></label><div className="field-grid"><label className="field-label">Category<select value={modal.category} onChange={e=>setModal({...modal,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Priority<select value={modal.priority} onChange={e=>setModal({...modal,priority:e.target.value})}>{['Low','Medium','High'].map(c=><option key={c}>{c}</option>)}</select></label></div><div className="field-grid"><label className="field-label">Due date<input type="date" value={modal.due} onChange={e=>setModal({...modal,due:e.target.value})}/></label><label className="field-label">Status<select value={modal.status} onChange={e=>setModal({...modal,status:e.target.value})}>{['To do','In progress','Done'].map(c=><option key={c}>{c}</option>)}</select></label></div><label className="field-label">A note <span className="optional">· optional</span><textarea rows="3" maxLength="300" value={modal.description} onChange={e=>setModal({...modal,description:e.target.value})} placeholder="A few details to help future you…"/></label><div className="modal-actions"><button type="button" className="outline-button" onClick={()=>setModal(null)}>Cancel</button><button type="submit" className="primary"><Plus size={16}/>{modal.mode==='edit'?'Save task':'Add to my list'}</button></div></form></div>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}
function Stat({icon:Icon,label,value,note,color}) { return <article className="stat-card"><div className={`stat-icon ${color}`}><Icon size={18}/></div><div className="stat-label">{label}</div><b className="stat-value">{value}</b><small>{note}</small></article>; }
function PageHeading({eyebrow,title,subtitle,action}) { return <div className="page-heading"><div><div className="eyebrow"><span/> {eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>; }
function TaskRows({tasks,onToggle,onEdit,onRemove,onStatus}) { if (!tasks.length) return <div className="empty-state"><span className="empty-icon"><CircleHelp size={20}/></span><b>A little breathing room.</b><p>No tasks here right now. Add one whenever you’re ready.</p></div>; return <div className="task-list">{tasks.map(t=><article className={`task-row ${t.status==='Done'?'is-done':''}`} key={t.id}><button className="check-task" onClick={()=>onToggle(t.id)} aria-label={t.status==='Done'?'Mark incomplete':'Mark complete'}>{t.status==='Done'?<Check size={14}/>:<span/>}</button><div className="task-copy"><b>{t.title}</b><p>{t.description||'No note added.'}</p><div className="task-meta"><span className={`task-category ${t.category.toLowerCase()}`}>{t.category}</span><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority} priority</span><span className="due-date"><CalendarDays size={12}/>{dateLabel(t.due)}</span></div></div><select className={`status-select ${t.status.toLowerCase().replace(' ','-')}`} aria-label="Task status" value={t.status} onChange={e=>onStatus(t.id,e.target.value)}><option>To do</option><option>In progress</option><option>Done</option></select><div className="row-actions"><button onClick={()=>onEdit(t)} aria-label="Edit task"><Pencil size={15}/></button><button onClick={()=>onRemove(t.id)} aria-label="Delete task"><Trash2 size={15}/></button></div></article>)}</div>; }

createRoot(document.getElementById('root')).render(<App/>);
