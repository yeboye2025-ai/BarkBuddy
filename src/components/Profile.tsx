import React, { useState } from "react";
import { User, Shield, Info, Bone, Bell, CalendarClock, Settings as SettingsIcon, Heart, Edit3, Check, Camera } from "lucide-react";
import { DogProfile } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";

interface ProfileProps {
  dogProfile: DogProfile;
  onUpdateProfile: (updated: DogProfile) => void;
  onOpenSettings: () => void;
  currentLanguage: Language;
}

export default function Profile({ dogProfile, onUpdateProfile, onOpenSettings, currentLanguage }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(dogProfile.name);
  const [breed, setBreed] = useState(dogProfile.breed);
  const [age, setAge] = useState(dogProfile.age);
  const [gender, setGender] = useState(dogProfile.gender);
  const [behaviorSummary, setBehaviorSummary] = useState(dogProfile.behaviorSummary);
  const [healthNotes, setHealthNotes] = useState(dogProfile.healthNotes);

  const t = TRANSLATIONS[currentLanguage];

  const getProfileBreed = () => {
    if (currentLanguage === "zh" && dogProfile.breed === "Golden Retriever") {
      return "金毛寻回犬";
    }
    if (currentLanguage === "en" && dogProfile.breed === "金毛寻回犬") {
      return "Golden Retriever";
    }
    return dogProfile.breed;
  };

  const getProfileBehavior = () => {
    if (currentLanguage === "zh" && dogProfile.behaviorSummary === "Usually Calm, Occasionally Alert") {
      return "通常很平静，偶尔会警惕";
    }
    if (currentLanguage === "en" && dogProfile.behaviorSummary === "通常很平静，偶尔会警惕") {
      return "Usually Calm, Occasionally Alert";
    }
    return dogProfile.behaviorSummary;
  };

  const getProfileHealthNotes = () => {
    if (currentLanguage === "zh" && dogProfile.healthNotes === "Loves carrots. Slight grass allergy in summer.") {
      return "最爱吃胡萝卜。夏天对原野草地有轻微过敏性发红。";
    }
    if (currentLanguage === "en" && dogProfile.healthNotes === "最爱吃胡萝卜。夏天对原野草地有轻微过敏性发红。") {
      return "Loves carrots. Slight grass allergy in summer.";
    }
    return dogProfile.healthNotes;
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateProfile({
          ...dogProfile,
          avatar: base64String,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onUpdateProfile({
      name,
      breed,
      age,
      gender,
      behaviorSummary,
      healthNotes,
      avatar: dogProfile.avatar,
    });
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 animate-fadeIn text-left" id="profile-tab-screen">
      
      {/* Upper header display with setup gear */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">{t.puppyPassport}</h2>
        <button
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-full bg-[#F8F7F4] hover:bg-[#F0EFF9] flex items-center justify-center border border-[#1F2937]/5 transition-all text-[#6B7280] hover:text-[#1F2937] cursor-pointer"
          id="btn-settings-toggle"
        >
          <SettingsIcon className="w-5 h-5 flex-shrink-0" />
        </button>
      </div>

      {/* Profile Card Summary Header */}
      <div className="rounded-3xl bg-[#F8F7F4] border border-[#1F2937]/5 p-6 flex flex-col items-center text-center space-y-4 shadow-sm relative">
        <div className="relative group">
          <input
            type="file"
            id="avatar-upload-file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
          <label htmlFor="avatar-upload-file" className="cursor-pointer block relative">
            <div className="w-20 h-20 rounded-full bg-[#FFB89A]/40 flex items-center justify-center border-4 border-white shadow-xs overflow-hidden hover:scale-105 transition-all relative">
              {dogProfile.avatar ? (
                <img src={dogProfile.avatar} alt={dogProfile.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl select-none">🐕</span>
              )}
              {/* Overlay on hover for uploading */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity rounded-full">
                <Camera className="w-4 h-4 text-white mb-0.5" />
                <span className="text-[8px] text-white font-extrabold tracking-wider">
                  {currentLanguage === "zh" ? "上传" : "Upload"}
                </span>
              </div>
            </div>
          </label>
          <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#6FD9A8] text-white flex items-center justify-center text-xs shadow-xs border border-white font-extrabold select-none">
            {gender === "Female" ? "♀" : "♂"}
          </span>
        </div>

        <div className="space-y-0.5">
          <h3 className="text-xl font-bold text-[#1F2937]">{dogProfile.name}</h3>
          <p className="text-xs text-[#6B7280] font-medium">
            {getProfileBreed()} • {dogProfile.age} {currentLanguage === "zh" ? "岁" : "Years Old"}
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={() => {
              setName(dogProfile.name);
              setBreed(getProfileBreed());
              setAge(dogProfile.age);
              setGender(dogProfile.gender);
              setBehaviorSummary(getProfileBehavior());
              setHealthNotes(getProfileHealthNotes());
              setIsEditing(true);
            }}
            className="px-4 py-1.5 rounded-full border border-[#8B7CFF]/30 text-[#8B7CFF] font-bold text-xs hover:bg-[#8B7CFF]/5 flex items-center space-x-1 transition-all cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t.editInfo}</span>
          </button>
        )}
      </div>

      {/* Editing Area Conditional Row */}
      {isEditing ? (
        <div className="rounded-2xl bg-white border border-[#8B7CFF]/20 p-5 space-y-4 animate-fadeIn" id="profile-edit-subpanel">
          <h4 className="text-sm font-bold text-[#1F2937] uppercase tracking-wider">{t.updateDetails}</h4>
          
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-[#6B7280]">{t.nameLabel}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-3 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#6B7280]">{t.breedLabel}</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-3 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#6B7280]">{t.ageLabel}</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-3 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#6B7280]">{t.genderLabel}</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-2 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF] cursor-pointer"
              >
                <option value="Female">{t.female}</option>
                <option value="Male">{t.male}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs text-left">
            <label className="font-bold text-[#6B7280]">{t.behaviorDesc}</label>
            <input
              type="text"
              value={behaviorSummary}
              onChange={(e) => setBehaviorSummary(e.target.value)}
              placeholder={currentLanguage === "zh" ? "例如：通常很平静，偶尔会警惕" : "e.g. Usually Calm, Occasionally Alert"}
              className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-3 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF]"
            />
          </div>

          <div className="space-y-1 text-xs text-left">
            <label className="font-bold text-[#6B7280]">{t.healthNotes}</label>
            <textarea
              value={healthNotes}
              onChange={(e) => setHealthNotes(e.target.value)}
              placeholder={currentLanguage === "zh" ? "过敏情况，最喜爱的零食，营养品..." : "Allergies, favorite snacks, vitamins..."}
              rows={2}
              className="w-full bg-[#F8F7F4] border border-[#1F2937]/5 px-3 py-2 rounded-xl focus:outline-none focus:border-[#8B7CFF] resize-none"
            />
          </div>

          {/* Action Row */}
          <div className="flex items-center space-x-3 pt-1">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs text-[#6B7280] font-bold hover:bg-gray-50 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl bg-[#8B7CFF] text-white text-xs font-bold hover:bg-[#8B7CFF]/95 flex items-center justify-center space-x-1 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.applyChanges}</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Behavior Logs Summary Section */}
      <div className="space-y-3" id="behavior-summary-panel">
        <div className="flex items-center space-x-1.5 text-xs uppercase font-extrabold text-[#6B7280] tracking-wider">
          <Bone className="w-4 h-3.5" />
          <span>{t.profileSummary}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#1F2937]/5 text-xs space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="font-bold text-[#6B7280]">{t.regularCharacter}</span>
            <span className="font-extrabold text-[#1F2937] bg-white px-2.5 py-1 rounded-lg border border-[#1F2937]/5">
              {getProfileBehavior() || (currentLanguage === "zh" ? "通常很平静" : "Usually Calm")}
            </span>
          </div>

          <div className="h-px bg-black/5"></div>

          <div className="flex justify-between items-start">
            <span className="font-bold text-[#6B7280] shrink-0">{t.dietaryNotes}</span>
            <span className="font-medium text-[#1F2937] text-right pl-3 leading-relaxed">
              {getProfileHealthNotes() || t.noNotesYet}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
