/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Upload, Image as ImageIcon, Copy, Check, RefreshCw, 
  Heart, BookOpen, Award, Users, School, Calendar, ArrowRight, 
  MessageSquare, Hash, Share2, Bookmark, Trash2, Eye, HelpCircle,
  Sun, Moon, Lightbulb, Flame, Smile, AlertCircle
} from 'lucide-react';

interface GeneratedPost {
  postTitle: string;
  postBody: string;
  keyHighlights: string[];
  hashtags: string[];
  callToAction: string;
  photoCaption: string;
}

interface SavedHistoryItem {
  id: string;
  timestamp: string;
  title: string;
  teacher: string;
  students: string;
  style: string;
  post: GeneratedPost;
  photoUrl?: string;
}

const SAMPLE_PRESETS = [
  {
    name: '科學實驗成果展',
    title: '高二物理專題：微型風力發電與智慧監控系統',
    teacher: '張志偉 老師',
    students: '陳品妤、林冠宇、黃柏翔',
    school: '臺北市立建國中學',
    style: 'professional',
    description: '展示學生歷時三個月從零開始焊接電路與撰寫程式的嚴謹過程。',
    sampleImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: '畢業感人時刻',
    title: '三年五班畢業展：我們一起走過的青春軌跡',
    teacher: '王美玲 老師',
    students: '三年五班全體同學',
    school: '高雄市立高雄女子高級中學',
    style: 'touching',
    description: '回顧三年來無數個晚自習與校慶運動會的淚水與歡笑。',
    sampleImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: '偏鄉服務省思',
    title: '暑期偏鄉志工教育營：在孩子眼中看見的光芒',
    teacher: '李雅婷 教授',
    students: '大學教育志工服務隊',
    school: '國立臺灣師範大學',
    style: 'reflective',
    description: '反思教育的本質不只是傳授知識，而是彼此生命經驗的激盪與陪伴。',
    sampleImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: '機器人競賽奪冠',
    title: '全國自走車競賽榮獲金牌：不眠不休的36小時',
    teacher: '陳建宏 主任',
    students: '機械研究社代表隊',
    school: '臺中市立臺中工業高級中等學校',
    style: 'inspirational',
    description: '面對突發的程式當機與零件損壞，團隊如何頂住壓力完成逆轉勝。',
    sampleImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80'
  }
];

