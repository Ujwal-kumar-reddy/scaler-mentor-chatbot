import React, { useState } from 'react';
import './App.css';
import { PERSONAS } from './personas';
import OpenAI from 'openai';


const openai = new OpenAI({
  apiKey: process.env.REACT_APP_OPENAI_API_KEY, 
  baseURL: "https://api.groq.com/openai/v1",
  dangerouslyAllowBrowser: true 
});

function App() {
  const [activePersona, setActivePersona] = useState('ANSHUMAN');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (content) => {
    
    const text = typeof content === 'string' ? content : input;
    if (!text || !text.trim()) return;

    const userMsg = { role: 'user', content: text };
    const newMsgs = [...messages, userMsg];
    
    setMessages(newMsgs);
    setInput('');
    setLoading(true);

    try {
      const res = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile", 
        messages: [
          { role: "system", content: PERSONAS[activePersona].systemPrompt },
          ...newMsgs
        ],
      });
      
      const botResponse = res.choices[0].message;
      setMessages([...newMsgs, botResponse]);
    } catch (err) {
      console.error("API Error:", err);
      alert("Something went wrong. Please check your internet or key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Top Header / Switcher */}
      <div className="persona-switcher">
        {Object.keys(PERSONAS).map((k) => (
          <button 
            key={k} 
            className={`persona-btn ${activePersona === k ? 'active' : ''}`} 
            onClick={() => {
              setActivePersona(k);
              setMessages([]); 
            }}
          >
            {PERSONAS[k].name}
          </button>
        ))}
      </div>

      {/* Main Chat Area */}
      <div className="chat-window">
        {messages.length === 0 && (
          <div className="assistant" style={{padding: '20px', textAlign: 'center'}}>
            Hi! I'm {PERSONAS[activePersona].name}. Ask me anything about Scaler or your career!
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            {m.content}
          </div>
        ))}
        {loading && <div className="loading">Thinking...</div>}
      </div>

      {/* Suggestion Chips */}
      <div className="suggestions">
        {PERSONAS[activePersona].suggestions.map((s, i) => (
          <span key={i} className="chip" onClick={() => handleSend(s)}>
            {s}
          </span>
        ))}
      </div>

      {/* Input Box Area */}
      <div className="input-area">
        <input 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
          placeholder={`Message ${PERSONAS[activePersona].name}...`} 
        />
        <button onClick={() => handleSend()}>Send</button>
      </div>
    </div>
  );
}

export default App;