import React, { useState } from "react";
import { ArrowLeft, BookOpen, Clock, Heart, Eye, ArrowRight, CornerDownRight } from "lucide-react";
import { Tip } from "../types";
import { Language } from "../utils/translations";
import SafeImage from "./SafeImage";

interface TipsProps {
  tipsList: Tip[];
  onSelectTip: (tip: Tip) => void;
  currentLanguage: Language;
}

export default function Tips({ tipsList, onSelectTip, currentLanguage }: TipsProps) {
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = ["all", "Anxiety", "Barking", "Training", "Behavior"];

  const getCategoryName = (cat: string) => {
    if (currentLanguage === "zh") {
      switch (cat.toLowerCase()) {
        case "all": return "全部妙招";
        case "anxiety": return "缓解焦虑";
        case "barking": return "吠叫分析";
        case "training": return "基础训练";
        case "behavior": return "性格探索";
        default: return cat;
      }
    }
    return cat === "all" ? "All" : cat;
  };

  const filteredTips = categoryFilter === "all"
    ? tipsList
    : tipsList.filter((tip) => tip.category.toLowerCase() === categoryFilter.toLowerCase());

  // 1. ARTICLE FULL-READER SUBVIEW
  if (selectedTip) {
    return (
      <div className="flex flex-col space-y-6 animate-fadeIn pb-24 text-left" id="tip-detail-screen">
        {/* Back navigation header */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSelectedTip(null)}
            className="w-10 h-10 rounded-full bg-[#F8F7F4] hover:bg-[#F0EFF9] flex items-center justify-center border border-[#1F2937]/5 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#1F2937]" />
          </button>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#8B7CFF]">
              {currentLanguage === "zh" ? "科学养犬妙招" : "Canine Care Wisdom"}
            </span>
            <h3 className="text-sm font-extrabold text-[#1F2937] capitalize">
              {getCategoryName(selectedTip.category)} {currentLanguage === "zh" ? "专栏" : "Corner"}
            </h3>
          </div>
        </div>

        {/* Large visual illustration */}
        <div className="w-full h-56 rounded-3xl overflow-hidden shadow-sm relative bg-[#F8F7F4]">
          <SafeImage
            src={selectedTip.image}
            alt={selectedTip.title}
            fallbackEmoji="📖"
            className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
          />
          <span className="absolute bottom-4 left-4 text-xs font-bold uppercase px-3 py-1 bg-white text-[#8B7CFF] rounded-full shadow-sm">
            {getCategoryName(selectedTip.category)}
          </span>
          <div className="absolute bottom-4 right-4 text-xs font-bold bg-[#1F2937]/80 text-[#FFFDF8] px-2.5 py-1 rounded-full flex items-center space-x-1 backdrop-blur-xs">
            <Clock className="w-3.5 h-3.5" />
            <span>{selectedTip.readTime}</span>
          </div>
        </div>

        {/* Article content block */}
        <div className="space-y-4">
          <h1 className="text-2xl font-black text-[#1F2937] leading-snug">
            {selectedTip.title}
          </h1>
          
          <p className="text-sm text-[#6B7280] leading-relaxed font-semibold font-sans italic border-l-4 border-[#8B7CFF]/50 pl-4 py-1 bg-[#F8F7F4]/40 rounded-r-xl">
            {selectedTip.excerpt}
          </p>

          <div className="h-px bg-black/5 my-4"></div>

          {/* Staggered list paragraphs with custom design */}
          <div className="space-y-6">
            {selectedTip.content.map((paragraph, index) => {
              const colonIndex = paragraph.indexOf(":");
              const title = colonIndex !== -1 ? paragraph.substring(0, colonIndex) : `Method ${index + 1}`;
              const body = colonIndex !== -1 ? paragraph.substring(colonIndex + 1) : paragraph;

              return (
                <div key={index} className="space-y-1.5 flex flex-col" id={`tip-para-${index}`}>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-[#8B7CFF]/15 text-[#8B7CFF] text-xs font-black">
                      {index + 1}
                    </span>
                    <h3 className="text-sm font-bold text-[#1F2937]">{title}</h3>
                  </div>
                  <p className="text-xs text-[#6B7280] leading-relaxed pl-8">
                    {body.trim()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#8B7CFF]/10 to-[#6D8CFF]/10 border border-[#8B7CFF]/10 text-center space-y-2">
          <h4 className="text-sm font-bold text-[#1F2937]">
            {currentLanguage === "zh" ? "觉得此文有用吗？" : "Helpful read?"}
          </h4>
          <p className="text-xs text-[#6B7280]">
            {currentLanguage === "zh" ? "将这些心得与身边其他爱宠家长一起分享讨论吧" : "Share these tips with other puppy parents on socials"}
          </p>
          <div className="flex items-center justify-center pt-1.5">
            <button
              onClick={() => setSelectedTip(null)}
              className="px-5 py-2 rounded-xl bg-white text-[#8B7CFF] text-xs font-bold hover:bg-[#8B7CFF]/5 transition-all shadow-xs cursor-pointer"
            >
              {currentLanguage === "zh" ? "返回知识库" : "Back to Library"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. MAIN CATEGORIES DIRECTORY (Pinterest Style)
  return (
    <div className="flex flex-col space-y-5 pb-24 animate-fadeIn text-left" id="tips-board">
      
      {/* Upper header */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">
          {currentLanguage === "zh" ? "育犬成长学堂" : "Parenting Academy"}
        </h2>
        <p className="text-xs text-[#6B7280]">
          {currentLanguage === "zh" 
            ? "由认证宠物行为专家编写，基于正向激励与科学训犬经验汇编。" 
            : "Articles compiled from certified canine behaviors and positive training techniques."}
        </p>
      </div>

      {/* Horizontal categories selectors */}
      <div className="flex space-x-2 overflow-x-auto pb-1.5 scrollbar-hide select-none" id="category-filter-chips">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 capitalize shadow-2xs transition-all cursor-pointer ${
              categoryFilter.toLowerCase() === cat.toLowerCase()
                ? "bg-[#6D8CFF] text-white"
                : "bg-[#F8F7F4] text-[#6B7280] border border-[#1F2937]/5"
            }`}
          >
            {getCategoryName(cat)}
          </button>
        ))}
      </div>

      {/* Pinterest Grid Style */}
      <div className="columns-2 gap-3 space-y-3 pt-1" id="pinterest-tips-gallery">
        {filteredTips.map((tip) => (
          <div
            key={tip.id}
            onClick={() => {
              onSelectTip(tip);
              setSelectedTip(tip);
            }}
            className="break-inside-avoid rounded-2xl bg-[#F8F7F4] hover:bg-[#F0EFF9] border border-[#1F2937]/5 p-3 flex flex-col space-y-2.5 shadow-2xs cursor-pointer transition-all hover:scale-[1.02] duration-300"
            id={`tile-tip-${tip.id}`}
          >
            {/* Pinterest item picture */}
            <div className="w-full rounded-xl overflow-hidden relative bg-white">
              <SafeImage
                src={tip.image}
                alt={tip.title}
                fallbackEmoji="📖"
                className="w-full object-cover max-h-40"
              />
              <span className="absolute top-2 left-2 text-[8px] font-extrabold uppercase px-2 py-0.5 bg-white/90 text-[#8B7CFF] rounded-md shadow-2xs">
                {getCategoryName(tip.category)}
              </span>
            </div>

            {/* Typography metadata */}
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-[#1F2937] leading-snug line-clamp-2">
                {tip.title}
              </h3>
              <p className="text-[10px] text-[#6B7280] line-clamp-2 leading-relaxed">
                {tip.excerpt}
              </p>
            </div>

            <div className="flex items-center justify-between text-[9px] font-extrabold text-[#8B7CFF] pt-1">
              <span className="flex items-center space-x-0.5">
                <Clock className="w-3 h-3" />
                <span>{tip.readTime}</span>
              </span>
              <span className="flex items-center">
                <span>{currentLanguage === "zh" ? "阅读" : "Read"}</span>
                <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
