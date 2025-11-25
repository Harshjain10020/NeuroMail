import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, Search, Settings, HelpCircle, Grid, MoreVertical, 
  Inbox, Star, Clock, File, Send, Trash, Archive, 
  ChevronLeft, CornerUpLeft, Paperclip, Smile, MoreHorizontal,
  Sparkles, X, RotateCw, CheckSquare, ChevronRight, PenSquare,
  Bot, RefreshCw, Filter, Zap, Moon, Sun, Github, AlertCircle
} from 'lucide-react';

/**
 * 1. MOCK DATA (Expanded for Interview Scenarios)
 * ===============================================
 */

const INITIAL_EMAILS = [
  {
    id: 1,
    sender: "HR Team @ TechCorp",
    email: "recruiting@techcorp.com",
    subject: "Interview Schedule: Frontend Developer Role",
    body: "Hi Alex,\n\nWe were impressed by your profile. We'd like to schedule the technical round for the Frontend Developer position. Are you available this Tuesday at 2 PM IST? We will focus on React and System Design.\n\nBest,\nSarah",
    timestamp: "10:30 AM",
    date: "Nov 25",
    read: false,
    starred: true,
    category: null,
    actions: null,
    avatar: "bg-purple-600"
  },
  {
    id: 2,
    sender: "VIT University",
    email: "dean.academics@vit.ac.in",
    subject: "Important: FAT Exam Schedule Winter 2025",
    body: "Dear Student,\n\nThe Final Assessment Test (FAT) schedule for Winter Semester 2025 has been released. Please verify your course registration on VTOP. Hall tickets will be generated on 30th Nov.\n\nRegards,\nOffice of Dean Academics",
    timestamp: "09:15 AM",
    date: "Nov 25",
    read: false,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-blue-600"
  },
  {
    id: 3,
    sender: "OceanAI Mari",
    email: "founder@oceanai.io",
    subject: "Project Collaboration: AI Agent Integration",
    body: "Hey Alex,\n\nI saw your NeuroMail project on GitHub. We are building OceanAI and need a developer who understands prompt engineering and React. Would you be open to a freelance contract to help us build our dashboard?\n\nLet's connect.",
    timestamp: "Yesterday",
    date: "Nov 24",
    read: true,
    starred: true,
    category: null,
    actions: null,
    avatar: "bg-teal-500"
  },
  {
    id: 4,
    sender: "Vercel Notifications",
    email: "no-reply@vercel.com",
    subject: "Deployment Failed: neuromail-production",
    body: "The production deployment for 'neuromail' failed due to a build error in 'App.jsx'.\n\nError: 'React' is not defined.\n\nCheck the build logs for more details.",
    timestamp: "Yesterday",
    date: "Nov 24",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-black"
  },
  {
    id: 5,
    sender: "GitHub",
    email: "notifications@github.com",
    subject: "sundar-pichai assigned you to issue #42",
    body: "@sundar-pichai requested your review on PR #42: 'Fix: Infinite loop in ingestion pipeline'.\n\n--\nReply to this email directly or view it on GitHub.",
    timestamp: "Nov 22",
    date: "Nov 22",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-gray-800"
  },
  {
    id: 6,
    sender: "AWS Billing",
    email: "no-reply@aws.amazon.com",
    subject: "Invoice Available: $14.50",
    body: "Hello, your invoice for the month of October is now available. This charge is primarily for EC2 instances and Lambda functions.",
    timestamp: "Nov 21",
    date: "Nov 21",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-orange-500"
  },
  {
    id: 7,
    sender: "Daily.dev",
    email: "digest@daily.dev",
    subject: "Must Read: The Death of useEffect?",
    body: "Top stories for developers:\n1. Why React 19 changes everything.\n2. TypeScript 5.5 release notes.\n3. CSS nesting is finally here.",
    timestamp: "Nov 20",
    date: "Nov 20",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-pink-600"
  },
  {
    id: 8,
    sender: "Rohit form Team",
    email: "rohit@project.com",
    subject: "Missed the deadline?",
    body: "Bro, did you submit the assignment? The portal closes in 1 hour. Send me the PDF if you can.",
    timestamp: "Nov 19",
    date: "Nov 19",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-green-600"
  },
  {
    id: 9,
    sender: "LinkedIn Job Alerts",
    email: "jobs-listings@linkedin.com",
    subject: "30 new jobs match 'React Developer'",
    body: "Top picks for you:\n1. Senior Frontend Engineer at Google\n2. UI Developer at Swiggy\n3. React Native Dev at Razorpay",
    timestamp: "Nov 18",
    date: "Nov 18",
    read: false,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-blue-700"
  },
  {
    id: 10,
    sender: "HDFC Bank",
    email: "alerts@hdfcbank.net",
    subject: "Transaction Alert: INR 5,000 Debited",
    body: "Your A/C XX4921 has been debited for INR 5,000.00 on 18-Nov-25. Info: ATM WDL.",
    timestamp: "Nov 18",
    date: "Nov 18",
    read: true,
    starred: false,
    category: null,
    actions: null,
    avatar: "bg-blue-900"
  }
];

