import React, { useState, useEffect, useRef } from "react";
import { Square, AlertCircle } from "lucide-react";
import { DogProfile } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";

interface RecordingProps {
  dogProfile: DogProfile;
  onStopRecording: (audioBase64: string | null, templateId: string | null, duration: number) => void;
  onCancel: () => void;
  currentLanguage: Language;
}

export default function Recording({ dogProfile, onStopRecording, onCancel, currentLanguage }: RecordingProps) {
  const [seconds, setSeconds] = useState(0);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const t = TRANSLATIONS[currentLanguage];

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Default to live mic preparation on mount
  useEffect(() => {
    startListening();
    return () => {
      cleanupAudio();
    };
  }, []);

  // Timer counter effect
  useEffect(() => {
    if (isLiveActive) {
      timerIntervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isLiveActive]);

  // Waveform canvas helper
  useEffect(() => {
    if (visualizerCanvasRef.current) {
      drawWaveform();
    }
  }, [isLiveActive]);

  const startListening = async () => {
    cleanupAudio();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      setIsLiveActive(true);
      setMicError(null);

      // Web Audio API analyzer
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      // MediaRecorder for capturing base64
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64String = reader.result as string;
          onStopRecording(base64String, null, seconds || 5);
        };
      };

      mediaRecorder.start();
    } catch (err: any) {
      console.warn(err.message);
      setMicError(err.message);
    }
  };

  const cleanupAudio = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
    }
    mediaRecorderRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
  };

  const handleStop = () => {
    if (isLiveActive) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      } else {
        onStopRecording(null, "alert", seconds || 5);
      }
    } else {
      onCancel();
    }
  };

  const drawWaveform = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserRef.current ? analyserRef.current.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (analyserRef.current && isLiveActive) {
        analyserRef.current.getByteFrequencyData(dataArray);
      } else {
        // Idle straight wave
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] = 15;
        }
      }

      ctx.lineWidth = 4;
      ctx.strokeStyle = "#2563EB"; // Beautiful Premium Blue Theme line
      ctx.beginPath();

      const barWidth = (width / bufferLength) * 1.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * height * 0.85;

        // Symmetric top-and-bottom vertical bars for Headspace style soundwave
        const yTop = height / 2 - barHeight / 2;
        const yBottom = height / 2 + barHeight / 2;

        ctx.fillStyle = i % 2 === 0 ? "#2563EB" : "#3FB1FC";
        ctx.beginPath();
        ctx.roundRect(x, yTop, barWidth - 2, Math.max(4, barHeight), 4);
        ctx.fill();

        x += barWidth;
      }
    };

    draw();
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col flex-1 justify-between py-6 space-y-6 bg-[#FCFAF6] h-full" id="recording-screen">
      
      {/* Header bar styled after the premium mockup */}
      <div className="flex items-center justify-between px-5 pb-3 border-b border-[#2E2A25]/5 shrink-0" id="recording-nav-header">
        <button 
          onClick={onCancel} 
          className="text-[#6B7280] hover:text-[#2E2A25] text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer"
        >
          <span>◀</span>
          <span>{currentLanguage === "zh" ? "返回" : "Cancel"}</span>
        </button>
        <span className="text-sm font-black text-[#2E2A25] tracking-tight">
          {currentLanguage === "zh" ? "声学分析中" : "Acoustic Analysis"}
        </span>
        <div className="w-10"></div> {/* Spacer balance */}
      </div>

      {/* Timer & Blinking status */}
      <div className="text-center space-y-1 pt-4">
        <div className="text-5xl font-mono font-black text-[#2E2A25] tracking-tight">
          {formatTime(seconds)}
        </div>
        <p className="text-xs font-black text-[#FF644E] animate-pulse uppercase tracking-widest">
          {micError 
            ? (currentLanguage === "zh" ? "无法开启录音" : "Access Restricted") 
            : isLiveActive 
              ? (currentLanguage === "zh" ? "麦克风录制中..." : "Recording...") 
              : (currentLanguage === "zh" ? "正在启动麦克风..." : "Initializing...")}
        </p>
      </div>

      {/* Waveform Visualization Core Area */}
      <div className="flex flex-col items-center justify-center px-5 shrink-0" id="visualizer-core-container">
        {micError ? (
          <div className="w-full bg-[#FFF5F5] border border-[#FECACA] rounded-3xl p-5 text-center space-y-3 shadow-xs">
            <span className="text-3xl select-none">🎙️❌</span>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-[#991B1B]">
                {currentLanguage === "zh" ? "麦克风连接受限" : "Microphone Access Restricted"}
              </h4>
              <p className="text-[11px] text-[#7F1D1D] leading-relaxed">
                {currentLanguage === "zh" 
                  ? "由于安全沙箱或浏览器麦克风拒绝，无法直接开始声学分析。请轻击右上角“在新页面打开”运行应用，或点击左上角返回并直接使用文件分析上传狗狗真实的呜咽或叫声！"
                  : "Due to iframe security sandboxes, mic is blocked. Click the 'Open in New Tab' button in the top-right, or go back to upload an authentic recorded file directly!"}
              </p>
            </div>
          </div>
        ) : (
          /* Dynamic Visualizer Canvas */
          <div className="relative w-full h-32 flex items-center justify-center bg-white rounded-3xl p-4 overflow-hidden border border-[#2E2A25]/5 shadow-[0_4px_18px_rgba(46,42,37,0.015)]">
            <canvas
              ref={visualizerCanvasRef}
              width={380}
              height={140}
              className="w-full h-full"
              id="waveform-canvas"
            />
            {/* Paw watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] select-none">
              <span className="text-7xl">🐾</span>
            </div>
          </div>
        )}
      </div>

      {/* Recording Instructions styled as the beautiful mockup Tip card */}
      <div className="px-5 shrink-0" id="instructions-container">
        <div className="bg-[#FFF8F6] border border-[#FF644E]/10 rounded-2xl p-4 flex items-start space-x-3 text-left shadow-xs">
          <span className="text-lg mt-0.5 select-none">💡</span>
          <div className="space-y-0.5">
            <h4 className="text-xs font-black text-[#2E2A25]">
              {currentLanguage === "zh" ? "如何获得更精准的翻译" : "Optimal Translation Tips"}
            </h4>
            <p className="text-[11px] text-[#6B7280] leading-relaxed">
              {currentLanguage === "zh" 
                ? "请在相对安静的环境下录制，保持设备在狗狗1米范围内。分析4至8秒之间的录音成效最为完美。" 
                : "Record in a quiet environment, holding your device within 3-5 feet of your dog. Ideal clips last 4 to 8 seconds."}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Interface Actions with stop button styled as coral-orange square button */}
      <div className="flex flex-col items-center justify-center space-y-2 pt-2 shrink-0 border-t border-[#2E2A25]/5 bg-white/40 pb-4" id="recording-control-actions">
        <button
          onClick={handleStop}
          disabled={!!micError}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 border-4 border-white/60 ring-4 ring-[#FF644E]/15 ${
            micError ? "bg-gray-300 cursor-not-allowed text-gray-400" : "bg-[#FF644E] hover:bg-[#FF735C] active:scale-95 cursor-pointer text-white"
          }`}
          id="btn-stop-recording"
        >
          <Square className="w-5 h-5 fill-white text-white" />
        </button>
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest select-none">
          {currentLanguage === "zh" ? "轻点停止并翻译" : "Tap to stop"}
        </span>
      </div>
    </div>
  );
}
