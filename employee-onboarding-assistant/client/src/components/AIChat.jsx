import { useEffect, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { askAI, getSuggestions } from "../api.js";

export default function AIChat() {
  const [question,setQuestion] = useState("");
  const [messages,setMessages] = useState([
    {role:"assistant", text:"Hi! I’m your onboarding assistant. Ask me about policies, IT setup, security training, benefits, or your first-day checklist."}
  ]);
  const [suggestions,setSuggestions] = useState([]);
  const [loading,setLoading] = useState(false);

  useEffect(()=>{ getSuggestions().then(setSuggestions).catch(()=>{}); },[]);

  async function submit(e) {
    e?.preventDefault();
    const q=question.trim();
    if(!q || loading) return;
    setMessages(m=>[...m,{role:"user",text:q}]);
    setQuestion("");
    setLoading(true);
    try {
      const result=await askAI(q);
      setMessages(m=>[...m,{role:"assistant",text:result.answer,sources:result.sources}]);
    } catch {
      setMessages(m=>[...m,{role:"assistant",text:"Sorry, I couldn't reach the assistant. Check that the backend, MongoDB and Redis are running."}]);
    } finally { setLoading(false); }
  }

  return (
    <div className="card ai-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow"><Sparkles size={14}/> RAG ASSISTANT</span>
          <h2>Ask OnboardAI</h2>
        </div>
        <Bot size={28}/>
      </div>
      <div className="chat-window">
        {messages.map((m,i)=>(
          <div className={`message ${m.role}`} key={i}>
            <div className="message-icon">{m.role==="assistant" ? <Bot size={16}/> : <User size={16}/>}</div>
            <div>
              <div>{m.text}</div>
              {m.sources?.length>0 && (
                <div className="sources">
                  {m.sources.map(s=><span key={s.id}>Source: {s.title}</span>)}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="message assistant"><div className="message-icon"><Bot size={16}/></div><div>Searching the knowledge base…</div></div>}
      </div>
      <div className="suggestions">
        {suggestions.map(s=><button key={s} onClick={()=>setQuestion(s)}>{s}</button>)}
      </div>
      <form className="chat-form" onSubmit={submit}>
        <input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask an onboarding question..." />
        <button aria-label="Send"><Send size={18}/></button>
      </form>
    </div>
  );
}
