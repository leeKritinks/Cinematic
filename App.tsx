
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Plus, 
  Video, 
  User, 
  Mountain, 
  BookOpen, 
  LayoutGrid, 
  ChevronRight, 
  Loader2,
  Trash2,
  Play,
  Mic,
  MessageSquare,
  Sparkles,
  Volume2,
  Settings,
  ArrowDown,
  Wand2,
  Save,
  ChevronDown,
  Music,
  CheckCircle2,
  Undo2
} from 'lucide-react';
import { Project, Dialogue, Character, Act } from './types';
import { GeminiService } from './services/geminiService';

// --- Shared Components ---

const Navbar = () => (
  <nav className="fixed top-0 w-full z-50 glass border-b border-white/10 px-6 py-4 flex justify-between items-center">
    <Link to="/" className="text-xl font-extrabold tracking-tighter flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
        <Video size={18} className="text-white" />
      </div>
      <span className="gradient-text">CINEGENIUS</span>
    </Link>
    <div className="flex gap-6 text-sm font-medium text-white/70">
      <Link to="/gallery" className="hover:text-white transition-colors">Galeri</Link>
      <Link to="/studio" className="hover:text-white transition-colors bg-white/10 px-4 py-2 rounded-full">Mulai Proyek Baru</Link>
    </div>
  </nav>
);

// --- Pages ---

const Home = () => (
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-6xl mx-auto flex flex-col items-center text-center">
    <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6 tracking-wider uppercase">
      Professional AI Storyboarding
    </div>
    <h1 className="text-5xl md:text-7xl font-extrabold mb-8 leading-[1.1]">
      Kebebasan Kreasi <br />
      <span className="gradient-text">Tanpa Batas Waktu.</span>
    </h1>
    <p className="text-white/60 text-lg md:text-xl max-w-2xl mb-12">
      Rancang cerita Anda secara bertahap. Simpan draf kapan saja dan lanjutkan produksi video atau pengisian suara saat Anda siap.
    </p>
    <div className="flex flex-col sm:flex-row gap-4 mb-20">
      <Link to="/studio" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all transform hover:scale-105 shadow-xl shadow-blue-500/20 flex items-center gap-2">
        <Plus size={20} /> Mulai Studio Baru
      </Link>
      <Link to="/gallery" className="px-8 py-4 glass hover:bg-white/10 rounded-xl font-bold transition-all flex items-center gap-2">
        <LayoutGrid size={20} /> Galeri Karya
      </Link>
    </div>
  </div>
);

