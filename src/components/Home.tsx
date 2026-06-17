import * as React from "react";
import { Mic } from "lucide-react";
import { AnalysisResult, DogProfile, Tip } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";
import SafeImage from "./SafeImage";

const heroDogImage = "/src/assets/images/hero_dog_1781506499096.jpg";

interface HomeProps {
  dogProfile: DogProfile;
  recentAnalyses: AnalysisResult[];
  tips: Tip[];
  onStartRecording: () => void;
  onViewAnalysis: (analysis: AnalysisResult) => void;
  onSelectTip: (tip: Tip) => void;
  currentLanguage: Language;
  onUploadFile: (base64: string, fileName: string, fileType: string, durationEstimate: number) => void;
}

export default function Home({
  dogProfile,
  recentAnalyses,
  tips,
  onStartRecording,
  onViewAnalysis,
  onSelectTip,
  currentLanguage,
  onUploadFile,
}: HomeProps) {
  const t = TRANSLATIONS[currentLanguage];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Estimate a duration based on size (rough approximate or let audio/video loadedmetadata provide)
    const durationEstimate = Math.min(Math.max(Math.round(file.size / 50000), 4), 12);

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      onUploadFile(base64String, file.name, file.type, durationEstimate);
    };
    reader.onerror = (error) => {
      console.error("Error reading uploaded file:", error);
    };
    reader.readAsDataURL(file);
  };

  const getTranslatedRisk = (risk: string) => {
    if (currentLanguage === "zh") {
      if (risk.toLowerCase().includes("low")) return "安全 (低风险)";
      if (risk.toLowerCase().includes("med") || risk.toLowerCase().includes("mod")) return "警惕 (中风险)";
      if (risk.toLowerCase().includes("high")) return "警告 (高风险)";
    }
    return risk + " Risk";
  };

  return (
    <div className="flex flex-col space-y-8 pb-24 animate-fadeIn" id="home-screen">
      {/* Welcome Section / Hero layout styled after the premium mockup */}
      <div className="flex flex-col space-y-4 text-left pt-2" id="home-welcome-header">
        <div className="flex items-start justify-between space-x-4">
          <div className="space-y-2 flex-1">
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-black uppercase tracking-wider">
              <span>★</span>
              <span>{currentLanguage === "zh" ? "BarkBuddy 智能破译" : "BarkBuddy AI"}</span>
            </span>
            <h1 className="text-2xl font-black text-[#2E2A25] tracking-tight leading-tight">
              {currentLanguage === "zh" ? `轻松读懂 ${dogProfile.name} 的心声` : `Understand ${dogProfile.name} better`}
            </h1>
            <p className="text-xs text-[#6B7280] leading-relaxed max-w-[240px]">
              {currentLanguage === "zh" 
                ? "录制一段狗狗叫声，让 BarkBuddy AI 为您即时翻译，支持麦克风收音或文件分析。" 
                : "Record your dog's bark and let AI tell you what they're trying to say."}
            </p>
          </div>
          <div className="relative w-24 h-24 shrink-0 rounded-full overflow-hidden border-4 border-white shadow-md bg-[#FCFAF6] scale-105">
            <SafeImage 
              src={dogProfile.avatar || heroDogImage || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=300"} 
              alt="My Happy Dog" 
              fallbackEmoji="🐶"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>

      {/* Record Trigger Button Section */}
      <div className="flex flex-col items-center justify-center py-6 space-y-6 bg-white rounded-3xl p-6 border border-[#2E2A25]/5 shadow-[0_4px_18px_rgba(46,42,37,0.02)]" id="record-interactive-region">
        
        {/* Animated wave rings around record button */}
        <div className="relative flex items-center justify-center p-4">
          {/* Symmetrical wave designs like on the mock-up */}
          <div className="absolute left-[-50px] flex space-x-1.5 opacity-30 select-none">
            <div className="w-1 h-4 bg-[#2563EB]/40 rounded-full animate-pulse"></div>
            <div className="w-1 h-8 bg-[#2563EB]/40 rounded-full animate-pulse delay-100"></div>
            <div className="w-1 h-5 bg-[#2563EB]/40 rounded-full animate-pulse delay-200"></div>
          </div>

          <button
            onClick={onStartRecording}
            className="relative w-28 h-28 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#3B82F6] text-white flex flex-col items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 group cursor-pointer z-10"
            id="btn-tap-to-record"
          >
            {/* Animated glow rings */}
            <div className="absolute inset-0 rounded-full bg-[#2563EB] opacity-25 animate-ping group-hover:duration-1000"></div>
            <div className="absolute -inset-3 rounded-full border-2 border-[#2563EB]/15 animate-pulse"></div>
            
            <Mic className="w-10 h-10 mb-1 drop-shadow-sm group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#FCFAF6] opacity-90">
              {currentLanguage === "zh" ? "点按翻译" : "TAP TO RECORD"}
            </span>
          </button>

          <div className="absolute right-[-50px] flex space-x-1.5 opacity-30 select-none">
            <div className="w-1 h-5 bg-[#2563EB]/40 rounded-full animate-pulse delay-200"></div>
            <div className="w-1 h-8 bg-[#2563EB]/40 rounded-full animate-pulse delay-100"></div>
            <div className="w-1 h-4 bg-[#2563EB]/40 rounded-full animate-pulse"></div>
          </div>
        </div>

        <div className="text-center space-y-1">
          <p className="text-sm font-bold text-[#2E2A25]">
            {currentLanguage === "zh" ? "点击开始录制" : "Tap to record"}
          </p>
          <p className="text-xs text-[#6B7280]">
            {currentLanguage === "zh" ? "保持设备在小狗 1 米左右距离成效最佳" : "Hold near your dog to capture their vocals"}
          </p>
        </div>

        {/* Divider */}
        <div className="w-full flex items-center justify-between px-4 text-gray-300 text-[10px] uppercase font-black tracking-wider select-none">
          <div className="h-[1px] bg-gray-100 flex-1"></div>
          <span className="px-3 text-gray-400">{currentLanguage === "zh" ? "或" : "OR"}</span>
          <div className="h-[1px] bg-gray-100 flex-1"></div>
        </div>

        {/* Upload Audio/Video Element */}
        <div className="w-full max-w-xs pt-1" id="file-upload-interactive-wrapper">
          <label 
            htmlFor="audio-video-file-uploader"
            className="flex items-center justify-center space-x-2 py-3 px-5 bg-[#FCFAF6] hover:bg-[#F3EFE9] border border-[#2E2A25]/10 hover:border-[#2563EB] rounded-2xl text-xs font-bold text-[#2E2A25] hover:text-[#2563EB] transition-all cursor-pointer shadow-xs active:scale-97"
            id="lbl-file-uploader"
          >
            <span className="text-base select-none">📁</span>
            <span>
              {currentLanguage === "zh" ? "本地上传 音频/视频 破译" : "Upload Audio or Video File"}
            </span>
          </label>
          <input
            id="audio-video-file-uploader"
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <p className="text-[10px] text-[#9CA3AF] text-center mt-2 leading-relaxed">
            {currentLanguage === "zh" 
              ? "支持 MP3, WAV, MP4, MOV 格式，AI 引擎将自动破译" 
              : "Supports MP3, WAV, MP4, MOV. Analyzed by Intelligent AI"}
          </p>
        </div>
      </div>
    </div>
  );
}