// The "Brain" configuration
const DEFAULT_PROMPTS = {
  categorization: `Analyze the email content and assign exactly one category from this list: [Important, Work, Academic, Newsletter, Spam, Personal, Finance]. 
  
  Rules:
  - "Important": Urgent requests, job offers, or deadlines.
  - "Academic": University, exams, VIT, college.
  - "Work": Deployments, GitHub, Project collaborations.
  - "Finance": Bills, Bank alerts.
  
  Return ONLY the category name.`,
  
  actionExtraction: `Extract action items. Return VALID JSON with a "tasks" key (array of objects).
  Each object: {"task": "string", "priority": "High/Medium/Low", "deadline": "string/None"}
  
  Return raw JSON only.`,
  
  autoReply: `You are a professional assistant.
  Draft a reply based on the email.
  - If Job/Interview: Be polite, confirm availability.
  - If Academic: Formal tone.
  - If Project: Enthusiastic but professional.
  - Keep it concise.`
};

// --- SECURITY UPDATE: SAFELY ACCESS ENV VARIABLE ---
// This safe check prevents the "process is not defined" error in browser environments
const apiKey = (typeof process !== "undefined" && process.env) ? process.env.REACT_APP_GEMINI_API_KEY : "";

// Utils
const callGemini = async (prompt, systemInstruction = "") => {
  if (!apiKey) {
    console.warn("No API Key provided. Please set REACT_APP_GEMINI_API_KEY in your .env file.");
    return null;
  }
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
        }),
      }
    );
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Error: AI response empty.";
  } catch (error) {
    console.error("Gemini API Failed:", error);
    return null;
  }
};

/**
 * 2. MAIN COMPONENTS
 * ==================
 */

// Top Bar with Dark Mode Toggle
const TopBar = ({ toggleSidebar, searchQuery, setSearchQuery, darkMode, toggleDarkMode }) => (
  <div className={`h-16 flex items-center justify-between px-4 border-b flex-shrink-0 transition-colors duration-300
    ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-[#F6F8FC] border-gray-200'}`}>
    
    <div className="flex items-center gap-4 w-60">
      <button onClick={toggleSidebar} className={`p-2 rounded-full ${darkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-200 text-gray-600'}`}>
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">N</div>
        <span className={`text-xl font-medium tracking-tight ${darkMode ? 'text-white' : 'text-gray-600'}`}>NeuroMail</span>
      </div>
    </div>

    {/* Search Bar */}
    <div className="flex-1 max-w-2xl px-4">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-500" />
        </div>
        <input 
          type="text" 
          placeholder="Search mail" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`block w-full pl-11 pr-3 py-3 rounded-full focus:outline-none transition-all sm:text-sm
            ${darkMode 
              ? 'bg-gray-800 text-white placeholder-gray-400 focus:bg-gray-700' 
              : 'bg-[#EAF1FB] text-gray-900 placeholder-gray-600 focus:bg-white focus:shadow-md'}`}
        />
      </div>
    </div>

    {/* Right Icons */}
    <div className="flex items-center gap-2 w-60 justify-end">
      <button 
        onClick={toggleDarkMode}
        className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-gray-800 text-yellow-400' : 'hover:bg-gray-200 text-gray-600'}`}
        title="Toggle Dark Mode"
      >
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <div className="ml-2 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
        A
      </div>
    </div>
  </div>
);