const Studio = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'story' | 'characters' | 'backgrounds' | 'voice' | 'video'>('story');
  const [project, setProject] = useState<Project>({
    id: projectId || Math.random().toString(36).substr(2, 9),
    title: 'Proyek Tanpa Nama',
    story: { id: 's1', title: '', premise: '', acts: [] },
    characters: [],
    backgrounds: [],
    videos: [],
    dialogues: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  });

  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [progressMsg, setProgressMsg] = useState("");
  const [inputIdea, setInputIdea] = useState("");
  
  // States for Character, Voice, etc.
  const [inputChar, setInputChar] = useState("");
  const [dialogueText, setDialogueText] = useState("");
  const [selectedCharId, setSelectedCharId] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("Kore");
  const [activeActIdForVO, setActiveActIdForVO] = useState("");

  const voices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

  // Load project if editing
  useEffect(() => {
    if (projectId) {
      const saved = JSON.parse(localStorage.getItem('cinegenius_projects') || '[]');
      const found = saved.find((p: Project) => p.id === projectId);
      if (found) {
        setProject(found);
        setInputIdea(found.story.premise || "");
      }
    }
  }, [projectId]);

  // Story Logic
  const handleAutoStructure = async () => {
    if (!inputIdea) return;
    setLoading(true);
    try {
      const res = await GeminiService.generateStoryStructure(inputIdea);
      const actsWithId = res.acts.map((a: any) => ({ ...a, id: Math.random().toString(36).substr(2, 9) }));
      setProject(prev => ({ 
        ...prev, 
        title: res.title, 
        story: { ...res, id: 's1', acts: actsWithId } 
      }));
    } catch (e) {
      alert("Gagal memecah alur.");
    } finally {
      setLoading(false);
    }
  };

  const updateAct = (id: string, field: keyof Act, value: string) => {
    setProject(prev => ({
      ...prev,
      story: { ...prev.story, acts: prev.story.acts.map(a => a.id === id ? { ...a, [field]: value } : a) }
    }));
  };

  // Character Logic
  const handleAddCharacter = async () => {
    if (!inputChar) return;
    setLoading(true);
    try {
      const res = await GeminiService.generateCharacter(project.title, inputChar);
      const img = await GeminiService.generateImage(`Cinematic portrait of character ${res.name}: ${res.visualPrompt}`);
      const newChar: Character = { id: Math.random().toString(36).substr(2, 9), ...res, imageUrl: img || '' };
      setProject(prev => ({ ...prev, characters: [...prev.characters, newChar] }));
      setInputChar("");
    } catch (e) { alert("Gagal membuat karakter."); } finally { setLoading(false); }
  };

  // Voice Over Logic
  const handleGenerateVO = async () => {
    if (!dialogueText || !selectedCharId || !activeActIdForVO) return;
    setLoading(true);
    setProgressMsg("Mensintesis pengisi suara...");
    try {
      const audioUrl = await GeminiService.generateSpeech(dialogueText, selectedVoice);
      const newDialogue: Dialogue = {
        id: Math.random().toString(36).substr(2, 9),
        characterId: selectedCharId,
        actId: activeActIdForVO,
        text: dialogueText,
        audioUrl,
        voiceName: selectedVoice
      };
      setProject(prev => ({ ...prev, dialogues: [...prev.dialogues, newDialogue] }));
      setDialogueText("");
      setActiveActIdForVO("");
    } catch (e) { alert("Gagal merekam suara."); } finally { setLoading(false); setProgressMsg(""); }
  };

  // Video Logic
  const handleGenerateVideo = async (prompt: string) => {
    setLoading(true);
    setProgressMsg("Menyiapkan generator video...");
    try {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
      const videoUrl = await GeminiService.generateVideo(prompt, (msg) => setProgressMsg(msg));
      if (videoUrl) {
        setProject(prev => ({ ...prev, videos: [...prev.videos, videoUrl] }));
      }
    } catch (e: any) {
      if (e.message?.includes("Requested entity was not found")) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
      alert("Gagal merender video: " + (e.message || "Unknown error"));
    } finally {
      setLoading(false);
      setProgressMsg("");
    }
  };

  // Improved Saving Logic (Upsert)
  const handleSave = (shouldNavigate: boolean = false) => {
    setSaveStatus("saving");
    const updatedProject = { ...project, updatedAt: Date.now() };
    const saved = JSON.parse(localStorage.getItem('cinegenius_projects') || '[]');
    const index = saved.findIndex((p: Project) => p.id === updatedProject.id);
    
    let newProjects;
    if (index >= 0) {
      newProjects = [...saved];
      newProjects[index] = updatedProject;
    } else {
      newProjects = [...saved, updatedProject];
    }
    
    localStorage.setItem('cinegenius_projects', JSON.stringify(newProjects));
    
    setTimeout(() => {
      setSaveStatus("saved");
      if (shouldNavigate) {
        navigate('/gallery');
      } else {
        setTimeout(() => setSaveStatus("idle"), 2000);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 flex flex-col items-center">
      <div className="w-full max-w-5xl">
        {/* Dynamic Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
          <div className="flex-1 w-full">
            <input 
              value={project.title}
              onChange={(e) => setProject(prev => ({ ...prev, title: e.target.value }))}
              className="text-3xl font-extrabold bg-transparent border-b border-transparent focus:border-blue-500 outline-none w-full"
            />
            <div className="flex items-center gap-3 mt-1">
              <p className="text-white/40 text-sm">
                {projectId ? "Mengedit Proyek" : "Studio Baru"} • {new Date(project.updatedAt || project.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              {saveStatus === "saved" && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-green-400 uppercase tracking-widest animate-in fade-in zoom-in">
                  <CheckCircle2 size={12} /> Draf Tersimpan
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={() => handleSave(false)} 
              className="flex-1 md:flex-none px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all"
            >
              {saveStatus === "saving" ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Simpan Draf
            </button>
            <button 
              onClick={() => handleSave(true)} 
              className="flex-1 md:flex-none px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
            >
              Simpan & Selesai
            </button>
          </div>
        </div>

        {/* Studio Navigation */}
        <div className="flex gap-2 p-1 glass rounded-2xl mb-12 overflow-x-auto no-scrollbar">
          {[
            { id: 'story', label: 'Alur Cerita', icon: BookOpen },
            { id: 'characters', label: 'Karakter', icon: User },
            { id: 'voice', label: 'Voice Over', icon: Mic },
            { id: 'video', label: 'Produksi Video', icon: Video },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id ? 'bg-white/10 text-white shadow-xl' : 'text-white/40 hover:text-white/60'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[600px]">
          {loading && (
            <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin mb-8" />
              <h3 className="text-2xl font-bold mb-2">Memproses Imajinasi...</h3>
              <p className="text-white/50 max-w-sm">{progressMsg || "Tunggu sebentar selagi AI kami merangkai elemen sinematik untuk Anda."}</p>
            </div>
          )}

          {/* Tab Content Logic (Kept mostly same as current but integrated with upsert state) */}
          {activeTab === 'story' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
              <div className="glass p-10 rounded-[40px] border-blue-500/20 bg-blue-500/5">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Wand2 size={24} className="text-blue-400" /> Rancang Premis Cerita
                </h3>
                <div className="flex flex-col gap-4">
                  <textarea 
                    value={inputIdea}
                    onChange={(e) => setInputIdea(e.target.value)}
                    placeholder="Apa inti cerita Anda? (Contoh: Dua detektif di masa depan memburu Android yang mencuri memori manusia...)"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white outline-none focus:border-blue-500 h-32 transition-all"
                  />
                  <button 
                    onClick={handleAutoStructure}
                    disabled={!inputIdea}
                    className="self-end px-10 py-4 bg-blue-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-xl shadow-blue-500/20"
                  >
                    <Sparkles size={20} /> Pecah Menjadi Babak
                  </button>
                </div>
              </div>

              <div className="grid gap-8">
                {project.story.acts.map((act, index) => (
                  <div key={act.id} className="relative group">
                    <div className="absolute -left-12 top-10 text-6xl font-black text-white/5 select-none hidden md:block">{index + 1}</div>
                    <div className="glass p-8 rounded-3xl border-white/5 hover:border-white/10 transition-all">
                      <input 
                        value={act.title}
                        onChange={(e) => updateAct(act.id, 'title', e.target.value)}
                        className="text-xl font-bold bg-transparent outline-none border-b border-transparent focus:border-blue-500 w-full mb-4"
                      />
                      <textarea 
                        value={act.description}
                        onChange={(e) => updateAct(act.id, 'description', e.target.value)}
                        className="w-full bg-white/5 rounded-2xl p-4 text-white/70 text-sm leading-relaxed min-h-[100px] outline-none"
                      />
                    </div>
                  </div>
                ))}
                {project.story.acts.length > 0 && (
                  <button 
                    onClick={() => setProject(p => ({ ...p, story: { ...p.story, acts: [...p.story.acts, { id: Math.random().toString(36).substr(2, 9), title: "Babak Baru", description: "" }] } }))}
                    className="w-full py-6 border-2 border-dashed border-white/10 rounded-3xl text-white/20 hover:text-white/40 hover:border-white/20 transition-all flex flex-col items-center justify-center gap-2"
                  >
                    <Plus size={24} />
                    <span className="text-xs font-bold uppercase tracking-widest">Tambah Babak Manual</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'characters' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="glass p-8 rounded-3xl">
                <h3 className="text-xl font-bold mb-4">Tambah Karakter</h3>
                <div className="flex gap-4">
                  <input 
                    value={inputChar} 
                    onChange={(e) => setInputChar(e.target.value)} 
                    placeholder="Nama atau deskripsi singkat karakter..." 
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-white outline-none focus:border-pink-500" 
                  />
                  <button onClick={handleAddCharacter} className="px-8 py-3 bg-pink-600 rounded-xl font-bold flex items-center gap-2 hover:bg-pink-700 transition-all">
                    <Plus size={18} /> Visualisasikan
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {project.characters.map(char => (
                  <div key={char.id} className="glass rounded-3xl overflow-hidden group">
                    <div className="aspect-square relative">
                      {char.imageUrl ? (
                        <img src={char.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/20"><User size={40} /></div>
                      )}
                      <button 
                        onClick={() => setProject(p => ({ ...p, characters: p.characters.filter(c => c.id !== char.id) }))}
                        className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-lg text-white/40 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="p-6">
                      <h4 className="font-bold text-lg mb-1">{char.name}</h4>
                      <p className="text-white/40 text-xs line-clamp-2">{char.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
              {project.story.acts.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center glass rounded-3xl border-dashed border-2 border-white/5 text-center">
                  <BookOpen size={48} className="text-white/10 mb-6" />
                  <h3 className="text-xl font-bold mb-2">Alur Cerita Belum Siap</h3>
                  <p className="text-white/40 mb-8 max-w-xs">Tentukan alur cerita Anda terlebih dahulu untuk mulai mengisi suara karakter per babak.</p>
                  <button onClick={() => setActiveTab('story')} className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm border border-white/10 transition-all">Ke Alur Cerita</button>
                </div>
              ) : (
                <div className="grid md:grid-cols-3 gap-10">
                  <div className="md:col-span-2 space-y-8">
                    {project.story.acts.map(act => (
                      <div key={act.id} className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-lg uppercase tracking-widest">{act.title}</div>
                          <div className="h-px flex-1 bg-white/5"></div>
                          <button 
                            onClick={() => setActiveActIdForVO(act.id)}
                            className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all"
                            title="Tambah Dialog"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                        <div className="grid gap-3">
                          {project.dialogues.filter(d => d.actId === act.id).map(dialogue => {
                            const char = project.characters.find(c => c.id === dialogue.characterId);
                            return (
                              <div key={dialogue.id} className="glass p-5 rounded-3xl flex gap-4 border-white/5">
                                <img src={char?.imageUrl} className="w-12 h-12 rounded-2xl object-cover shrink-0" />
                                <div className="flex-1 space-y-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-pink-400 uppercase">{char?.name} <span className="text-white/20 ml-2">Suara: {dialogue.voiceName}</span></span>
                                    <button onClick={() => setProject(p => ({ ...p, dialogues: p.dialogues.filter(dx => dx.id !== dialogue.id) }))} className="text-white/10 hover:text-red-500"><Trash2 size={14} /></button>
                                  </div>
                                  <p className="text-sm italic text-white/80">"{dialogue.text}"</p>
                                  <audio src={dialogue.audioUrl} controls className="w-full h-8 filter invert opacity-60 mt-2" />
                                </div>
                              </div>
                            );
                          })}
                          {activeActIdForVO === act.id && (
                            <div className="glass p-6 rounded-3xl border-blue-500/30 animate-in zoom-in-95">
                              <h4 className="text-sm font-bold mb-4 flex items-center gap-2"><Mic size={14} className="text-blue-400" /> Rekam Dialog</h4>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <select 
                                    value={selectedCharId} 
                                    onChange={(e) => setSelectedCharId(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none"
                                  >
                                    <option value="">-- Pilih Karakter --</option>
                                    {project.characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                  </select>
                                  <select 
                                    value={selectedVoice} 
                                    onChange={(e) => setSelectedVoice(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none"
                                  >
                                    {voices.map(v => <option key={v} value={v}>{v}</option>)}
                                  </select>
                                </div>
                                <textarea 
                                  value={dialogueText}
                                  onChange={(e) => setDialogueText(e.target.value)}
                                  placeholder="Tulis dialog..."
                                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm h-20 outline-none"
                                />
                                <div className="flex gap-2">
                                  <button onClick={handleGenerateVO} className="flex-1 py-2.5 bg-blue-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2">
                                    <Music size={14} /> Proses Audio
                                  </button>
                                  <button onClick={() => setActiveActIdForVO("")} className="px-4 py-2.5 bg-white/5 rounded-xl text-xs font-bold">Batal</button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest">Aktor Tersedia</h4>
                    <div className="grid gap-4">
                      {project.characters.length === 0 ? (
                        <p className="text-[10px] text-white/20 uppercase">Belum ada karakter...</p>
                      ) : project.characters.map(char => (
                        <div key={char.id} className="flex items-center gap-4 p-4 glass rounded-2xl border-white/5">
                          <img src={char.imageUrl} className="w-12 h-12 rounded-xl object-cover" />
                          <div>
                            <p className="font-bold text-sm">{char.name}</p>
                            <p className="text-[10px] text-white/30 uppercase">{project.dialogues.filter(d => d.characterId === char.id).length} Dialog</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'video' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="glass p-8 rounded-3xl">
                <h3 className="text-xl font-bold mb-4">Studio Produksi Veo</h3>
                <div className="grid gap-4">
                  {project.story.acts.length === 0 ? (
                    <p className="text-white/40 text-sm italic">Siapkan alur cerita terlebih dahulu untuk merender adegan.</p>
                  ) : project.story.acts.map(act => (
                    <div key={act.id} className="flex items-center justify-between p-4 glass rounded-2xl hover:bg-white/5 transition-all group">
                      <div>
                        <p className="font-bold text-sm">{act.title}</p>
                        <p className="text-xs text-white/40 line-clamp-1">{act.description}</p>
                      </div>
                      <button 
                        onClick={() => handleGenerateVideo(`High quality cinematic sequence for act: ${act.title}. Scene: ${act.description}`)}
                        className="px-6 py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
                      >
                        <Play size={14} /> Render
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {project.videos.map((vid, i) => (
                  <div key={i} className="glass rounded-[32px] overflow-hidden shadow-2xl relative group">
                    <video src={vid} controls className="w-full aspect-video" />
                    <button 
                      onClick={() => setProject(p => ({ ...p, videos: p.videos.filter((_, idx) => idx !== i) }))}
                      className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-lg opacity-0 group-hover:opacity-100 transition-all text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Gallery = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => { 
    const saved = JSON.parse(localStorage.getItem('cinegenius_projects') || '[]');
    // Sort by updatedAt or createdAt
    saved.sort((a: Project, b: Project) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
    setProjects(saved); 
  }, []);

  const deleteProject = (id: string) => {
    if(confirm("Hapus proyek ini?")) {
      const updated = projects.filter(p => p.id !== id);
      setProjects(updated);
      localStorage.setItem('cinegenius_projects', JSON.stringify(updated));
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-16">
        <div>
          <h2 className="text-4xl font-extrabold mb-2 text-white">Galeri Karya</h2>
          <p className="opacity-50">Lanjutkan draf atau nikmati hasil akhir kreasi Anda.</p>
        </div>
        <Link to="/studio" className="px-8 py-4 bg-blue-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20">
          <Plus size={20} /> Proyek Baru
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="py-40 flex flex-col items-center justify-center glass rounded-[60px] border-dashed border-2 border-white/5">
          <Video size={64} className="text-white/5 mb-6" />
          <p className="text-white/30 font-bold uppercase tracking-widest">Belum Ada Karya</p>
          <Link to="/studio" className="mt-6 text-blue-400 hover:text-blue-300 text-sm font-bold flex items-center gap-1">
            Mulai proyek pertamamu <ChevronRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map(p => (
            <div key={p.id} className="glass rounded-[40px] overflow-hidden group flex flex-col border border-white/5 hover:border-blue-500/30 transition-all">
              <div className="aspect-video bg-white/5 relative">
                {p.characters[0]?.imageUrl ? (
                  <img src={p.characters[0].imageUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/5"><Mountain size={48} /></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute top-6 left-6">
                  {p.videos.length > 0 ? (
                    <span className="px-3 py-1 bg-green-500/20 backdrop-blur-md rounded-full text-[10px] font-bold text-green-400 uppercase border border-green-500/30">Produksi Aktif</span>
                  ) : (
                    <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-bold text-white/40 uppercase border border-white/10">Draf</span>
                  )}
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-extrabold group-hover:text-blue-400 transition-colors leading-tight">{p.title}</h3>
                </div>
                <p className="text-white/40 text-sm line-clamp-2 mb-8 flex-1 leading-relaxed">
                  {p.story.premise || "Belum ada deskripsi alur cerita."}
                </p>
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Terakhir Diubah</span>
                    <span className="text-[10px] font-medium text-white/40 uppercase">{new Date(p.updatedAt || p.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => deleteProject(p.id)} className="p-3 bg-red-500/5 hover:bg-red-500/20 text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                    <Link to={`/studio/${p.id}`} className="p-3 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white rounded-xl transition-all">
                      <Undo2 size={18} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const App = () => (
  <HashRouter>
    <div className="selection:bg-blue-500/30">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/studio/:projectId" element={<Studio />} />
        <Route path="/gallery" element={<Gallery />} />
      </Routes>
    </div>
  </HashRouter>
);

export default App;
