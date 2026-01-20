import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// Firebase Configuration (Provided by environment)
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'affan-premium-toolkit';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [dbContent, setDbContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [matches, setMatches] = useState([]);
  const [currentMatchIdx, setCurrentMatchIdx] = useState(0);
  const [uploading, setUploading] = useState(false);

  // Initialize Auth
  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Sync Cloud Database (Firestore)
  useEffect(() => {
    if (!user) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'toolkitDB');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setDbContent(docSnap.data().content || '');
      }
    }, (error) => console.error("Database Error:", error));
    return () => unsubscribe();
  }, [user]);

  // Login Handler
  const handleLogin = () => {
    if (password === 'AFFAN@26') {
      setCurrentPage('home');
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  // Optimized Search for Large Data
  const handleSearch = () => {
    if (searchTerm === 'AFFAN2026') {
      setCurrentPage('secret');
      return;
    }
    if (!dbContent) {
      alert("Toolkit database khali hai! Pehle secret page se file upload karein.");
      return;
    }

    const term = searchTerm.toLowerCase();
    const lines = dbContent.split('\n');
    const foundIndices = [];
    
    // Fast loop search
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(term)) {
        foundIndices.push(i);
      }
    }

    if (foundIndices.length > 0) {
      setMatches(foundIndices);
      setCurrentMatchIdx(0);
      setCurrentPage('results');
    } else {
      alert("Maaf kijiye, yeh toolkit mein nahi hai!");
    }
  };

  // Upload to Firestore (So it works on ALL mobiles)
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'toolkitDB'), {
          content: event.target.result,
          updatedAt: new Date().toISOString(),
          name: file.name
        });
        alert("Success! Ab yeh file har mobile par show hogi.");
      } catch (err) {
        alert("Upload fail! Dobara koshish karein.");
      }
      setUploading(false);
    };
    reader.readAsText(file);
  };

  // Auto-Scroll to current match
  useEffect(() => {
    if (currentPage === 'results' && matches.length > 0) {
      const el = document.getElementById(`line-${matches[currentMatchIdx]}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentMatchIdx, matches, currentPage]);

  // WhatsApp-Style Content Formatter
  const formatLine = (text) => {
    let html = text
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*([^*]+)\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
      .replace(/_([^_]+)_/g, '<i class="italic text-slate-700">$1</i>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-pink-500 font-mono">$1</code>')
      .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" class="text-blue-600 underline">$1</a>');

    if (searchTerm && searchTerm.length > 1) {
      const regex = new RegExp(`(${searchTerm})`, 'gi');
      html = html.replace(regex, '<mark class="bg-yellow-300 ring-1 ring-yellow-400">$1</mark>');
    }
    return html;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-blue-400">
      
      {/* 1. LOGIN SCREEN */}
      {currentPage === 'login' && (
        <div className="h-screen flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
          <h1 className="text-3xl md:text-5xl font-black mb-8 text-blue-400 italic text-center drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
            AFFAN PREMIUM TOOLKIT
          </h1>
          <div className="bg-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-blue-500/20">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl p-4 mb-2 text-center text-xl outline-none focus:border-blue-500 transition-all" 
              placeholder="Enter Password" 
            />
            {loginError && <p className="text-red-500 text-xs text-center mb-4">Wrong Password! Try again.</p>}
            <button 
              onClick={handleLogin}
              className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-full font-bold shadow-xl active:scale-95 transition-all"
            >
              UNLOCK <i className="fas fa-unlock ml-1"></i>
            </button>
          </div>
        </div>
      )}

      {/* 2. HOME SCREEN */}
      {currentPage === 'home' && (
        <div className="min-h-screen flex flex-col items-center p-6 animate-in slide-in-from-bottom duration-500">
          <h1 className="text-2xl font-bold mt-10 text-blue-400 italic drop-shadow-[0_0_10px_rgba(59,130,246,0.4)] animate-pulse">
            AFFAN PREMIUM TOOLKIT
          </h1>
          <p className="text-slate-500 text-[10px] tracking-[0.4em] mb-8">CREATED BY M.AFFAN</p>

          <a 
            href="https://whatsapp.com/channel/0029VbAKhwzFMqraRfPAeY0M" 
            target="_blank" 
            className="bg-green-600 px-8 py-3 rounded-full flex items-center gap-3 shadow-2xl hover:bg-green-500 transition-all font-bold mb-10"
          >
            <i className="fab fa-whatsapp text-xl"></i> Join WhatsApp Channel
          </a>

          <div className="max-w-md bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 mb-10 text-sm leading-relaxed text-slate-300">
            <p className="font-bold text-blue-300 mb-2 underline">How to use:</p>
            Neeche apko aik search button mily ga jahan sy ap koi bhi hack, tool, method, trick, mod apk, jou bhi ap chahen ap wahan search kr sakte hn! Agar available hua tou mil jaye ga. Thanks ❤️
          </div>

          <div className="w-full max-w-md flex flex-col gap-4">
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 outline-none text-lg focus:border-blue-500 shadow-inner"
              placeholder="Search hacker tools..."
            />
            <button 
              onClick={handleSearch}
              className="bg-blue-600 py-4 rounded-2xl font-black text-xl shadow-2xl hover:bg-blue-500 active:scale-95 transition-all"
            >
              LOCATE <i className="fas fa-search-location ml-1"></i>
            </button>
          </div>
        </div>
      )}

      {/* 3. SEARCH RESULTS (Hang-Proof Rendering) */}
      {currentPage === 'results' && (
        <div className="h-screen flex flex-col bg-slate-50 text-black animate-in fade-in duration-300 overflow-hidden">
          <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0 shadow-lg z-10">
            <button onClick={() => setCurrentPage('home')} className="text-sm font-bold text-blue-400 flex items-center gap-1">
              <i className="fas fa-arrow-left"></i> BACK
            </button>
            <div className="bg-slate-800 px-4 py-1 rounded-full text-xs font-mono border border-blue-500/30">
              {currentMatchIdx + 1} / {matches.length}
            </div>
            <button 
              onClick={() => { navigator.clipboard.writeText(dbContent); alert("Poora data copy ho gaya!"); }}
              className="text-[10px] text-slate-500 uppercase tracking-tighter"
            >
              Copy All
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-2 bg-white scroll-smooth custom-scrollbar">
            {dbContent.split('\n').map((line, idx) => (
              <div 
                key={idx} 
                id={`line-${idx}`}
                className={`py-1 px-2 rounded border-b border-gray-100 text-[13px] leading-relaxed break-words transition-colors ${matches[currentMatchIdx] === idx ? 'bg-blue-50 border-blue-200 shadow-sm' : ''}`}
                dangerouslySetInnerHTML={{ __html: formatLine(line) }}
              />
            ))}
          </div>

          <div className="p-4 bg-white border-t flex justify-center gap-10 shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
            <button 
              onClick={() => setCurrentMatchIdx(prev => Math.max(0, prev - 1))}
              className="w-14 h-14 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xl active:scale-90 transition-transform"
            >
              <i className="fas fa-chevron-up text-lg"></i>
            </button>
            <button 
              onClick={() => setCurrentMatchIdx(prev => Math.min(matches.length - 1, prev + 1))}
              className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl active:scale-90 transition-transform"
            >
              <i className="fas fa-chevron-down text-lg"></i>
            </button>
          </div>
        </div>
      )}

      {/* 4. SECRET PANEL (Upload File to Cloud) */}
      {currentPage === 'secret' && (
        <div className="h-screen flex flex-col items-center justify-center p-8 bg-slate-950 animate-in zoom-in duration-300">
          <h2 className="text-3xl font-black text-red-500 mb-8 italic drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            CLOUD ADMIN PANEL
          </h2>
          
          <div className="w-full max-w-sm bg-slate-900 p-8 rounded-3xl border border-red-900/40 shadow-2xl">
            <p className="text-slate-400 text-xs mb-6 text-center leading-relaxed">
              Yahan se apni <code className="text-white">.txt</code> file upload karein. Upload hone ke baad yeh har mobile par auto-load hogi.
            </p>
            
            <input 
              type="file" 
              id="fIn" 
              className="hidden" 
              accept=".txt" 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={() => document.getElementById('fIn').click()}
              disabled={uploading}
              className="w-full bg-red-600 hover:bg-red-500 py-4 rounded-2xl font-bold mb-4 disabled:opacity-50 transition-all shadow-lg active:scale-95"
            >
              {uploading ? 'UPLOADING...' : 'UPLOAD TOOLKIT FILE'}
            </button>

            <button 
              onClick={() => setCurrentPage('home')}
              className="w-full bg-slate-800 py-4 rounded-2xl font-bold text-slate-400 hover:text-white transition-colors"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