export default function App() {
  // Form State
  const [title, setTitle] = useState('');
  const [teacher, setTeacher] = useState('');
  const [students, setStudents] = useState('');
  const [school, setSchool] = useState('');
  const [style, setStyle] = useState('touching');
  const [customPrompt, setCustomPrompt] = useState('');
  
  // Photo State
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [photoMimeType, setPhotoMimeType] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  
  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [previewPlatform, setPreviewPlatform] = useState<'facebook' | 'instagram' | 'threads' | 'line'>('facebook');
  
  // History State
  const [history, setHistory] = useState<SavedHistoryItem[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('social_assistant_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const saveToHistory = (post: GeneratedPost) => {
    const newItem: SavedHistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('zh-TW', { hour12: false }),
      title: title || '未命名專案',
      teacher,
      students,
      style,
      post,
      photoUrl: photoPreview
    };
    const updated = [newItem, ...history];
    setHistory(updated);
    localStorage.setItem('social_assistant_history', JSON.stringify(updated));
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('social_assistant_history', JSON.stringify(updated));
  };

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle Photo Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('照片檔案過大，請選擇小於 10MB 的圖片。');
      return;
    }

    setPhotoMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPhotoBase64(result);
      setPhotoPreview(result);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  // Load Preset
  const loadPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setTitle(preset.title);
    setTeacher(preset.teacher);
    setStudents(preset.students);
    setSchool(preset.school);
    setStyle(preset.style);
    setCustomPrompt(preset.description);
    setPhotoPreview(preset.sampleImage);
    setPhotoBase64('');
    setPhotoMimeType('');
    setError(null);
  };

  // Generate Post via Backend API
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('請輸入專案或活動標題');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          teacher,
          students,
          school,
          style,
          photoBase64,
          mimeType: photoMimeType,
          customPrompt
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '生成失敗，請稍後再試');
      }

      setGeneratedPost(data);
      saveToHistory(data);
      
      // Scroll to results on mobile/desktop
      const resultEl = document.getElementById('result-section');
      if (resultEl) {
        resultEl.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || '連線伺服器發生錯誤');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const getStyleLabel = (styleKey: string) => {
    const map: Record<string, { label: string; icon: any; color: string }> = {
      touching: { label: '感人溫馨', icon: Heart, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400' },
      reflective: { label: '深度省思', icon: Lightbulb, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400' },
      inspirational: { label: '激勵人心', icon: Flame, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-400' },
      professional: { label: '專業成果', icon: Award, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400' },
      grateful: { label: '溫暖感恩', icon: Smile, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400' }
    };
    return map[styleKey] || map['touching'];
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between gap-8">
        
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              社群貼文小幫手
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              師生專案與教育成果 AI 文案生成器
            </p>
          </div>
        </div>

        {/* Zone 2: Navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <a href="#preset-section" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0">
            快速範本
          </a>
          <a href="#generator-form" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0">
            製作文案
          </a>
          <button 
            onClick={() => setShowHistoryModal(true)}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Bookmark className="w-4 h-4" />
            歷史紀錄 ({history.length})
          </button>
        </nav>

        {/* Zone 3: Primary actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="切換深色模式"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
          
          <button
            onClick={() => setShowHistoryModal(true)}
            className="md:hidden px-3 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg"
          >
            紀錄 ({history.length})
          </button>
          
          <a
            href="#generator-form"
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            立即創作
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-8 sm:p-12 shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.25),transparent_50%)]" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" /> 專為老師與學生打造的社群發文利器
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-balance">
              把每一份師生的努力與感動，化作最動人的社群篇章
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              上傳活動照片，填寫指導老師與學生團隊，一秒生成充滿溫度、省思與影響力的 Facebook、Instagram 與 Threads 文案與重點摘要。
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#generator-form"
                className="px-5 py-2.5 rounded-xl bg-white text-slate-900 font-semibold text-sm hover:bg-slate-100 transition-colors shadow-md flex items-center gap-2"
              >
                開始製作文案 <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#preset-section"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/20 transition-colors backdrop-blur-sm"
              >
                套用熱門範本
              </a>
            </div>
          </div>
        </section>

        {/* Quick Presets Section */}
        <section id="preset-section" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                一鍵套用教育範本
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                點擊下方範本快速填入資料，體驗 AI 產出效果
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SAMPLE_PRESETS.map((preset, idx) => {
              const styleInfo = getStyleLabel(preset.style);
              const StyleIcon = styleInfo.icon;
              return (
                <div
                  key={idx}
                  onClick={() => loadPreset(preset)}
                  className="group bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        範本 0{idx + 1}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium flex items-center gap-1 ${styleInfo.color}`}>
                        <StyleIcon className="w-3 h-3" />
                        {styleInfo.label}
                      </span>
                    </div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {preset.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {preset.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>指導：{preset.teacher}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-medium group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      套用 <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <div id="generator-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Form Panel (7 Cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                社群貼文參數設定
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                上傳照片並填寫活動與師生資訊，為您量身打造極具感染力的文案
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs sm:text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-6">
              
              {/* 1. Upload Photo */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  1. 上傳活動或專案照片
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                      <Upload className="w-8 h-8 mb-2 text-indigo-600 dark:text-indigo-400" />
                      <p className="mb-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
                        點擊上傳照片或將檔案拖曳至此
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        支援 PNG, JPG, WEBP (最大 10MB)
                      </p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>

                  {photoPreview && (
                    <div className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 shadow-sm group">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setPhotoPreview(''); setPhotoBase64(''); setPhotoMimeType(''); }}
                        className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-medium"
                      >
                        移除照片
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Inputs: Title, Teacher, Students, School */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    2. 活動 / 專案標題 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例：高二物聯網專題：智慧溫室監控系統發表"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-indigo-600" /> 指導老師
                  </label>
                  <input
                    type="text"
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    placeholder="例：林美華 老師"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-indigo-600" /> 學生 / 團隊成員
                  </label>
                  <input
                    type="text"
                    value={students}
                    onChange={(e) => setStudents(e.target.value)}
                    placeholder="例：陳小明、王大同"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <School className="w-3.5 h-3.5 text-indigo-600" /> 學校 / 單位名稱
                  </label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="例：臺北市立第一高級中學"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* 3. Style Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  3. 選擇貼文風格
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'touching', label: '感人溫馨', icon: Heart, desc: '強調情感與汗水' },
                    { id: 'reflective', label: '深度省思', icon: Lightbulb, desc: '啟發思考與轉念' },
                    { id: 'inspirational', label: '激勵人心', icon: Flame, desc: '突破挑戰與熱血' },
                    { id: 'professional', label: '專業成果', icon: Award, desc: '學術與競賽亮點' },
                    { id: 'grateful', label: '溫暖感恩', icon: Smile, desc: '感謝師長與同儕' },
                  ].map((s) => {
                    const Icon = s.icon;
                    const isSelected = style === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStyle(s.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between space-y-1 ${
                          isSelected 
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 shadow-sm' 
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold flex items-center gap-1.5">
                            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                            {s.label}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {s.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Custom Prompt (Optional) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  4. 補充說明或特定要求（選填）
                </label>
                <textarea
                  rows={2}
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="例：請特別提及我們在比賽前一晚熬夜除蟲的過程，字數希望在300字左右..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>AI 正在為您精心撰寫文案中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>立即生成社群貼文與重點摘要</span>
                  </>
                )}
              </button>

            </form>
          </div>

          {/* Right Result & Preview Panel (5 Cols) */}
          <div id="result-section" className="lg:col-span-5 space-y-6">
            
            {/* If no result yet */}
            {!generatedPost && !loading && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  尚無生成的貼文
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  請於左側填寫活動標題與師生資訊（或點擊上方任一快速範本），點擊「立即生成社群貼文」即可在此預覽與複製。
                </p>
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
                </div>
                <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
              </div>
            )}

            {/* Result Display */}
            {generatedPost && !loading && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-6">
                
                {/* Header tabs for platform preview */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium">
                    {(['facebook', 'instagram', 'threads', 'line'] as const).map((plat) => (
                      <button
                        key={plat}
                        onClick={() => setPreviewPlatform(plat)}
                        className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                          previewPlatform === plat 
                            ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-bold' 
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {plat === 'facebook' && '📘 FB'}
                        {plat === 'instagram' && '📸 IG'}
                        {plat === 'threads' && '🧵 Threads'}
                        {plat === 'line' && '💬 Line'}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => copyToClipboard(
                      `${generatedPost.postTitle}\n\n${generatedPost.postBody}\n\n${generatedPost.hashtags.join(' ')}`,
                      'all'
                    )}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    {copiedSection === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSection === 'all' ? '已複製全文' : '一鍵複製全文'}</span>
                  </button>
                </div>

                {/* Preview Card Content */}
                <div className="p-6 space-y-6">
                  
                  {/* Photo Preview if available */}
                  {photoPreview && (
                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-video bg-slate-100 dark:bg-slate-800">
                      <img src={photoPreview} alt="Activity" className="w-full h-full object-cover" />
                      <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                        <p className="text-xs font-medium drop-shadow">
                          💬 圖卡金句：{generatedPost.photoCaption}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Post Title */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        貼文標題 / 導言
                      </span>
                      <button
                        onClick={() => copyToClipboard(generatedPost.postTitle, 'title')}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        {copiedSection === 'title' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedSection === 'title' ? '已複製' : '複製標題'}
                      </button>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {generatedPost.postTitle}
                    </h4>
                  </div>

                  {/* Post Body */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        貼文內文
                      </span>
                      <button
                        onClick={() => copyToClipboard(generatedPost.postBody, 'body')}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        {copiedSection === 'body' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedSection === 'body' ? '已複製' : '複製內文'}
                      </button>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {generatedPost.postBody}
                    </div>
                  </div>

                  {/* Key Highlights */}
                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> 重點摘要與亮點
                    </span>
                    <ul className="space-y-2">
                      {generatedPost.keyHighlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-amber-50/50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-200/60 dark:border-amber-900/40">
                          <span className="text-amber-600 font-bold">0{idx + 1}.</span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Hashtags */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5 text-indigo-600" /> 推薦 Hashtags
                      </span>
                      <button
                        onClick={() => copyToClipboard(generatedPost.hashtags.join(' '), 'tags')}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        {copiedSection === 'tags' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedSection === 'tags' ? '已複製' : '複製標籤'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedPost.hashtags.map((tag, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Call to Action */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      💬 粉絲互動問句
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 italic">
                      "{generatedPost.callToAction}"
                    </p>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[80vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-indigo-600" />
                  歷史文案紀錄 ({history.length})
                </h3>
                <p className="text-xs text-slate-500">儲存在本機瀏覽器的過往創作</p>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm font-bold p-2"
              >
                ✕ 關閉
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">目前尚無歷史紀錄</p>
                  <p className="text-xs mt-1">您產出的所有貼文都會自動儲存於此。</p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setTitle(item.title);
                      setTeacher(item.teacher);
                      setStudents(item.students);
                      setStyle(item.style);
                      setGeneratedPost(item.post);
                      if (item.photoUrl) setPhotoPreview(item.photoUrl);
                      setShowHistoryModal(false);
                    }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/40 transition-all cursor-pointer flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          {item.timestamp}
                        </span>
                        <span className="text-xs text-slate-500">指導：{item.teacher || '未填'}</span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {item.post.postTitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                        title="刪除紀錄"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
        <p>社群貼文小幫手 · 讓每一份教育的用心與成果被世界看見</p>
        <p>Powered by Google AI Studio & Gemini 4 Hydrogen</p>
      </footer>

    </div>
  );
}
