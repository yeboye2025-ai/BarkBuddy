import React, { useState, useRef, useEffect } from "react";

export interface DropdownItem {
  id: string;
  name: string;
  emoji?: string;
  desc?: string;
}

interface DropdownPickerProps {
  items: DropdownItem[];
  selectedId: string;
  onChange: (id: string) => void;
  language: "zh" | "en";
}

export default function DropdownPicker({
  items,
  selectedId,
  onChange,
  language,
}: DropdownPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedItem = items.find((item) => item.id === selectedId) || items[0];

  // Close dropdown on clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (id: string) => {
    onChange(id);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full text-left" ref={dropdownRef} id="custom-dropdown-container">
      {/* Target button replicating the rounded aesthetic with subtle hues */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-[#FFA3B1]/40 hover:border-[#FFA3B1]/80 focus:border-[#FFA3B1] rounded-2xl shadow-xs transition-all duration-200 outline-none text-gray-800 cursor-pointer text-left font-medium text-sm"
      >
        <div className="flex items-center space-x-2.5 min-w-0">
          {selectedItem?.emoji && (
            <span className="text-base select-none shrink-0">{selectedItem.emoji}</span>
          )}
          <span className="truncate font-semibold text-gray-800">
            {selectedItem?.name}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0 select-none ${
            isOpen ? "transform rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Floating Dropdown Overlay */}
      {isOpen && (
        <div className="absolute right-0 top-[108%] w-full bg-white border border-gray-100 rounded-2xl shadow-xl z-50 max-h-[280px] overflow-y-auto scrollbar-thin p-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="space-y-0.5">
            {items.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex flex-col px-3.5 py-2.5 rounded-xl cursor-pointer text-left transition-all ${
                    isSelected
                      ? "bg-[#8B7CFF]/5 border border-[#8B7CFF]/10 text-[#8B7CFF]"
                      : "hover:bg-slate-50 border border-transparent text-gray-700"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {item.emoji && <span className="text-base select-none">{item.emoji}</span>}
                    <span className={`text-xs font-extrabold ${isSelected ? "text-[#8B7CFF]" : "text-gray-800"}`}>
                      {item.name}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] bg-[#8B7CFF]/15 px-1.5 py-0.5 rounded-md font-bold self-center">
                        {language === "zh" ? "当前" : "Active"}
                      </span>
                    )}
                  </div>
                  {item.desc && (
                    <p className={`text-[9px] mt-0.5 max-w-[95%] font-medium leading-relaxed ${
                      isSelected ? "text-[#A78BFA]" : "text-gray-400"
                    }`}>
                      {item.desc}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
