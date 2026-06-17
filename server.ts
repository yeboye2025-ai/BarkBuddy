import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = 3000;

// Unified interface to call either Gemini SDK or OpenAI-compatible direct HTTP endpoints
async function callGeneralAI({
  apiProvider,
  customApiKey,
  customBaseUrl,
  customModel,
  prompt,
  jsonSchema,
  audioPart
}: {
  apiProvider?: string;
  customApiKey?: string;
  customBaseUrl?: string;
  customModel?: string;
  prompt: string;
  jsonSchema?: any;
  audioPart?: { mimeType: string; data: string };
}) {
  const provider = apiProvider || "gemini";
  let apiKey = (customApiKey && customApiKey.trim()) || "";
  
  if (provider === "gemini") {
    // If no custom key, check for default server-side Gemini key
    if (!apiKey) {
      apiKey = process.env.GEMINI_API_KEY || "";
    }
    if (!apiKey) {
      throw new Error("API key is required for Gemini model");
    }

    const modelName = customModel || "gemini-3.5-flash";
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Support multimodal content parts
    const contentsList: any[] = [];
    if (audioPart) {
      contentsList.push({
        inlineData: {
          mimeType: audioPart.mimeType,
          data: audioPart.data
        }
      });
    }
    contentsList.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: contentsList,
      config: jsonSchema ? {
        responseMimeType: "application/json",
        responseSchema: jsonSchema
      } : {
        responseMimeType: "application/json"
      }
    });

    return response.text || "";
  } else {
    // OpenAI or Custom provider
    if (!apiKey) {
      throw new Error("API key is required");
    }

    let baseUrl = (customBaseUrl && customBaseUrl.trim()) || "https://api.openai.com/v1";
    if (baseUrl.endsWith("/")) {
      baseUrl = baseUrl.slice(0, -1);
    }

    const modelName = customModel || "gpt-4o-mini";
    const url = `${baseUrl}/chat/completions`;

    const bodyPayLoad: any = {
      model: modelName,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    };

    // If using compatible API that respects response_format JSON
    bodyPayLoad.response_format = { type: "json_object" };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(bodyPayLoad)
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = errText;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed?.error?.message || errText;
      } catch (e) {}
      throw new Error(errMsg || `HTTP error ${response.status}`);
    }

    const data: any = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("No response or empty message choices returned from custom endpoint");
    }
    return content;
  }
}

