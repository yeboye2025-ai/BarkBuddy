export interface AnalysisResult {
  id: string;
  emotion: string;
  confidence: number;
  intent: string;
  dogTranslation: string;
  trigger: string;
  recommendations: string[];
  emotionColor: string;
  date: string;
  dogName: string;
  dogBreed: string;
  recordingDuration: number; // in seconds
  riskLevel: "Low" | "Medium" | "High";
}

export interface DogProfile {
  name: string;
  breed: string;
  age: string;
  gender: string;
  behaviorSummary: string;
  healthNotes: string;
  avatar?: string;
}

export interface Tip {
  id: string;
  title: string;
  category: "Anxiety" | "Barking" | "Training" | "Behavior";
  image: string;
  excerpt: string;
  content: string[];
  readTime: string;
}

export interface AudioPreset {
  id: string;
  name: string;
  description: string;
  emotion: string;
  emoji: string;
}
