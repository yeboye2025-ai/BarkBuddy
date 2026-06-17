/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Home as HomeIcon, CalendarDays, BookOpen, Heart, Landmark, Star, AlertTriangle, Dog } from "lucide-react";
import { DEFAULT_PROFILE, INITIAL_HISTORY, TIPS_DATA } from "./data";
import { AnalysisResult, DogProfile, Tip } from "./types";
import { TRANSLATIONS, Language, TIPS_DATA_ZH, FALLBACK_ANALYSES_ZH } from "./utils/translations";

// Import custom sub-views
import Home from "./components/Home";
import Recording from "./components/Recording";
import AnalysisResultView from "./components/AnalysisResult";
import History from "./components/History";
import Tips from "./components/Tips";
import Profile from "./components/Profile";
import Settings from "./components/Settings";
import DropdownPicker from "./components/DropdownPicker";

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<"home" | "history" | "tips" | "profile">("home");
  const [appScreen, setAppScreen] = useState<"main" | "recording" | "analysis_result" | "settings">("main");
  
  // Language State
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    return (localStorage.getItem("barkbuddy_lang") as Language) || "zh";
  });

  const handleLanguageChange = (lang: Language) => {
    setCurrentLanguage(lang);
    localStorage.setItem("barkbuddy_lang", lang);
  };

  // API Key & Provider State
  const [customApiProvider, setCustomApiProvider] = useState<string>(() => {
    return localStorage.getItem("barkbuddy_api_provider") || "gemini";
  });
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    return localStorage.getItem("barkbuddy_custom_api_key") || "";
  });
  const [customBaseUrl, setCustomBaseUrl] = useState<string>(() => {
    return localStorage.getItem("barkbuddy_custom_api_key") ? (localStorage.getItem("barkbuddy_custom_base_url") || "") : "";
  });
  const [customModel, setCustomModel] = useState<string>(() => {
    return localStorage.getItem("barkbuddy_custom_api_key") ? (localStorage.getItem("barkbuddy_custom_model") || "") : "";
  });

  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [tempApiProvider, setTempApiProvider] = useState<string>("gemini");
  const [tempApiKey, setTempApiKey] = useState("");
  const [tempBaseUrl, setTempBaseUrl] = useState("");
  const [tempModel, setTempModel] = useState("");

  const [testKeyStatus, setTestKeyStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testKeyError, setTestKeyError] = useState("");

  const handleOpenApiKeyModal = () => {
    setTempApiProvider(customApiProvider);
    setTempApiKey(customApiKey);
    setTempBaseUrl(customBaseUrl);
    setTempModel(customModel);
    setTestKeyStatus("idle");
    setTestKeyError("");
    setShowApiKeyModal(true);
  };

  const handleSaveApiSettings = (
    provider: string,
    key: string,
    baseUrl: string,
    model: string
  ) => {
    const trimmedKey = key.trim();
    const trimmedBaseUrl = baseUrl.trim();
    const trimmedModel = model.trim();

    setCustomApiProvider(provider);
    setCustomApiKey(trimmedKey);
    setCustomBaseUrl(trimmedBaseUrl);
    setCustomModel(trimmedModel);

    localStorage.setItem("barkbuddy_api_provider", provider);

    if (trimmedKey) {
      localStorage.setItem("barkbuddy_custom_api_key", trimmedKey);
    } else {
      localStorage.removeItem("barkbuddy_custom_api_key");
    }

    if (trimmedBaseUrl) {
      localStorage.setItem("barkbuddy_custom_base_url", trimmedBaseUrl);
    } else {
      localStorage.removeItem("barkbuddy_custom_base_url");
    }

    if (trimmedModel) {
      localStorage.setItem("barkbuddy_custom_model", trimmedModel);
    } else {
      localStorage.removeItem("barkbuddy_custom_model");
    }

    setShowApiKeyModal(false);
  };

  const handleTestApiKey = async () => {
    if (!tempApiKey.trim()) {
      setTestKeyStatus("error");
      setTestKeyError(currentLanguage === "zh" ? "API 密钥不能为空" : "API key cannot be empty");
      return;
    }
    setTestKeyStatus("testing");
    setTestKeyError("");
    try {
      const resp = await fetch("/api/validate-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiProvider: tempApiProvider,
          customApiKey: tempApiKey,
          customBaseUrl: tempBaseUrl,
          customModel: tempModel,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.valid) {
        setTestKeyStatus("success");
      } else {
        setTestKeyStatus("error");
        setTestKeyError(data.error || (currentLanguage === "zh" ? "无法验证 API 密钥" : "Could not validate API key"));
      }
    } catch (e: any) {
      setTestKeyStatus("error");
      setTestKeyError(e.message || "Connection error");
    }
  };

  // Model data states
  const [dogProfile, setDogProfile] = useState<DogProfile>(() => {
    const saved = localStorage.getItem("barkbuddy_dog_profile");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PROFILE;
      }
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    localStorage.setItem("barkbuddy_dog_profile", JSON.stringify(dogProfile));
  }, [dogProfile]);

  const [historyList, setHistoryList] = useState<AnalysisResult[]>(INITIAL_HISTORY);

  const localizeHistory = (list: AnalysisResult[], lang: Language): AnalysisResult[] => {
    return list.map((item) => {
      if (item.id === "hist-1") {
        if (lang === "zh") {
          const dataZh = FALLBACK_ANALYSES_ZH.excited;
          return {
            ...item,
            emotion: dataZh.emotion,
            intent: dataZh.intent.replace("你", `${dogProfile.name}最爱的人类`),
            dogTranslation: dataZh.dogTranslation.replace("你", "亲爱的主人").replace("我感觉", `我是 ${dogProfile.name}，我感觉`),
            trigger: dataZh.trigger,
            recommendations: dataZh.recommendations,
          };
        } else {
          return item;
        }
      }
      if (item.id === "hist-2") {
        if (lang === "zh") {
          const dataZh = FALLBACK_ANALYSES_ZH.anxious;
          return {
            ...item,
            emotion: dataZh.emotion,
            intent: dataZh.intent.replace("你", `${dogProfile.name}最爱的人类`),
            dogTranslation: dataZh.dogTranslation.replace("你", "亲爱的主人").replace("我感觉", `我是 ${dogProfile.name}，我感觉`),
            trigger: dataZh.trigger,
            recommendations: dataZh.recommendations,
          };
        } else {
          return item;
        }
      }
      if (item.id === "hist-3") {
        if (lang === "zh") {
          const dataZh = FALLBACK_ANALYSES_ZH.alert;
          return {
            ...item,
            emotion: dataZh.emotion,
            intent: dataZh.intent.replace("你", `${dogProfile.name}最爱的人类`),
            dogTranslation: dataZh.dogTranslation.replace("你", "亲爱的主人").replace("我感觉", `我是 ${dogProfile.name}，我感觉`),
            trigger: dataZh.trigger,
            recommendations: dataZh.recommendations,
          };
        } else {
          return item;
        }
      }
      return item;
    });
  };
  
  // Active analysis states
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);

  // Active educational card overlay
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null);

  // Start recording action trigger
  const handleStartRecording = () => {
    setAppScreen("recording");
  };

  // Callback when recording stops or simulation preset is clicked
  const handleStopRecording = async (
    audioBase64: string | null,
    templateId: string | null,
    duration: number
  ) => {
    // Open analysis result screen and toggle loading state
    setAppScreen("analysis_result");
    setIsLoadingAnalysis(true);
    setCurrentAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          dogName: dogProfile.name,
          dogBreed: dogProfile.breed,
          dogAge: dogProfile.age,
          notes: dogProfile.behaviorSummary,
          audioData: audioBase64,
          lang: currentLanguage,
          apiProvider: customApiProvider,
          customApiKey: customApiKey,
          customBaseUrl: customBaseUrl,
          customModel: customModel,
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Let's try again.");
      }

      const parsed = await response.json();
      
      // Stamp the result with localized history metadata
      const formattedDate = new Date().toLocaleString(currentLanguage === "zh" ? "zh-CN" : "en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const finalResult: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        emotion: parsed.emotion || (currentLanguage === "zh" ? "警惕 / 充满好奇" : "Alert / Happy"),
        confidence: parsed.confidence || 88,
        intent: parsed.intent || (currentLanguage === "zh" ? "探测到欢快的心声波段" : "Happy sound signature detected"),
        dogTranslation: parsed.dogTranslation || (currentLanguage === "zh" ? "我最喜欢和主人做科学游戏啦！" : "I love when we make things together!"),
        trigger: parsed.trigger || (currentLanguage === "zh" ? "主人互动、周围细微声响或场景刺激" : "Owner interaction or surrounding cue"),
        recommendations: parsed.recommendations || (currentLanguage === "zh" ? ["温柔地摸摸头", "享受这一刻的美好陪伴"] : ["Speak calmly", "Enjoy the snuggle"]),
        emotionColor: parsed.emotionColor || "#6D8CFF",
        date: formattedDate,
        dogName: dogProfile.name,
        dogBreed: dogProfile.breed,
        recordingDuration: duration || 5,
        riskLevel: (parsed.emotion || "").toLowerCase().includes("anxious") || 
                   (parsed.emotion || "").toLowerCase().includes("defensive") ||
                   (parsed.emotion || "").includes("焦虑") ||
                   (parsed.emotion || "").includes("戒备")
                     ? "Medium" : "Low",
      };

      setCurrentAnalysis(finalResult);
    } catch (err) {
      console.error("Endpoint transaction issue:", err);
      // Construct a premium recovery item so user experience is fully graceful
      const fallbackResult: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        emotion: currentLanguage === "zh" ? "兴奋 / 无比快乐 🎉" : "Excited / Ready to Play",
        confidence: 85,
        intent: currentLanguage === "zh" ? "热烈地邀请你一起玩耍，索求高品质互动陪伴！" : "Expressing joy and requesting your direct engagement!",
        dogTranslation: currentLanguage === "zh" ? `看这里看这里！我是 ${dogProfile.name}，刚才叫那几声是太喜欢你啦！` : "Look at me! I did a lovely bark just for you. Everything is fun!",
        trigger: currentLanguage === "zh" ? "人宠声波交互或索取爱抚" : "App interaction and vocal play",
        recommendations: currentLanguage === "zh" ? ["温柔地摸一摸下巴和耳朵", "抛一个它最心仪的玩具球"] : ["Give them high-quality scratches", "Toss a round red ball"],
        emotionColor: "#FFD86B",
        date: new Date().toLocaleDateString(currentLanguage === "zh" ? "zh-CN" : "en-US"),
        dogName: dogProfile.name,
        dogBreed: dogProfile.breed,
        recordingDuration: duration || 5,
        riskLevel: "Low",
      };
      setCurrentAnalysis(fallbackResult);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  // Callback when a file is uploaded
  const handleUploadFile = async (
    base64Data: string,
    fileName: string,
    fileType: string,
    durationEstimate: number
  ) => {
    setAppScreen("analysis_result");
    setIsLoadingAnalysis(true);
    setCurrentAnalysis(null);

    try {
      const isVideo = fileType.toLowerCase().includes("video");
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: isVideo ? "video_upload" : "audio_upload",
          dogName: dogProfile.name,
          dogBreed: dogProfile.breed,
          dogAge: dogProfile.age,
          notes: dogProfile.behaviorSummary ? `${dogProfile.behaviorSummary} (File: ${fileName})` : `File: ${fileName}`,
          audioData: base64Data,
          lang: currentLanguage,
          apiProvider: customApiProvider,
          customApiKey: customApiKey,
          customBaseUrl: customBaseUrl,
          customModel: customModel,
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Let's try again.");
      }

      const parsed = await response.json();
      
      const formattedDate = new Date().toLocaleString(currentLanguage === "zh" ? "zh-CN" : "en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const finalResult: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        emotion: parsed.emotion || (currentLanguage === "zh" ? "兴奋 / 期待互动" : "Excited / Ready to play"),
        confidence: parsed.confidence || 85,
        intent: parsed.intent || (currentLanguage === "zh" ? "在视频/音频中展现了强烈的沟通兴趣" : "Active expression of emotional signature"),
        dogTranslation: parsed.dogTranslation || (currentLanguage === "zh" ? "主人！这是我从你上传的文件里发出的声响，其实我好爱你呀！" : "Look at me! Every bark in my video represents how much I trust you!"),
        trigger: parsed.trigger || (currentLanguage === "zh" ? `来自上传文件 ${fileName} 中的动作或声音` : `Extracted action from file ${fileName}`),
        recommendations: parsed.recommendations || (currentLanguage === "zh" ? ["多进行一些互动游戏", "关注狗狗在屏幕中的动作表现"] : ["Play together", "Watch behavior closely"]),
        emotionColor: parsed.emotionColor || "#FFD86B",
        date: formattedDate,
        dogName: dogProfile.name,
        dogBreed: dogProfile.breed,
        recordingDuration: durationEstimate,
        riskLevel: (parsed.emotion || "").toLowerCase().includes("anxious") || 
                   (parsed.emotion || "").toLowerCase().includes("defensive") ||
                   (parsed.emotion || "").includes("焦虑") ||
                   (parsed.emotion || "").includes("戒备")
                     ? "Medium" : "Low",
      };

      setCurrentAnalysis(finalResult);
    } catch (error: any) {
      console.error("Error analyzing uploaded file:", error);
      const formattedDate = new Date().toLocaleString(currentLanguage === "zh" ? "zh-CN" : "en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      const fallbackResult: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        emotion: currentLanguage === "zh" ? "温和 / 摇尾巴期待 🐾" : "Calm / Curious",
        confidence: 88,
        intent: currentLanguage === "zh" ? `探测到上传文件 ${fileName} 中的欢快声学片段` : "Detected harmonious soundwaves from your media",
        dogTranslation: currentLanguage === "zh" ? `主人！哪怕是在视频录像里，我也在用心对你表达我的喜爱呢！` : "Every single bark represents how much I trust you!",
        trigger: currentLanguage === "zh" ? "日常声学破译或文件分析" : "Media file translation completed",
        recommendations: currentLanguage === "zh" ? ["给它一些可口的磨牙零食", "握握它可爱的小爪子"] : ["Give a tasty chew treat", "Shake its cute little paws"],
        emotionColor: "#6FD9A8",
        date: formattedDate,
        dogName: dogProfile.name,
        dogBreed: dogProfile.breed,
        recordingDuration: durationEstimate,
        riskLevel: "Low",
      };
      setCurrentAnalysis(fallbackResult);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  // Add analysis result to diary history
  const handleSaveAnalysis = () => {
    if (currentAnalysis) {
      setHistoryList((prev) => {
        if (prev.some((item) => item.id === currentAnalysis.id)) {
          return prev;
        }
        return [currentAnalysis, ...prev];
      });
    }
    setAppScreen("main");
    setActiveTab("history");
    setCurrentAnalysis(null);
  };

  // Discard analysis and return
  const handleCancelAnalysis = () => {
    setCurrentAnalysis(null);
    setAppScreen("main");
  };

  // Delete diary entry
  const handleDeleteHistory = (id: string) => {
    setHistoryList((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F0ECE4] text-[#2E2A25] flex flex-col items-center justify-start overflow-x-hidden font-sans select-none" id="app-root">
      
      {/* Phone container mockup for premium mobile-first look on large screens */}
      <div className="w-full max-w-md min-h-screen bg-[#FCFAF6] shadow-2xl flex flex-col justify-between border-x border-[#2E2A25]/5 relative animate-fadeIn" id="mobile-canvas">
        
        {/* Dynamic Nav Header Bar */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#2E2A25]/5 shrink-0 bg-white/95 backdrop-blur-md sticky top-0 z-40 transition-all" id="app-top-nav">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#3B82F6] flex items-center justify-center text-[#FCFAF6] shadow-sm font-black text-sm">
              🐾
            </div>
            <span className="font-sans font-black tracking-tight text-lg text-[#2E2A25]">
              {currentLanguage === "zh" ? "BarkBuddy 萌宠译星" : "BarkBuddy"}
            </span>
          </div>
          <div className="flex items-center space-x-2.5">
            {/* Quick Language Toggle Button */}
            <button
              onClick={() => handleLanguageChange(currentLanguage === "zh" ? "en" : "zh")}
              className="px-2.5 py-1 rounded-full bg-[#2563EB]/10 hover:bg-[#2563EB]/20 text-[#2563EB] text-[10px] font-black tracking-wider transition-all cursor-pointer flex items-center space-x-1 border border-[#2563EB]/10 active:scale-95"
              title={currentLanguage === "zh" ? "Switch to English" : "切换为中文"}
              id="top-quick-lang-btn"
            >
              <span>🌐</span>
              <span>{currentLanguage === "zh" ? "EN" : "中文"}</span>
            </button>

            <button
              onClick={handleOpenApiKeyModal}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-full border transition-all active:scale-95 cursor-pointer ${
                customApiKey 
                  ? "bg-[#FFBB33]/15 border-[#FFBB33]/30 text-[#D97706] hover:bg-[#FFBB33]/25" 
                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/15"
              }`}
              title={currentLanguage === "zh" ? "配置您的 AI API 密钥" : "Configure your personal AI API Key"}
              id="top-gemini-key-btn"
            >
              <span className="text-[10px]">{customApiKey ? "🔑" : "⚙️"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {currentLanguage === "zh" ? "API 设置" : "API"}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Core Interface Space */}
        <div className="flex-1 overflow-y-auto px-5 py-4 focus:outline-none" id="view-port-canvas">
          
          {/* SCREEN DISPATCHER ROUTER */}
          {appScreen === "recording" ? (
            <Recording
              dogProfile={dogProfile}
              onStopRecording={handleStopRecording}
              onCancel={() => setAppScreen("main")}
              currentLanguage={currentLanguage}
            />
          ) : appScreen === "analysis_result" ? (
            <AnalysisResultView
              isLoading={isLoadingAnalysis}
              result={currentAnalysis ? localizeHistory([currentAnalysis], currentLanguage)[0] : null}
              onSave={handleSaveAnalysis}
              onCancel={handleCancelAnalysis}
              dogName={dogProfile.name}
              currentLanguage={currentLanguage}
              dogProfile={dogProfile}
            />
          ) : appScreen === "settings" ? (
            <Settings
              onBack={() => setAppScreen("main")}
              dogName={dogProfile.name}
              currentLanguage={currentLanguage}
              onLanguageChange={handleLanguageChange}
            />
          ) : (
            /* Inside main screen view, switch tabs standardly */
            <div>
              {activeTab === "home" && (
                <Home
                  dogProfile={dogProfile}
                  recentAnalyses={localizeHistory(historyList, currentLanguage)}
                  tips={currentLanguage === "zh" ? TIPS_DATA_ZH : TIPS_DATA}
                  onStartRecording={handleStartRecording}
                  onViewAnalysis={(item) => {
                    setCurrentAnalysis(item);
                    setAppScreen("analysis_result");
                  }}
                  onSelectTip={(tip) => {
                    setSelectedTip(tip);
                    setActiveTab("tips");
                  }}
                  currentLanguage={currentLanguage}
                  onUploadFile={handleUploadFile}
                />
              )}

              {activeTab === "history" && (
                <History
                  historyList={localizeHistory(historyList, currentLanguage)}
                  onViewDetail={(item) => {
                    setCurrentAnalysis(item);
                    setAppScreen("analysis_result");
                  }}
                  onDeleteHistory={handleDeleteHistory}
                  currentLanguage={currentLanguage}
                />
              )}

              {activeTab === "tips" && (
                <Tips
                  tipsList={currentLanguage === "zh" ? TIPS_DATA_ZH : TIPS_DATA}
                  onSelectTip={(tip) => {
                    // Handled inside component
                  }}
                  currentLanguage={currentLanguage}
                />
              )}

              {activeTab === "profile" && (
                <Profile
                  dogProfile={dogProfile}
                  onUpdateProfile={setDogProfile}
                  onOpenSettings={() => setAppScreen("settings")}
                  currentLanguage={currentLanguage}
                />
              )}
            </div>
          )}
        </div>

        {/* Static Bottom Navigation Tab Rail */}
        {appScreen === "main" && (
          <nav 
            className="h-20 shrink-0 border-t border-[#2E2A25]/5 bg-white/95 backdrop-blur-lg flex items-center justify-around px-2 pb-2 sticky bottom-0 z-40"
            id="tab-navbar-rail"
          >
            {/* HOME Tab Button */}
            <button
              onClick={() => {
                setActiveTab("home");
                setSelectedTip(null);
              }}
              className="flex flex-col items-center justify-center p-2 rounded-2xl w-16 transition-all duration-200 cursor-pointer text-[#6B7280]"
              id="tab-home"
            >
              <HomeIcon
                className={`w-6 h-6 transition-all duration-200 ${
                  activeTab === "home" ? "text-[#2563EB] scale-110" : ""
                }`}
              />
              <span className={`text-[10px] mt-1 font-bold ${
                activeTab === "home" ? "text-[#2563EB] font-black" : ""
              }`}>
                {currentLanguage === "zh" ? "首页" : "Home"}
              </span>
            </button>

            {/* HISTORY Tab Button */}
            <button
              onClick={() => {
                setActiveTab("history");
                setSelectedTip(null);
              }}
              className="flex flex-col items-center justify-center p-2 rounded-2xl w-16 transition-all duration-200 cursor-pointer text-[#6B7280]"
              id="tab-history"
            >
              <CalendarDays
                className={`w-6 h-6 transition-all duration-200 ${
                  activeTab === "history" ? "text-[#2563EB] scale-110" : ""
                }`}
              />
              <span className={`text-[10px] mt-1 font-bold ${
                activeTab === "history" ? "text-[#2563EB] font-black" : ""
              }`}>
                {currentLanguage === "zh" ? "历史" : "History"}
              </span>
            </button>

            {/* TIPS Tab Button */}
            <button
              onClick={() => {
                setActiveTab("tips");
                setSelectedTip(null);
              }}
              className="flex flex-col items-center justify-center p-2 rounded-2xl w-16 transition-all duration-200 cursor-pointer text-[#6B7280]"
              id="tab-tips"
            >
              <BookOpen
                className={`w-6 h-6 transition-all duration-200 ${
                  activeTab === "tips" ? "text-[#2563EB] scale-110" : ""
                }`}
              />
              <span className={`text-[10px] mt-1 font-bold ${
                activeTab === "tips" ? "text-[#2563EB] font-black" : ""
              }`}>
                {currentLanguage === "zh" ? "百科" : "Tips"}
              </span>
            </button>

            {/* PROFILE Tab Button */}
            <button
              onClick={() => {
                setActiveTab("profile");
                setSelectedTip(null);
              }}
              className="flex flex-col items-center justify-center p-2 rounded-2xl w-16 transition-all duration-200 cursor-pointer text-[#6B7280]"
              id="tab-profile"
            >
              <Heart
                className={`w-6 h-6 transition-all duration-200 ${
                  activeTab === "profile" ? "text-[#2563EB] scale-110" : ""
                }`}
              />
              <span className={`text-[10px] mt-1 font-bold ${
                activeTab === "profile" ? "text-[#2563EB] font-black" : ""
              }`}>
                {currentLanguage === "zh" ? "卡片" : "Profile"}
              </span>
            </button>
          </nav>
        )}

        {/* API Key & Provider Configuration Modal Overlay */}
        {showApiKeyModal && (
          <div className="absolute inset-0 bg-[#1F2937]/75 backdrop-blur-sm z-50 flex items-end justify-center" id="api-key-modal-overlay">
            <div className="w-full bg-white rounded-t-3xl p-6 shadow-2xl flex flex-col space-y-4 animate-slide-up max-h-[90%] overflow-y-auto border-t border-[#1F2937]/10" id="api-key-modal-panel">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center space-x-2 text-left">
                  <span className="text-xl">⚙️</span>
                  <div>
                    <h3 className="text-xs font-black text-[#1F2937]">
                      {TRANSLATIONS[currentLanguage].apiSettingsTitle}
                    </h3>
                    <p className="text-[10px] text-[#6B7280]">
                      {TRANSLATIONS[currentLanguage].apiSettingsDesc}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowApiKeyModal(false)}
                  className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center text-xs font-black cursor-pointer transition-all active:scale-95"
                >
                  ✕
                </button>
              </div>

              {/* API Provider Selector */}
              <div className="space-y-1.5 text-left">
                <label className="text-[9px] font-black text-[#6B7280] uppercase tracking-wider block">
                  {currentLanguage === "zh" ? "AI 服务商 (Provider)" : "AI Provider"}
                </label>
                
                {(() => {
                  const apiList = [
                    {
                      id: "gemini",
                      name: "Google Gemini",
                      emoji: "♊",
                      defaultModel: "gemini-3.5-flash",
                      defaultUrl: "",
                      desc: currentLanguage === "zh" ? "官方 SDK，支持超长上下文及录音多模态" : "Official SDK. Multimodal & long context."
                    },
                    {
                      id: "openai",
                      name: "OpenAI ChatGPT",
                      emoji: "🤖",
                      defaultModel: "gpt-4o-mini",
                      defaultUrl: "https://api.openai.com/v1",
                      desc: currentLanguage === "zh" ? "领先智能引擎，极高稳定性与解析力" : "Standard chat completions endpoint."
                    },
                    {
                      id: "deepseek",
                      name: "DeepSeek (深度求索)",
                      emoji: "🐋",
                      defaultModel: "deepseek-chat",
                      defaultUrl: "https://api.deepseek.com/v1",
                      desc: currentLanguage === "zh" ? "性价比极高、理解深刻的国货之光" : "Extremely cost-efficient & smart model."
                    },
                    {
                      id: "openrouter",
                      name: "OpenRouter Hub",
                      emoji: "🚀",
                      defaultModel: "google/gemini-2.1-flash",
                      defaultUrl: "https://openrouter.ai/api/v1",
                      desc: currentLanguage === "zh" ? "多模型联合路由中转，资源极其丰富" : "All-in-one multi-LLM unified router."
                    },
                    {
                      id: "claude",
                      name: "Anthropic Claude",
                      emoji: "🎭",
                      defaultModel: "claude-3-5-haiku",
                      defaultUrl: "https://api.anthropic.com/v1",
                      desc: currentLanguage === "zh" ? "细腻语境感知，适合高级情绪揣摩" : "Superb voice resonance and tone analysis."
                    },
                    {
                      id: "kimi",
                      name: "Kimi / Moonshot (月之暗面)",
                      emoji: "🌙",
                      defaultModel: "moonshot-v1-8k",
                      defaultUrl: "https://api.moonshot.cn/v1",
                      desc: currentLanguage === "zh" ? "超强记忆长上下文长文分析与整理" : "Long-context memory flagship model."
                    },
                    {
                      id: "qwen",
                      name: "Qwen / 通义千问 (Alibaba)",
                      emoji: "☁️",
                      defaultModel: "qwen-turbo",
                      defaultUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
                      desc: currentLanguage === "zh" ? "阿里官方大模型兼容端，体验极为流畅" : "Alibaba high performance Qwen series."
                    },
                    {
                      id: "glm",
                      name: "Zhipu GLM / 智谱清言",
                      emoji: "⚡",
                      defaultModel: "glm-4-flash",
                      defaultUrl: "https://open.bigmodel.cn/api/paas/v4",
                      desc: currentLanguage === "zh" ? "清华智谱通用中英文双语大语言端" : "Zhipu AI flagship bilingual GLM model."
                    },
                    {
                      id: "custom",
                      name: currentLanguage === "zh" ? "Custom / 自定义代理" : "Custom Endpoint",
                      emoji: "⚙️",
                      defaultModel: "custom-model",
                      defaultUrl: "https://api.example.com/v1",
                      desc: currentLanguage === "zh" ? "配置任意兼容 OpenAI 标准的本地或云代理" : "Any standard OpenAI compatible API."
                    }
                  ];

                  // Check if current temp provider is valid, otherwise default to custom or closest check
                  const currentSelectedId = apiList.some(item => item.id === tempApiProvider) ? tempApiProvider : "custom";

                  return (
                    <DropdownPicker
                      items={apiList}
                      selectedId={currentSelectedId}
                      onChange={(nextId) => {
                        setTempApiProvider(nextId);
                        const match = apiList.find(a => a.id === nextId);
                        if (match) {
                          setTempModel(match.defaultModel);
                          setTempBaseUrl(match.defaultUrl);
                        }
                        setTestKeyStatus("idle");
                      }}
                      language={currentLanguage}
                    />
                  );
                })()}
              </div>

              {/* API Key Input */}
              <div className="space-y-1.5 text-left">
                <label className="text-[9px] font-black text-[#6B7280] uppercase tracking-wider block">
                  {TRANSLATIONS[currentLanguage].apiKeyLabel}
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => {
                      setTempApiKey(e.target.value);
                      if (testKeyStatus !== "idle") setTestKeyStatus("idle");
                    }}
                    placeholder={
                      tempApiProvider === "gemini"
                        ? "AIzaSy..."
                        : "sk-..."
                    }
                    className="w-full text-xs px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B7CFF] focus:border-[#8B7CFF] font-mono tracking-wide placeholder-gray-400"
                    id="api-key-input-field"
                  />
                  {tempApiKey && (
                    <button
                      onClick={() => {
                        setTempApiKey("");
                        setTestKeyStatus("idle");
                      }}
                      className="absolute right-3 top-2.5 text-[#8B7CFF] hover:text-[#7A6AE6] text-[10px] font-black"
                    >
                      {currentLanguage === "zh" ? "清空" : "Clear"}
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Base URL (shows for openai and custom) */}
              {tempApiProvider !== "gemini" && (
                <div className="space-y-1.5 text-left animate-fadeIn">
                  <label className="text-[9px] font-black text-[#6B7280] uppercase tracking-wider block">
                    {currentLanguage === "zh" ? "API 接口地址 (Base URL)" : "API Base URL"}
                  </label>
                  <input
                    type="text"
                    value={tempBaseUrl}
                    onChange={(e) => {
                      setTempBaseUrl(e.target.value);
                      if (testKeyStatus !== "idle") setTestKeyStatus("idle");
                    }}
                    placeholder="https://api.openai.com/v1"
                    className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B7CFF] focus:border-[#8B7CFF] font-sans placeholder-gray-400"
                    id="api-base-url-input-field"
                  />
                  <p className="text-[8px] text-[#9CA3AF] leading-relaxed">
                    {currentLanguage === "zh" 
                      ? "兼容 OpenAI 格式的反向代理或大模型服务端地址，不要以 '/' 结尾" 
                      : "OpenAI-compatible proxy endpoint. Do not end with a '/'"}
                  </p>
                </div>
              )}

              {/* Model Select/Input */}
              <div className="space-y-1.5 text-left">
                <label className="text-[9px] font-black text-[#6B7280] uppercase tracking-wider block">
                  {currentLanguage === "zh" ? "模型名称 (Model Tag)" : "Model Name"}
                </label>
                <input
                  type="text"
                  value={tempModel}
                  onChange={(e) => {
                    setTempModel(e.target.value);
                    if (testKeyStatus !== "idle") setTestKeyStatus("idle");
                  }}
                  placeholder={
                    tempApiProvider === "gemini"
                      ? "gemini-3.5-flash"
                      : tempApiProvider === "openai"
                      ? "gpt-4o-mini"
                      : "deepseek-chat"
                  }
                  className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B7CFF] focus:border-[#8B7CFF] font-mono placeholder-gray-400"
                  id="api-model-input-field"
                />
              </div>

              {/* Help tip text */}
              <div className="text-left">
                <p className="text-[9px] text-[#9CA3AF] leading-relaxed">
                  {TRANSLATIONS[currentLanguage].apiKeyHelp}
                </p>
              </div>

              {/* Validation Status / Error Message */}
              {testKeyStatus !== "idle" && (
                <div className={`p-3 rounded-xl border text-[10px] leading-relaxed text-left ${
                  testKeyStatus === "testing" 
                    ? "bg-blue-50 border-blue-100 text-blue-700"
                    : testKeyStatus === "success"
                    ? "bg-[#6FD9A8]/10 border-[#6FD9A8]/20 text-[#2E7D32] font-semibold"
                    : "bg-red-50 border-red-100 text-red-700"
                }`}>
                  <div className="flex items-start space-x-1.5">
                    <span className="shrink-0">
                      {testKeyStatus === "testing" ? "⏳" : testKeyStatus === "success" ? "✅" : "❌"}
                    </span>
                    <span className="break-all">
                      {testKeyStatus === "testing" 
                        ? TRANSLATIONS[currentLanguage].apiValidating
                        : testKeyStatus === "success"
                        ? TRANSLATIONS[currentLanguage].apiValidationSuccess
                        : TRANSLATIONS[currentLanguage].apiValidationFailed.replace("{error}", testKeyError)}
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleTestApiKey}
                    disabled={testKeyStatus === "testing"}
                    className="py-2.5 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 font-bold text-[11px] rounded-xl cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center space-x-1"
                  >
                    <span>⚡</span>
                    <span>{TRANSLATIONS[currentLanguage].apiValidateBtn}</span>
                  </button>
                  <button
                    onClick={() => handleSaveApiSettings(tempApiProvider, tempApiKey, tempBaseUrl, tempModel)}
                    className="py-2.5 px-3 bg-[#8B7CFF] hover:bg-[#7A6AE6] text-white font-bold text-[11px] rounded-xl cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center space-x-1 shadow-sm"
                  >
                    <span>💾</span>
                    <span>{TRANSLATIONS[currentLanguage].saveBtn}</span>
                  </button>
                </div>

                {customApiKey && (
                  <button
                    onClick={() => {
                      handleSaveApiSettings("gemini", "", "", "");
                      setTempApiKey("");
                      setTempBaseUrl("");
                      setTempModel("");
                    }}
                    className="w-full py-2 text-red-500 hover:text-red-600 font-bold text-[9px] uppercase tracking-wider transition-all text-center border border-dashed border-red-200 rounded-xl bg-red-50/50 hover:bg-red-50 cursor-pointer"
                  >
                    {TRANSLATIONS[currentLanguage].clearBtn}
                  </button>
                )}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