// Helper to clean JSON strings
function cleanJsonOutput(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?\n?/i, "");
    cleaned = cleaned.replace(/```$/, "");
  }
  return cleaned.trim();
}

// Procedural fallback data in case Gemini key is missing or calls fail.
// This preserves premium UX offline/without credentials.
const FALLBACK_ANALYSES: Record<string, any> = {
  excited: {
    emotion: "Excited / Joyful",
    confidence: 94,
    intent: "Inviting you to play or celebrating your presence!",
    dogTranslation: "Oh boy! You're here, I'm here! Let's find my favorite squeaky ball and run around the room together right now!",
    trigger: "Sees a toy, owner returning, or anticipating food",
    recommendations: ["Grab a toy and play", "Give them a friendly pet", "Match their happy energy", "Keep play sessions active"],
    emotionColor: "#FFD86B" // Soft Yellow
  },
  anxious: {
    emotion: "Anxious / Lonely",
    confidence: 78,
    intent: "Seeking reassurance, comfort, or physical closeness.",
    dogTranslation: "I'm feeling a little unsure or lonely right now. Can you sit near me and tell me I'm a good dog?",
    trigger: "Separation, sudden drafts, or feeling left alone",
    recommendations: ["Speak in a calm, soft voice", "Offer gentle slow strokes", "Stay nearby in the same room", "Set up a cozy safe space"],
    emotionColor: "#8B7CFF" // Lavender
  },
  alert: {
    emotion: "Alert / Curious",
    confidence: 85,
    intent: "Checking out an unfamiliar event or passing noise.",
    dogTranslation: "Whoosh! What was that tiny noise outside? I just want to keep us both safe and make sure you heard it too!",
    trigger: "Heard neighbors, postman, or an unusual environment sound",
    recommendations: ["Acknowledge their warning gently", "Check the hallway or window", "Speak reassuringly to calm them", "Redirect to a chew toy"],
    emotionColor: "#6D8CFF" // Soft Blue
  },
  attention: {
    emotion: "Attention Seeking",
    confidence: 89,
    intent: "Politely requesting food, play, or outside trip.",
    dogTranslation: "Excuse me, human, but my food bowl looks surprisingly dry, and your hands are not actively scratching my ears!",
    trigger: "Approaching scheduled mealtime, boredom, or wanting treats",
    recommendations: ["Check their scheduled food/water", "Offer a mental feeding puzzle", "Establish brief high-quality interaction", "Practice calm-sit rewards"],
    emotionColor: "#FFB89A" // Peach
  },
  defensive: {
    emotion: "Defensive / Protective",
    confidence: 82,
    intent: "Guarding personal space or signaling sudden worry.",
    dogTranslation: "Stay back! This is our safe warm home, and I need to stand tall until I'm absolutely sure you're friendly!",
    trigger: "Knock on the door, strange shadow, or direct forward approach",
    recommendations: ["Keep a positive relaxed posture", "Do not shout or force contact", "Reassure them that things are fine", "Create a physical block if excited"],
    emotionColor: "#6FD9A8" // Mint
  },
  calm: {
    emotion: "Calm / Contented",
    confidence: 90,
    intent: "Expressing light satisfaction or relaxed awareness.",
    dogTranslation: "Everything is quiet and comfortable. I'm just sighing happily and resting my chin on my paws next to you.",
    trigger: "Post-walk relaxation, full tummy, or gentle head scratches",
    recommendations: ["Let them snooze peacefully", "Enjoy the quiet cuddle", "Maintain this relaxing environment"],
    emotionColor: "#6FD9A8" // Mint
  }
};

const FALLBACK_ANALYSES_ZH: Record<string, any> = {
  excited: {
    emotion: "兴奋 / 无比快乐 🎉",
    confidence: 94,
    intent: "热情地邀请你一起玩，或者在热烈庆祝你的出现！",
    dogTranslation: "哇塞！你在，我也在！这就太棒了！快去找出我最喜欢的那个会响的小球，让我们现在就在客厅里尽情奔跑吧！",
    trigger: "看到了玩具、主人回家、或者预感到好吃的要来了",
    recommendations: ["拿起它最喜欢的玩具一起玩耍", "给它亲昵的抚摸和夸奖", "配合它快乐的节奏一起互动", "保持互动充满爱意与活力"],
    emotionColor: "#FFD86B"
  },
  anxious: {
    emotion: "焦虑 / 感到孤单 🥺",
    confidence: 78,
    intent: "正在寻求你的安慰、抱抱或希望于你待在身旁。",
    dogTranslation: "我现在感觉有点害怕和不知所措，也有点孤单。你能坐在我身边，温柔地摸摸我并夸我是个乖宝宝吗？",
    trigger: "短暂的分离、屋里突然吹冷风、或者在安静的房间里独自待着",
    recommendations: ["用最温柔舒缓的声音跟它说话", "顺着后背慢慢地进行安抚性抚搂", "尽量待在同一个房间陪伴它", "为它布置一个温暖、有安全感的窝"],
    emotionColor: "#8B7CFF"
  },
  alert: {
    emotion: "警惕 / 充满好奇 👀",
    confidence: 85,
    intent: "发现了不寻常的动静或周围路过的声音，向你发出提醒。",
    dogTranslation: "呼！刚才门外是不是有什么细微的脚步声？我只是想确保我们的安全，顺便看看你是不是也听到了！",
    trigger: "听到邻居在走廊走动、快递员敲门或不寻常的户外动静",
    recommendations: ["温柔地轻声回应，让它知道你掌控了局面", "确认好门窗和屋外情况", "平静地安抚它，转移其注意力", "给它一个耐啃的咀嚼玩具"],
    emotionColor: "#6D8CFF"
  },
  attention: {
    emotion: "寻求关注 🍖",
    confidence: 89,
    intent: "礼貌但坚定地请求你喂食、一起玩、或者带它出门遛弯。",
    dogTranslation: "打扰一下，亲爱的主人。我的食盆看起来不可思议地空了，而且你温暖的双手已经好几分钟没有摸摸我的耳朵了！",
    trigger: "临近进食时间、感到有些无聊、或者渴求小零食奖励",
    recommendations: ["检查小狗的水盆和饭盆是否有余量", "提供一个藏食玩具给它动动脑筋", "安排一个高品质的短暂爱意互动时间", "做一次坐下奖励的基础指令练习"],
    emotionColor: "#FFB89A"
  },
  defensive: {
    emotion: "戒备 / 自卫防护 🛡️",
    confidence: 82,
    intent: "守护自己的领地安全，或表达强烈的不安与警告。",
    dogTranslation: "退后！这是我们温暖安全的家！在百分之百确认你是好人之前，我要勇敢地站出来大声守护这里！",
    trigger: "有人大声敲门、屋外异样的阴影或陌生人迎面快速逼近",
    recommendations: ["保持身体姿势放松，不要有攻击性", "千万不要对狗狗大吼大叫或强行接触", "用非常有把握的沉稳声音告诉它“没事”", "如有需要，可以建立物理屏障阻隔干扰"],
    emotionColor: "#6FD9A8"
  },
  calm: {
    emotion: "平静 / 自得其乐 🐕",
    confidence: 90,
    intent: "传达舒适、满足及放松的惬意状态。",
    dogTranslation: "周围的一切都是这么安详舒适。我只是开心地叹了口气，靠在你的脚边静静地把下巴枕在肉垫上小憩。",
    trigger: "遛弯结束后的放松状态、肚子饱饱、或者享受着暖烘烘的耳根抚摸",
    recommendations: ["让它安静地享受美妙的睡眠", "安静地享受这份难得的依偎与陪伴", "继续保持这般平稳舒适的环境氛围"],
    emotionColor: "#6FD9A8"
  }
};

async function startServer() {
  const app = express();
  
  // Increase payload limit to support audio base64 uploads safely
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API endpoint to validate a user's custom API key
  app.post("/api/validate-key", async (req, res) => {
    try {
      const { apiProvider, customApiKey, customBaseUrl, customModel } = req.body;
      if (!customApiKey || !customApiKey.trim()) {
        return res.status(400).json({ valid: false, error: "API key is empty" });
      }
      
      const response = await callGeneralAI({
        apiProvider,
        customApiKey,
        customBaseUrl,
        customModel,
        prompt: "Respond only with the word 'OK' to prove connection."
      });
      
      if (response && response.trim()) {
        return res.json({ valid: true });
      } else {
        return res.json({ valid: false, error: "Empty response from API Provider" });
      }
    } catch (error: any) {
      console.error("API Key Validation error:", error);
      return res.status(200).json({ valid: false, error: error.message || "Invalid API key" });
    }
  });

  // API endpoint to analyze barks
  app.post("/api/analyze", async (req, res) => {
    try {
      const { 
        templateId, 
        dogName, 
        dogBreed, 
        dogAge, 
        notes, 
        audioData, 
        lang, 
        apiProvider, 
        customApiKey, 
        customBaseUrl, 
        customModel 
      } = req.body;
      
      const isChinese = lang === "zh" || lang === "Chinese" || (lang && lang.toLowerCase().includes("chin"));
      const petName = dogName || (isChinese ? "小宝贝" : "your pup");
      const breedStr = dogBreed ? `${dogBreed}` : (isChinese ? "小狗" : "dog");
      const ageStr = dogAge ? (isChinese ? `${dogAge} 岁` : `${dogAge} years old`) : (isChinese ? "幼年" : "young");
      const extraNotes = notes ? `Current posture/notes: "${notes}"` : (isChinese ? "未提供额外备注。" : "No special notes provided.");
      const presetEmotion = templateId || "alert";

      let prompt = `You are an expert veterinary dog behaviorist and canine acoustic translation specialist. 
Analyze the barking behavior and vocalization characteristics for: "${petName}" (a ${ageStr} ${breedStr}).
Context details: ${extraNotes}.

--- CANINE VOCAL ACOUSTIC TAXONOMY REFERENCE DATABASE ---
Use this clinical dictionary to guide your analysis of the canine sound's pitch, intervals, and harmonics:
1. Pitch (Fundamental Frequency Peaks):
   - High Pitch (>450Hz): Indicates joy, intense request, distress, regression, submission, or panic.
   - Mid Pitch (300Hz - 450Hz): Conveys curiosity, alertness, interactive invitations, or attention alerts.
   - Low Pitch (<300Hz): Represents caution, warnings, protective distance-setting, growly notes, or defense alerts.
2. Time Envelopes & Intervals:
   - Ultra-Short Intervals (<0.2s, rapid-fire Staccato): High arousal, alarm trigger, deep excitement, or frantic protection.
   - Medium Intervals (0.5s - 1.2s): Confident exploration, "Who is there?" question cues, steady watchfulness.
   - Long, Continuous, or Modulated notes: Lone howling, whining for social connections, or calling for distant pack mates.
3. Subtypes:
   - Happy Play Yips / High Whimp-yips: Fast rising tones, seeking playful interactions.
   - Separation Distress / Lonely Whines: Long whining curves, thin and light patterns indicating low comfort.
   - Active Alert Alerts: Rhythmic, warning of external movements with variable pitch.
   - Calm Grunts: Flat, slow exhalations indicating absolute ease or post-activity satisfaction.
`;

      let parsedAudioPart: { mimeType: string; data: string } | undefined = undefined;

      if (audioData) {
        prompt += `
[CRITICAL] Audio data has been captured by the client's biological microphone and is attached natively as a sound wave source.
Please audit the biological audio waveform (fundamental frequency, timing offsets, and spectral traits) against the CANINE VOCAL ACOUSTIC TAXONOMY REFERENCE DATABASE. Incorporate these parsed acoustic features directly to deliver maximum scientific truth in your translated details.`;
        
        try {
          if (typeof audioData === "string") {
            if (audioData.startsWith("data:")) {
              const base64Arr = audioData.split(";base64,");
              if (base64Arr.length === 2) {
                const head = base64Arr[0];
                const mime = head.replace("data:", "").split(";")[0] || "audio/webm";
                const data = base64Arr[1];
                parsedAudioPart = { mimeType: mime, data };
              } else {
                parsedAudioPart = { mimeType: "audio/webm", data: audioData };
              }
            } else {
              parsedAudioPart = { mimeType: "audio/webm", data: audioData };
            }
          }
        } catch (e) {
          console.error("Audio base64 splitting / parsing issue:", e);
        }
      } else {
        prompt += `
The client did not upload a live sound wave, so the dog's bark is simulated based on the ${presetEmotion} preset. Analyze this preset behavior against our CANINE VOCAL ACOUSTIC TAXONOMY REFERENCE DATABASE.`;
      }

      if (isChinese) {
        prompt += `
Generate the analysis output exactly as a JSON object matching this specification. The output text values MUST be fully translated into natural, warm, heartwarming simplified Chinese (中文简体):
{
  "emotion": "Primary emotional label in Chinese (e.g. 兴奋 / 无比快乐, 焦虑 / 感到孤单, 警惕 / 充满好奇, 寻求关注, 戒备 / 自卫防护, 平静 / 自得其乐)",
  "confidence": number (between 65 and 98),
  "intent": "A concise one-sentence description in Chinese of the high-level intent of the bark from the owner's perspective",
  "dogTranslation": "A warm, cute, firsthand translation from the dog's point of view in Chinese (e.g. 🐾 '主人主人...'). Sound enthusiastic, extremely cute, sweet, supportive, and matching the specified mood!",
  "trigger": "A short sentence in Chinese describing what likely triggered this behavior based on context",
  "recommendations": ["Action item 1", "Action item 2", "Action item 3"] (3 or 4 short friendly action items in Chinese, NOT medical, just basic dog care recommendations)
}

Be warm, emotional, friendly, and non-technical. Do not render markdown tags around the JSON. Provide raw JSON.`;
      } else {
        prompt += `
Generate the analysis output exactly as a JSON object matching this specification:
{
  "emotion": "A friendly label mapping to the primary emotional signal (e.g. Calm, Alert, Excited, Anxious, Defensive, Attention Seeking)",
  "confidence": number (between 65 and 98, representing AI signal match confidence),
  "intent": "A concise one-sentence description of the high-level intent of the bark from the owner's perspective",
  "dogTranslation": "A warm, heartwarming, highly emotional, and playful translation spoken in first-person from the dog's point of view. Sound enthusiastic, loving, and supportive, matching the specified mood! Make it cute like Finch or Headspace translations.",
  "trigger": "A short sentence describing what likely triggered this behavior based on context",
  "recommendations": ["Action item 1", "Action item 2", "Action item 3"] (3 or 4 short friendly action items, NOT medical, just basic care recommendations)
}

Be warm, emotional, friendly, and non-technical. Do not render markdown tags around the JSON. Provide raw JSON.`;
      }

      try {
        console.log(`Sending bark analysis prompt with biological acoustics mapping to AI... Provider: ${apiProvider || "gemini"}, Name: ${petName}, Breed: ${breedStr}, AudioPresent: ${!!parsedAudioPart}, Lang: ${lang}`);
        
        const rawResText = await callGeneralAI({
          apiProvider,
          customApiKey,
          customBaseUrl,
          customModel,
          prompt,
          audioPart: parsedAudioPart,
          jsonSchema: (!apiProvider || apiProvider === "gemini") ? {
            type: Type.OBJECT,
            properties: {
              emotion: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
              intent: { type: Type.STRING },
              dogTranslation: { type: Type.STRING },
              trigger: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["emotion", "confidence", "intent", "dogTranslation", "trigger", "recommendations"]
          } : undefined
        });

        if (rawResText) {
          const cleanedText = cleanJsonOutput(rawResText);
          const result = JSON.parse(cleanedText);
          
          // Map colors nicely based on detected emotion (checks both English and Chinese keywords)
          let color = "#6D8CFF"; // Soft blue default
          const lowerEmotion = (result.emotion || "").toLowerCase();
          if (lowerEmotion.includes("anxious") || lowerEmotion.includes("lonely") || lowerEmotion.includes("stress") || lowerEmotion.includes("焦虑") || lowerEmotion.includes("孤单")) {
            color = "#8B7CFF"; // Lavender
          } else if (lowerEmotion.includes("excited") || lowerEmotion.includes("joy") || lowerEmotion.includes("play") || lowerEmotion.includes("兴奋") || lowerEmotion.includes("快乐")) {
            color = "#FFD86B"; // Soft Yellow
          } else if (lowerEmotion.includes("alert") || lowerEmotion.includes("curious") || lowerEmotion.includes("警惕") || lowerEmotion.includes("好奇")) {
            color = "#6D8CFF"; // Soft Blue
          } else if (lowerEmotion.includes("attention") || lowerEmotion.includes("seek") || lowerEmotion.includes("food") || lowerEmotion.includes("关注") || lowerEmotion.includes("食物")) {
            color = "#FFB89A"; // Peach
          } else if (lowerEmotion.includes("defensive") || lowerEmotion.includes("protect") || lowerEmotion.includes("growl") || lowerEmotion.includes("戒备") || lowerEmotion.includes("自卫")) {
            color = "#6FD9A8"; // Mint
          } else if (lowerEmotion.includes("calm") || lowerEmotion.includes("sleeping") || lowerEmotion.includes("satisfy") || lowerEmotion.includes("平静") || lowerEmotion.includes("满足")) {
            color = "#6FD9A8"; // Mint
          } else {
            // Pick a color from preset fallback
            const preColorMap: Record<string, string> = {
              "excited": "#FFD86B",
              "anxious": "#8B7CFF",
              "alert": "#6D8CFF",
              "attention": "#FFB89A",
              "defensive": "#6FD9A8",
              "calm": "#6FD9A8"
            };
            color = preColorMap[presetEmotion] || "#6D8CFF";
          }
          
          return res.json({
            ...result,
            emotionColor: color,
            source: "ai"
          });
        }
      } catch (err) {
        console.warn("Custom AI API call failed or is unconfigured. Falling back to procedural analysis generator.", err);
      }

      // Procedural generator fallback
      const basePreset = isChinese 
        ? (FALLBACK_ANALYSES_ZH[presetEmotion] || FALLBACK_ANALYSES_ZH.alert)
        : (FALLBACK_ANALYSES[presetEmotion] || FALLBACK_ANALYSES.alert);
      
      // Inject user's specific context to make fallback feel highly personalized anyway!
      const customizedResult = {
        ...basePreset,
        dogTranslation: isChinese
          ? basePreset.dogTranslation.replace("你", "亲爱的主人").replace("我感觉", `我是 ${petName}，我感觉`)
          : basePreset.dogTranslation.replace("I'm feeling", `My name is ${petName} and I'm feeling`),
        intent: isChinese
          ? basePreset.intent.replace("你", `${petName}最爱的人类`)
          : basePreset.intent.replace("you", `${petName}'s favorite human`),
        source: "procedural_fallback_mode"
      };

      // Add a slight variance in confidence so it looks active
      customizedResult.confidence = Math.min(98, Math.max(65, customizedResult.confidence + Math.floor(Math.random() * 7) - 3));

      setTimeout(() => {
        res.json(customizedResult);
      }, 1200); // Realistic simulated processing wave delay

    } catch (error: any) {
      console.error("General API Error:", error);
      res.status(500).json({ error: error.message || "Unknown error occurred" });
    }
  });

  // Serve static assets/Vite setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BarkBuddy server is singing on http://localhost:${PORT}`);
  });
}

startServer();
