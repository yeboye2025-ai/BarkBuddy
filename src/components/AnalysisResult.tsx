import React, { useState, useEffect } from "react";
import { Sparkles, MessageSquare, Check, CheckCircle2, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";
import { AnalysisResult, DogProfile } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";

interface AnalysisResultProps {
  isLoading: boolean;
  result: AnalysisResult | null;
  onSave: () => void;
  onCancel: () => void;
  dogName: string;
  currentLanguage: Language;
  dogProfile?: DogProfile;
}

export default function AnalysisResultView({
  isLoading,
  result,
  onSave,
  onCancel,
  dogName,
  currentLanguage,
  dogProfile,
}: AnalysisResultProps) {
  const [loadStage, setLoadStage] = useState(0);
  const t = TRANSLATIONS[currentLanguage];

  const loadingTexts = currentLanguage === "zh" ? [
    `正在解析 ${dogName} 的音轨特征...`,
    "正在自适应滤除背景噪音层...",
    "正在度量本次吠叫声波频率振幅...",
    "正在进行毛孩子情绪模型计算映射...",
    "Gemini AI 智能大脑重现翻译狗狗的心声...",
  ] : [
    `Listening to ${dogName}'s frequencies...`,
    "Filtering ambient noise layers...",
    "Analyzing bark pitch amplitude...",
    "Matching emotion signature index...",
    "Gemini AI translating barking thoughts...",
  ];

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadStage((prev) => (prev + 1) % loadingTexts.length);
      }, 1300);
      return () => clearInterval(interval);
    }
  }, [isLoading, loadingTexts.length]);

  if (isLoading || !result) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center p-6 space-y-8 animate-fadeIn h-full bg-[#FCFAF6]" id="analyzing-loader">
        {/* Animated loader core */}
        <div className="relative w-36 h-36 flex items-center justify-center" id="loader-spinner">
          <div className="absolute inset-0 rounded-full border-4 border-[#2563EB]/5 border-t-[#2563EB] animate-spin"></div>
          <div className="absolute inset-3 rounded-full border-4 border-dashed border-[#FF644E]/10 border-r-[#FF644E] animate-spin [animation-duration:3s]"></div>
          
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#2563EB]/5 to-[#FF644E]/5 flex items-center justify-center">
            <span className="text-4xl animate-bounce">🐶</span>
          </div>
        </div>

        <div className="text-center space-y-2 max-w-sm">
          <h3 className="text-lg font-black text-[#2E2A25] tracking-tight">
            {currentLanguage === "zh" ? "AI 情绪破译中..." : "AI Translation in Progress..."}
          </h3>
          <p className="text-sm font-bold text-[#2563EB] min-h-[40px] transition-all duration-300 px-4">
            {loadingTexts[loadStage]}
          </p>
          <p className="text-[11px] text-[#6B7280] leading-relaxed">
            {currentLanguage === "zh" 
              ? "依托 BarkBuddy AI 行为特征匹配，智能解译犬类吠声波段心声..." 
              : "Comparing unique bark frequencies with certified canine behavioral files."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6 pb-24 animate-fadeIn text-left bg-[#FCFAF6]" id="analyzed-result">
      
      {/* Header element with back and share buttons */}
      <div className="flex items-center justify-between pb-3 border-b border-[#2E2A25]/5" id="result-navbar">
        <button 
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-700 text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all active:scale-95"
        >
          <span>◀</span>
          <span>{currentLanguage === "zh" ? "返回" : "Analysis Result"}</span>
        </button>
        <span className="text-sm font-black text-[#2E2A25]">
          {currentLanguage === "zh" ? "叫声分析报告" : "Report Detail"}
        </span>
        <button 
          onClick={() => {
            // Trigger simple alert native share fallback or copy text
            navigator.clipboard.writeText(`BarkBuddy analyzed my dog's bark: ${result.emotion} (${result.confidence}% Confidence).`);
            alert(currentLanguage === "zh" ? "分析结论已经复制，您可以随时分享！" : "Copied analysis story summary!");
          }}
          className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-bold hover:bg-gray-200 cursor-pointer"
          title="Share result"
        >
          <span>🔗</span>
        </button>
      </div>

      {/* Circle profile picture and sentiment heading at the top */}
      <div className="flex flex-col items-center justify-center pt-2" id="result-hero-avatar">
        <div className="relative w-28 h-28 rounded-full border-4 border-white shadow-md bg-white overflow-hidden flex items-center justify-center">
          {/* Subtle concentric rings with color */}
          <div 
            className="absolute inset-0 rounded-full border-4 opacity-55 z-20 pointer-events-none"
            style={{ borderColor: result.emotionColor || '#FF644E' }}
          ></div>
          {dogProfile?.avatar ? (
            <img src={dogProfile.avatar} alt={dogName} className="w-full h-full object-cover rounded-full z-10" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-5xl select-none z-10">🐕</span>
          )}
        </div>

        <h3 className="text-xl font-black text-center text-[#2E2A25] mt-4 tracking-tight leading-none">
          {result.emotion}
        </h3>

        {/* Mockup styled confidence percentage progress bar */}
        <div className="w-full max-w-[200px] flex flex-col items-center mt-2.5 space-y-1">
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden border border-gray-100">
            <div 
              className="h-full rounded-full transition-all duration-1000" 
              style={{ 
                width: `${result.confidence}%`,
                backgroundColor: result.emotionColor || '#FF644E'
              }}
            ></div>
          </div>
          <p className="text-[10px] text-gray-400 font-extrabold text-center uppercase tracking-wider">
            {result.confidence}% {currentLanguage === "zh" ? "匹配置信度" : "Confidence"}
          </p>
        </div>
      </div>

      {/* Intent & Risk Card block */}
      <div className="bg-white rounded-3xl p-5 border border-[#2E2A25]/5 shadow-[0_4px_18px_rgba(46,42,37,0.02)] space-y-3" id="intent-risk-card">
        <div className="flex items-start justify-between space-x-3">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">
              {currentLanguage === "zh" ? "核心表达意图" : "DETECTED INTENT"}
            </span>
            <p className="text-sm font-extrabold text-[#2E2A25] leading-relaxed">
              {result.intent}
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 select-none ${
            result.riskLevel === "Medium" || result.riskLevel === "High"
              ? "bg-[#FFBB33]/15 text-[#D97706] border border-[#FFBB33]/25"
              : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
          }`}>
            {result.riskLevel === "Medium" || result.riskLevel === "High" 
              ? (currentLanguage === "zh" ? "▲ 中等风险" : "▲ Medium Risk") 
              : (currentLanguage === "zh" ? "● 低风险" : "● Low Risk")}
          </span>
        </div>

        <div className="h-px bg-gray-100"></div>

        <div className="flex items-center space-x-2 text-[10px] text-gray-500 pb-0.5">
          <span className="font-extrabold uppercase tracking-wider bg-gray-100 text-gray-400 px-2 py-0.5 rounded-lg text-[8px] shrink-0">
            {currentLanguage === "zh" ? "可能触发诱因" : "TRIGGER SUSPECTED"}
          </span>
          <span className="font-bold line-clamp-1 flex-1">{result.trigger}</span>
        </div>
      </div>

      {/* Dog Translation Chat card with comic watermark as shown in the mockup */}
      <div 
        className="rounded-3xl bg-white border border-[#2E2A25]/5 p-5 relative shadow-[0_4px_18px_rgba(46,42,37,0.02)] overflow-hidden" 
        id="dog-translation-card"
      >
        <span className="text-[9px] font-black text-[#FF644E] uppercase tracking-widest block mb-1">
          {currentLanguage === "zh" ? `🐾 ${dogName} 的语言译制` : `🐾 WHAT ${dogName} IS TRYING TO SAY`}
        </span>
        
        <p className="text-[14px] font-extrabold text-[#2E2A25] italic leading-relaxed font-sans pr-14 z-10 relative">
          "{result.dogTranslation}"
        </p>

        {/* Cute dog cartoon profile element positioned exactly on the bottom-right watermark background */}
        {dogProfile?.avatar ? (
          <img 
            src={dogProfile.avatar} 
            alt="watermark" 
            className="absolute right-3 bottom-0.5 w-12 h-12 object-cover rounded-full opacity-15 pointer-events-none transform translate-y-1 translate-x-1 scale-110 z-0" 
          />
        ) : (
          <div className="absolute right-3 bottom-0.5 text-5xl select-none opacity-20 pointer-events-none transform translate-y-2 translate-x-1 scale-100 z-0">
            🐕
          </div>
        )}
      </div>

      {/* Recommended Owner Actions */}
      <div className="space-y-2.5" id="recommendations-container">
        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">
          {t.recommendedActions}
        </h4>
        <div className="grid grid-cols-1 gap-2">
          {result.recommendations.map((action, idx) => (
            <div 
              key={idx}
              className="flex items-center space-x-3 p-3.5 rounded-2xl bg-white border border-[#2E2A25]/5 shadow-xs"
              id={`action-item-${idx}`}
            >
              <div className="w-5 h-5 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <span className="text-xs font-extrabold text-[#2E2A25] text-left leading-relaxed">{action}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer disclaimer section */}
      <div className="bg-gray-100/50 border border-gray-200/50 rounded-2xl p-4 text-[10px] text-[#8B8682] leading-relaxed flex items-start space-x-2">
        <span className="text-xs mt-0.5 shrink-0 select-none">🛡️</span>
        <span className="text-left font-medium leading-normal">
          {currentLanguage === "zh" 
            ? "友情提示：本叫声翻译报告基于 AI 声频对照模型，结果主要提供人宠娱乐消遣互动。若发现爱宠行为持续异常，请尽快咨询执业兽医师诊断。" 
            : "Disclaimer: Translated results are designed primary for companionship fun. Please consult a licensed professional veterinarian if your pet is showing critical distress."}
        </span>
      </div>

      {/* Double Button Footer Drawer */}
      <div className="flex items-center space-x-3 pt-4" id="analysis-actions">
        <button
          onClick={onCancel}
          className="flex-1 py-3.5 rounded-2xl bg-white border border-[#2E2A25]/10 text-xs font-black text-gray-500 hover:bg-gray-50 hover:text-[#2E2A25] transition-all cursor-pointer flex items-center justify-center space-x-1 shadow-sm active:scale-97"
        >
          <span>{currentLanguage === "zh" ? "丢弃重试" : "Discard"}</span>
        </button>

        <button
          onClick={onSave}
          className="flex-[2] py-3.5 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white text-xs font-black shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-1 active:scale-[0.98]"
          id="btn-save-analysis"
        >
          <span>{t.saveToHistory}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
