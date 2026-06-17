import React, { useState } from "react";
import { ArrowLeft, Volume2, BellRing, Globe } from "lucide-react";
import { TRANSLATIONS, Language } from "../utils/translations";

interface SettingsProps {
  onBack: () => void;
  dogName: string;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function Settings({ onBack, dogName, currentLanguage, onLanguageChange }: SettingsProps) {
  const [notifyState, setNotifyState] = useState(true);
  const [recQuality, setRecQuality] = useState("High (44.1kHz)");

  const t = TRANSLATIONS[currentLanguage];

  return (
    <div className="flex flex-col space-y-6 pb-24 animate-fadeIn text-left bg-[#FFFDF8] min-h-screen" id="settings-screen">
      
      {/* Dynamic Back Header Navigation */}
      <div className="flex items-center space-x-3" id="settings-top-navigation">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-[#F8F7F4] hover:bg-[#F0EFF9] flex items-center justify-center border border-[#1F2937]/5 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-[#1F2937]" />
        </button>
        <div>
          <h3 className="text-lg font-bold text-[#1F2937]">{t.appSettings}</h3>
          <p className="text-xs text-[#6B7280]">{t.configurePref}</p>
        </div>
      </div>

      {/* Preferences Section - Card */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-[#6B7280] uppercase tracking-wider pl-1">{t.generalPref}</h4>
        
        <div className="rounded-2xl border border-[#1F2937]/5 bg-[#F8F7F4] divide-y divide-[#1F2937]/5 overflow-hidden">
          {/* Notifications config row */}
          <div className="flex items-center justify-between p-4 bg-white/40">
            <div className="flex items-center space-x-3">
              <BellRing className="w-4.5 h-4.5 text-[#8B7CFF]" />
              <div>
                <p className="text-xs font-bold text-[#1F2937]">{t.pushNotify}</p>
                <p className="text-[10px] text-[#6B7280]">{t.notifySub}</p>
              </div>
            </div>
            <button
              onClick={() => setNotifyState(!notifyState)}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center cursor-pointer ${
                notifyState ? "bg-[#6FD9A8]" : "bg-gray-200"
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute transition-all ${
                notifyState ? "left-6" : "left-1"
              }`} />
            </button>
          </div>

          {/* Language Row */}
          <div className="flex items-center justify-between p-4 bg-white/40">
            <div className="flex items-center space-x-3">
              <Globe className="w-4.5 h-4.5 text-[#6D8CFF]" />
              <div>
                <p className="text-xs font-bold text-[#1F2937]">{t.displayLang}</p>
                <p className="text-[10px] text-[#6B7280]">{t.langSub}</p>
              </div>
            </div>
            <select
              value={currentLanguage}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="text-xs font-bold text-[#1F2937] bg-white border border-[#1F2937]/5 rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
            >
              <option value="en">English (US)</option>
              <option value="zh">中文简体 (Chinese)</option>
            </select>
          </div>

          {/* Audio recording quality */}
          <div className="flex items-center justify-between p-4 bg-white/40">
            <div className="flex items-center space-x-3">
              <Volume2 className="w-4.5 h-4.5 text-[#8B7CFF]" />
              <div>
                <p className="text-xs font-bold text-[#1F2937]">{t.recQuality}</p>
                <p className="text-[10px] text-[#6B7280]">{t.recQualitySub}</p>
              </div>
            </div>
            <select
              value={recQuality}
              onChange={(e) => setRecQuality(e.target.value)}
              className="text-xs font-bold text-[#1F2937] bg-white border border-[#1F2937]/5 rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
            >
              <option value="High (44.1kHz)">High (44.1kHz)</option>
              <option value="Medium (22.05kHz)">Medium (22.05kHz)</option>
              <option value="Low (16.0kHz)">Compact (16.0kHz)</option>
            </select>
          </div>
        </div>
      </div>



      {/* App Version Info Block */}
      <div className="text-center space-y-1.5 pt-8">
        <p className="text-xs font-semibold text-[#1F2937]">{t.appName}</p>
        <p className="text-[10px] text-[#6B7280]">{t.appVersion}</p>
        <p className="text-[10px] text-[#6B7280]">{t.craftedWithLove.replace("{name}", dogName)}🐾</p>
      </div>
    </div>
  );
}