// Simplified Sidebar
const Sidebar = ({ activeView, setActiveView, isSidebarOpen, darkMode }) => {
  // Only showing critical features for the interview demo
  const navItems = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, count: 4 },
    { id: 'drafts', label: 'Drafts', icon: File, count: 0 },
  ];

  const buttonClass = (id) => `w-full flex items-center gap-4 px-6 py-2 rounded-r-full mb-1 text-sm font-medium transition-colors
    ${activeView === id 
      ? (darkMode ? 'bg-blue-900/50 text-blue-200' : 'bg-[#D3E3FD] text-[#001D35]') 
      : (darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-200')}`;

  return (
    <div className={`w-64 flex flex-col transition-all duration-300 flex-shrink-0
      ${darkMode ? 'bg-gray-900' : 'bg-[#F6F8FC]'} 
      ${!isSidebarOpen && '-ml-64'}`}>
      
      <div className="p-4">
        <button className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold shadow-sm transition-all
          ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-[#C2E7FF] text-[#001D35] hover:shadow-md'}`}>
          <PenSquare size={20} />
          Compose
        </button>
      </div>
      
      <nav className="flex-1 overflow-y-auto pr-2">
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActiveView(item.id)} className={buttonClass(item.id)}>
            <item.icon size={18} />
            {item.label}
            {item.count > 0 && <span className="ml-auto text-xs font-bold">{item.count}</span>}
          </button>
        ))}

        <div className={`mt-6 pt-4 px-6 pb-2 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
           AI Configuration
        </div>
        <button onClick={() => setActiveView('brain')} className={buttonClass('brain')}>
           <Sparkles size={18} className={activeView === 'brain' ? "text-purple-500" : ""} />
           Agent Brain
        </button>
      </nav>
    </div>
  );
};

// Email List
const EmailList = ({ emails, onSelectEmail, processing, runIngestion, progress, darkMode }) => {
  return (
    <div className={`flex-1 rounded-2xl overflow-hidden flex flex-col shadow-sm mr-2 mb-2 border
      ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-transparent'}`}>
      
      {/* Toolbar */}
      <div className={`h-12 border-b flex items-center justify-between px-4 sticky top-0 z-10
        ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
         
         <div className="flex items-center gap-2">
            <h2 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Primary</h2>
         </div>

         <button 
          onClick={runIngestion}
          disabled={processing}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
            processing 
              ? 'bg-blue-100 text-blue-700' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg'
          }`}
        >
          {processing ? <RefreshCw size={12} className="animate-spin"/> : <Zap size={12} fill="currentColor"/>}
          {processing ? `Analyzing ${progress.current}/${progress.total}` : 'Run AI Ingestion'}
        </button>
      </div>

      {/* Rows */}
      <div className="overflow-y-auto flex-1">
        {emails.map(email => (
          <div 
            key={email.id} 
            onClick={() => onSelectEmail(email)}
            className={`group flex items-center px-4 py-3 border-b cursor-pointer transition-colors
              ${darkMode 
                ? 'border-gray-800 hover:bg-gray-800 text-gray-300' 
                : 'border-gray-50 hover:shadow-md text-gray-700'}
              ${!email.read && (darkMode ? 'bg-gray-800/50 font-semibold text-white' : 'bg-[#F2F6FC] font-semibold text-gray-900')}
            `}
          >
            <div className={`w-8 flex-shrink-0 ${email.starred ? 'text-yellow-400' : 'text-gray-300'}`}>
              <Star size={18} fill={email.starred ? "currentColor" : "none"} />
            </div>

            <div className="w-48 flex-shrink-0 text-sm truncate pr-4">
              {email.sender}
            </div>

            <div className="flex-1 min-w-0 flex items-center gap-2">
               {/* Category Badge */}
               {email.category && (
                 <span className={`flex-shrink-0 text-[10px] px-2 py-0.5 rounded font-bold border uppercase tracking-wider
                   ${email.category === 'Important' ? 'bg-red-100 text-red-700 border-red-200' : 
                     email.category === 'Work' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                     email.category === 'Academic' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                     email.category === 'Finance' ? 'bg-green-100 text-green-700 border-green-200' :
                     'bg-gray-100 text-gray-600 border-gray-200'}`}>
                   {email.category}
                 </span>
               )}
               <div className="text-sm truncate">
                  <span className={!email.read ? 'text-foreground' : 'text-gray-500'}>{email.subject}</span>
                  <span className="text-gray-400 mx-1">-</span>
                  <span className="text-gray-500 text-xs">{email.body.substring(0, 60)}...</span>
               </div>
            </div>

            <div className="w-20 flex-shrink-0 text-right text-xs font-bold text-gray-500">
              {email.date}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Email Detail View
const EmailDetail = ({ email, onBack, darkMode }) => {
  return (
    <div className={`flex-1 rounded-2xl shadow-sm mr-2 mb-2 flex flex-col overflow-hidden border
      ${darkMode ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-gray-200 text-gray-800'}`}>
      
      <div className={`h-12 border-b flex items-center px-4 ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
         <button onClick={onBack} className={`p-2 rounded-full ${darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
           <ChevronLeft size={20} />
         </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
         <div className="flex items-start justify-between mb-6">
           <h1 className="text-xl font-medium">{email.subject}</h1>
           {email.category && <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-bold">{email.category}</span>}
         </div>

         <div className="flex items-center gap-4 mb-8">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${email.avatar || 'bg-gray-500'}`}>
              {email.sender[0]}
            </div>
            <div>
               <div className="font-bold text-sm">{email.sender}</div>
               <div className="text-xs opacity-70">{email.email}</div>
            </div>
            <div className="ml-auto text-xs opacity-60">{email.timestamp}</div>
         </div>

         <div className="prose prose-sm max-w-none whitespace-pre-wrap mb-8 opacity-90 leading-relaxed font-sans">
           {email.body}
         </div>

         {/* AI Actions */}
         {email.actions && email.actions.length > 0 && (
           <div className={`p-4 rounded-lg border mb-6 ${darkMode ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-100'}`}>
             <div className="flex items-center gap-2 mb-3 text-blue-500 font-bold text-sm uppercase">
               <Sparkles size={16} /> Suggested Actions
             </div>
             {email.actions.map((act, i) => (
               <div key={i} className={`flex items-center gap-3 p-2 rounded mb-1 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                 <div className={`w-2 h-2 rounded-full ${act.priority === 'High' ? 'bg-red-500' : 'bg-green-500'}`} />
                 <span className="text-sm font-medium flex-1">{act.task}</span>
                 {act.deadline && act.deadline !== 'None' && <span className="text-xs opacity-60 bg-gray-500/10 px-2 py-0.5 rounded">Due: {act.deadline}</span>}
               </div>
             ))}
           </div>
         )}
      </div>
    </div>
  );
};

// Configuration Panel
const BrainConfig = ({ prompts, setPrompts, darkMode }) => {
  const [local, setLocal] = useState(prompts);
  
  const handleSave = () => {
    setPrompts(local);
    alert("Configuration Saved to Brain!");
  };

  const areaClass = `w-full h-32 p-3 text-sm font-mono rounded border outline-none transition-all
    ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-200 focus:border-blue-500' : 'bg-gray-50 border-gray-300 text-gray-800 focus:border-blue-500'}`;

  return (
    <div className={`flex-1 rounded-2xl shadow-sm mr-2 mb-2 p-8 overflow-y-auto border
      ${darkMode ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-gray-200 text-gray-900'}`}>
      
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl">Agent Brain</h2>
        <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700">Save Config</button>
      </div>

      <div className="space-y-6 max-w-3xl">
         <div className="space-y-2">
           <label className="font-bold flex items-center gap-2"><div className="w-2 h-2 bg-blue-500 rounded-full"/> Categorization Rules</label>
           <textarea value={local.categorization} onChange={e => setLocal({...local, categorization: e.target.value})} className={areaClass} />
         </div>
         <div className="space-y-2">
           <label className="font-bold flex items-center gap-2"><div className="w-2 h-2 bg-green-500 rounded-full"/> Action Extraction Rules</label>
           <textarea value={local.actionExtraction} onChange={e => setLocal({...local, actionExtraction: e.target.value})} className={areaClass} />
         </div>
         <div className="space-y-2">
           <label className="font-bold flex items-center gap-2"><div className="w-2 h-2 bg-purple-500 rounded-full"/> Auto-Reply Persona</label>
           <textarea value={local.autoReply} onChange={e => setLocal({...local, autoReply: e.target.value})} className={areaClass} />
         </div>
      </div>
    </div>
  );
};

// Chat Companion
const RightPanel = ({ selectedEmail, prompts, darkMode }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (selectedEmail) setMessages([{ role: 'agent', content: `Ready to help with "${selectedEmail.subject}"` }]);
    else setMessages([{ role: 'agent', content: "Hi! Select an email to get started." }]);
  }, [selectedEmail]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const txt = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: txt }]);
    setTyping(true);

    let context = selectedEmail ? `EMAIL:\n${selectedEmail.subject}\n${selectedEmail.body}\n\n` : "";
    context += `USER: ${txt}`;
    
    // Check if user wants a draft
    const isDraft = txt.toLowerCase().includes('draft') || txt.toLowerCase().includes('reply');
    const sys = isDraft ? prompts.autoReply : "Helpful assistant. Be concise.";
    
    const res = await callGemini(context, sys);
    setMessages(prev => [...prev, { role: 'agent', content: res }]);
    setTyping(false);
  };

  if (!isOpen) return (
    <div className={`w-12 border-l flex flex-col items-center py-4 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-[#F6F8FC] border-gray-200'}`}>
       <button onClick={() => setIsOpen(true)} className="p-2 bg-white rounded-full shadow text-blue-600"><Sparkles size={20}/></button>
    </div>
  );

  return (
    <div className={`w-80 border-l flex flex-col shadow-xl z-20 transition-colors
       ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
       
       <div className={`p-4 border-b flex justify-between items-center ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-blue-50/50'}`}>
          <span className={`font-bold flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            <Sparkles size={16} className="text-blue-500" /> AI Agent
          </span>
          <button onClick={() => setIsOpen(false)}><X size={16} className="text-gray-400" /></button>
       </div>

       <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm
                 ${m.role === 'user' 
                   ? 'bg-blue-600 text-white rounded-br-none' 
                   : (darkMode ? 'bg-gray-800 text-gray-200 rounded-bl-none' : 'bg-white text-gray-800 rounded-bl-none')}`}>
                 {m.content}
               </div>
            </div>
          ))}
          {typing && <div className="text-xs text-gray-400 animate-pulse">AI is thinking...</div>}
          <div ref={endRef} />
       </div>

       <form onSubmit={handleSend} className={`p-3 border-t ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
          <div className="relative">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)}
              placeholder="Ask AI..."
              className={`w-full rounded-full pl-4 pr-10 py-3 text-sm focus:outline-none
                ${darkMode ? 'bg-gray-800 text-white placeholder-gray-500' : 'bg-gray-100 text-gray-900'}`}
            />
            <button type="submit" className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-full">
               <Send size={14} />
            </button>
          </div>
       </form>
    </div>
  );
};

// 3. MAIN APP
const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeView, setActiveView] = useState('inbox');
  const [emails, setEmails] = useState(INITIAL_EMAILS);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [prompts, setPrompts] = useState(DEFAULT_PROMPTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const filtered = emails.filter(e => 
    e.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.sender.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const runIngestion = async () => {
    setProcessing(true);
    const updated = [...emails];
    for (let i = 0; i < updated.length; i++) {
      if (updated[i].category) continue; // Skip already processed for speed
      setProgress({ current: i + 1, total: updated.length });
      
      const content = `Sub: ${updated[i].subject}\nBody: ${updated[i].body}`;
      
      // Categorize
      const cat = await callGemini(content, prompts.categorization);
      if (cat) updated[i].category = cat.trim();

      // Extract Actions
      const acts = await callGemini(content, prompts.actionExtraction);
      try {
        const json = JSON.parse(acts.replace(/```json|```/g, '').trim());
        updated[i].actions = json.tasks || [];
      } catch (e) { updated[i].actions = []; }
      
      setEmails([...updated]); // Real-time update
    }
    setProcessing(false);
  };

  return (
    <div className={`flex flex-col h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-black' : 'bg-[#F6F8FC]'}`}>
      <TopBar 
        toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeView={activeView} setActiveView={setActiveView} isSidebarOpen={isSidebarOpen} darkMode={darkMode} />
        
        {activeView === 'brain' ? (
          <BrainConfig prompts={prompts} setPrompts={setPrompts} darkMode={darkMode} />
        ) : selectedEmail ? (
          <EmailDetail email={selectedEmail} onBack={() => setSelectedEmail(null)} darkMode={darkMode} />
        ) : (
          <EmailList 
            emails={filtered} 
            onSelectEmail={setSelectedEmail}
            processing={processing}
            runIngestion={runIngestion}
            progress={progress}
            darkMode={darkMode}
          />
        )}

        <RightPanel selectedEmail={selectedEmail} prompts={prompts} darkMode={darkMode} />
      </div>
    </div>
  );
};

export default App;