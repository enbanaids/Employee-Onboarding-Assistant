import { useEffect, useState } from "react";
import { BookOpen, Plus, X } from "lucide-react";
import { createResource, getResources } from "../api.js";

export default function ResourceManager() {
  const [resources,setResources]=useState([]);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("all");
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");
  const [submitError,setSubmitError]=useState("");
  const [saving,setSaving]=useState(false);
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({title:"",category:"Handbook",source:"HR",content:""});

  async function load(){
    setLoading(true);
    try {
      setResources(await getResources());
      setLoadError("");
    } catch {
      setLoadError("Resources could not be loaded. Check that the backend and MongoDB are running.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(()=>{load();},[]);

  const categories=[...new Set(resources.map(resource=>resource.category).filter(Boolean))].sort();
  const filtered=resources.filter(resource=>{
    const matchesCategory=category==="all" || resource.category===category;
    const text=`${resource.title} ${resource.category} ${resource.source} ${resource.content}`.toLowerCase();
    return matchesCategory && text.includes(search.toLowerCase());
  });

  async function submit(e){
    e.preventDefault();
    setSaving(true);
    setSubmitError("");
    try {
      const resource=await createResource(form);
      setResources(old=>[resource,...old]);
      setForm({title:"",category:"Handbook",source:"HR",content:""});
      setOpen(false);
    } catch (error) {
      setSubmitError(error.response?.data?.error || "Could not save this resource. Check your backend connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card resources">
      <div className="panel-heading">
        <div><span className="eyebrow"><BookOpen size={14}/> KNOWLEDGE BASE</span><h2>Onboarding Resources</h2></div>
        <button className="icon-btn" aria-label="Add resource" onClick={()=>{setSubmitError("");setOpen(true);}}><Plus size={18}/></button>
      </div>
      <div className="resource-controls">
        <label className="search"><BookOpen size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search resources..." /></label>
        <label className="sort-control"><span>Category</span>
          <select value={category} onChange={e=>setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(item=><option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div className="resource-grid">
        {filtered.map(r=><div className="resource" key={r._id}><span>{r.category}</span><h4>{r.title}</h4><p>{r.content}</p><small>{r.source}</small></div>)}
      </div>
      {loading && <div className="resource-empty">Loading resources…</div>}
      {!loading && loadError && <div className="resource-empty resource-error" role="alert"><span>{loadError}</span><button type="button" onClick={load}>Retry</button></div>}
      {!loading && !loadError && resources.length===0 && <div className="resource-empty"><strong>Your knowledge base is empty</strong><span>Add handbook pages or onboarding guides to help new employees.</span><button type="button" className="primary" onClick={()=>setOpen(true)}><Plus size={15}/> Add a resource</button></div>}
      {!loading && !loadError && resources.length>0 && filtered.length===0 && <div className="resource-empty">No resources match your search.</div>}
      {open && <div className="modal-backdrop">
        <form className="modal" onSubmit={submit}>
          <div className="modal-head"><h3>Add knowledge resource</h3><button type="button" onClick={()=>setOpen(false)}><X/></button></div>
          <input required placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
          <input placeholder="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/>
          <input placeholder="Source" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}/>
          <textarea required rows="8" placeholder="Paste handbook/onboarding content here..." value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/>
          {submitError && <div className="form-error" role="alert">{submitError}</div>}
          <button className="primary" type="submit" disabled={saving}>{saving?"Saving…":"Add to knowledge base"}</button>
        </form>
      </div>}
    </div>
  );
}
