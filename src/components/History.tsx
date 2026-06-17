import React, { useState } from "react";
import { Search, Calendar, ShieldAlert, Award, ChevronRight, CornerDownRight, Trash2, ArrowLeft } from "lucide-react";
import { AnalysisResult } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";

interface HistoryProps {
  historyList: AnalysisResult[];
  onViewDetail: (item: AnalysisResult) => void;
  onDeleteHistory: (id: string) => void;
  currentLanguage: Language;
}

export default function History({ historyList, onViewDetail, onDeleteHistory, currentLanguage }: HistoryProps) {
  const [selectedItem, setSelectedItem] = useState<AnalysisResult | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmotionFilter, setSelectedEmotionFilter] = useState("all");

  const t = TRANSLATIONS[currentLanguage];

  const getTranslatedRisk = (risk: string) => {
    if (currentLanguage === "zh") {
      if (risk.toLowerCase().includes("low")) return "安全 (低风险)";
      if (risk.toLowerCase().includes("med") || risk.toLowerCase().includes("mod")) return "警惕 (中风险)";
      if (risk.toLowerCase().includes("high")) return "警告 (高风险)";
    }
    return risk + " Risk";
  };

  const filteredHistory = historyList.filter((item) => {
    const matchesSearch = item.emotion.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.dogTranslation.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedEmotionFilter === "all") return matchesSearch;
    return matchesSearch && item.emotion.toLowerCase().includes(selectedEmotionFilter.toLowerCase());
  });

  const getUniqueEmotions = () => {
    const set = new Set<string>();
    historyList.forEach((h) => {
      // Extract first word (e.g. "Anxious" from "Anxious / Lonely")
      const term = h.emotion.split(" ")[0];
      set.add(term);
    });
    return Array.from(set);
  };

  // 1. DETAIL VIEW SCREEN
  if (selectedItem) {
    return (
      <div className="flex flex-col space-y-6 animate-fadeIn pb-24 text-left" id="history-detail-subview">
        {/* Navigation bar banner */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSelectedItem(null)}
            className="w-10 h-10 rounded-full bg-[#F8F7F4] hover:bg-[#F0EFF9] flex items-center justify-center border border-[#1F2937]/5 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#1F2937]" />
          </button>
          <div>
            <h3 className="text-lg font-bold text-[#1F2937]">
              {currentLanguage === "zh" ? "翻译日记报告页" : "Diary Page Detail"}
            </h3>
            <p className="text-xs text-[#6B7280]">{selectedItem.date}</p>
          </div>
        </div>

        {/* Detailed Emotion Box */}
        <div 
          className="rounded-3xl p-6 border flex flex-col space-y-4 shadow-sm"
          style={{ 
            backgroundColor: `${selectedItem.emotionColor}20`,
            borderColor: `${selectedItem.emotionColor}45`
          }}
          id="detail-emotion-banner"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-[#1F2937] leading-none">
              {selectedItem.emotion}
            </h2>
            <span 
              className="px-3 py-1 rounded-xl text-xs font-bold text-white shadow-xs"
              style={{ backgroundColor: selectedItem.emotionColor }}
            >
              {selectedItem.confidence}% {currentLanguage === "zh" ? "置信度" : "Confidence"}
            </span>
          </div>
          
          <div className="h-px bg-black/5"></div>

          <div className="space-y-1">
            <p className="text-xs text-[#6B7280] uppercase font-bold tracking-wider">
              {currentLanguage === "zh" ? "可能的情愿意图" : "Underlying Intent"}
            </p>
            <p className="text-sm font-semibold text-[#1F2937] leading-relaxed">{selectedItem.intent}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#6B7280] uppercase font-bold tracking-wider">
              {currentLanguage === "zh" ? "情绪触发场景" : "Identified Trigger Event"}
            </p>
            <p className="text-sm font-medium text-[#1F2937] leading-relaxed">{selectedItem.trigger}</p>
          </div>
        </div>

        {/* Translation Bubble */}
        <div className="rounded-3xl bg-[#F8F7F4] border border-[#1F2937]/5 p-6 space-y-3 relative shadow-xs" id="detail-trans-shell">
          <span className="absolute -top-3.5 left-6 bg-[#FFB89A] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
            🐾 {currentLanguage === "zh" ? `${selectedItem.dogName} 表达的心声` : `What ${selectedItem.dogName} expressed`}
          </span>
          <div className="pt-2 flex items-start space-x-3">
            <span className="text-3xl shrink-0 select-none">💬</span>
            <p className="text-base font-semibold italic text-[#1F2937] leading-relaxed">
              "{selectedItem.dogTranslation}"
            </p>
          </div>
        </div>

        {/* Recommendations list */}
        <div className="space-y-3" id="detail-actions-tray">
          <h4 className="text-sm font-bold text-[#1F2937] uppercase tracking-wider">
            {t.recommendedActions}
          </h4>
          <div className="space-y-2">
            {selectedItem.recommendations.map((rec, i) => (
              <div 
                key={i} 
                className="flex items-center space-x-3 p-3.5 rounded-2xl bg-white border border-[#1F2937]/5 shadow-xs"
              >
                <div className="w-6 h-6 rounded-full bg-[#6FD9A8]/15 text-[#6FD9A8] flex items-center justify-center shrink-0">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <p className="text-xs font-bold text-[#1F2937]">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Delete Record Button Option */}
        <div className="pt-4 flex items-center justify-center">
          <button
            onClick={() => {
              onDeleteHistory(selectedItem.id);
              setSelectedItem(null);
            }}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-xs font-bold transition-all cursor-pointer"
            id="btn-delete-diary-entry"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.deleteRecord}</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. PRIMARY HISTORY LOG LIST SCREEN
  return (
    <div className="flex flex-col space-y-5 pb-24 animate-fadeIn text-left" id="historical-diary-view">
      
      {/* Search and Greet Summary */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">{t.puppyDiaryTitle}</h2>
        <p className="text-xs text-[#6B7280]">
          {currentLanguage === "zh" 
            ? "回顾和追踪您的爱犬历史音频解译、声讯记录趋势。" 
            : "Review past vocalizations and historical translation trends."}
        </p>
      </div>

      {/* Filter and Search Bar row */}
      <div className="flex flex-col md:flex-row gap-2" id="diary-filters">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-[#6B7280]/60" />
          <input
            type="text"
            placeholder={currentLanguage === "zh" ? "搜索萌犬心情翻译日记..." : "Search puppy translations..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:border-[#8B7CFF] focus:bg-white transition-all shadow-2xs"
          />
        </div>
        
        {/* Horizontal scrollable category pill row */}
        <div className="flex space-x-2.5 overflow-x-auto pb-1 scrollbar-hide select-none">
          <button
            onClick={() => setSelectedEmotionFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 shadow-2xs cursor-pointer ${
              selectedEmotionFilter === "all"
                ? "bg-[#8B7CFF] text-white"
                : "bg-[#F8F7F4] text-[#6B7280] border border-[#1F2937]/5"
            }`}
          >
            {currentLanguage === "zh" ? "全部情绪" : "All Moods"}
          </button>
          {getUniqueEmotions().map((emotion) => (
            <button
              key={emotion}
              onClick={() => setSelectedEmotionFilter(emotion)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 shadow-2xs cursor-pointer capitalize ${
                selectedEmotionFilter.toLowerCase() === emotion.toLowerCase()
                  ? "bg-[#8B7CFF] text-white"
                  : "bg-[#F8F7F4] text-[#6B7280] border border-[#1F2937]/5"
              }`}
            >
              {emotion}
            </button>
          ))}
        </div>
      </div>

      {/* List content container */}
      <div className="space-y-2.5" id="history-items-container">
        {filteredHistory.length === 0 ? (
          <div className="py-12 rounded-2xl bg-[#F8F7F4] text-center border border-dashed border-[#1F2937]/10 flex flex-col items-center justify-center space-y-2">
            <span className="text-3xl">📭</span>
            <p className="text-sm font-semibold text-[#1F2937]">
              {currentLanguage === "zh" ? "日记中未发现相关记录" : "No logs found in diary"}
            </p>
            <p className="text-xs text-[#6B7280]">
              {currentLanguage === "zh" ? "尝试清空搜索框或更改筛选项。" : "Try clearing search queries or filters."}
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onViewDetail(item);
                setSelectedItem(item);
              }}
              className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#1F2937]/5 hover:bg-[#F0EFF9] transition-all duration-200 cursor-pointer shadow-xs relative group flex flex-col space-y-2"
              id={`diary-${item.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-10 h-10 rounded-xl leading-none flex items-center justify-center text-lg font-bold text-white shadow-xs font-sans"
                    style={{ backgroundColor: item.emotionColor }}
                  >
                    🐾
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1F2937] leading-tight group-hover:text-[#8B7CFF] transition-colors flex items-center space-x-1">
                      <span>{item.emotion}</span>
                    </h3>
                    <p className="text-[10px] text-[#6B7280] flex items-center space-x-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      <span>{item.date}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-md bg-white border border-[#1F2937]/5 text-[#6B7280]">
                    {getTranslatedRisk(item.riskLevel)}
                  </span>
                  <p className="text-[9px] text-[#6B7280] mt-0.5">
                    {currentLanguage === "zh" ? "置信度：" : "Conf: "}{item.confidence}%
                  </p>
                </div>
              </div>

              {/* Translation snippet quote display */}
              <div className="pl-3 py-1.5 border-l-2 border-[#8B7CFF]/30 bg-white/40 rounded-r-lg text-left font-sans">
                <p className="text-xs font-medium text-[#1F2937] italic line-clamp-2">
                  "{item.dogTranslation}"
                </p>
              </div>

              <div className="flex items-center justify-end text-[10px] font-bold text-[#6D8CFF] pt-1 group-hover:translate-x-0.5 transition-transform">
                <span>{currentLanguage === "zh" ? "阅读完整解译报告" : "View Full Page Analysis"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
