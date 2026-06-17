import { Tip, AudioPreset, AnalysisResult, DogProfile } from "./types";

// @ts-ignore
import schnauzerBirthday from "./assets/images/schnauzer_birthday_1781578209861.jpg";

export const DEFAULT_PROFILE: DogProfile = {
  name: "Luna",
  breed: "Golden Retriever",
  age: "2",
  gender: "Female",
  behaviorSummary: "Usually Calm, Occasionally Alert",
  healthNotes: "Loves carrots. Slight grass allergy in summer.",
};

export const AUDIO_PRESETS: AudioPreset[] = [
  {
    id: "excited",
    name: "Happy Playful Bark",
    description: "High-pitched, rapid double-woof",
    emotion: "Excited / Joyful",
    emoji: "🎉"
  },
  {
    id: "anxious",
    name: "Whimper & Soft Cry",
    description: "Lower pitch, trailing high tones",
    emotion: "Anxious / Lonely",
    emoji: "🥺"
  },
  {
    id: "alert",
    name: "Alert Room Bark",
    description: "Medium pitch, single sudden bark",
    emotion: "Alert / Curious",
    emoji: "👀"
  },
  {
    id: "attention",
    name: "Attention Demand Yelp",
    description: "Short high-frequency repeating sounds",
    emotion: "Attention Seeking",
    emoji: "🍖"
  },
  {
    id: "defensive",
    name: "Low Defensive Growl",
    description: "Deep rolling tone with warning snap",
    emotion: "Defensive / Protective",
    emoji: "🛡️"
  }
];

export const INITIAL_HISTORY: AnalysisResult[] = [
  {
    id: "hist-1",
    emotion: "Excited / Joyful",
    confidence: 94,
    intent: "Inviting you to play or celebrating your presence!",
    dogTranslation: "Oh boy! You're here, I'm here! Let's find my favorite squeaky ball and run around the room together right now!",
    trigger: "Sees a toy, owner returning, or anticipating food",
    recommendations: ["Grab a toy and play", "Give them a friendly pet", "Match their happy energy"],
    emotionColor: "#FFD86B",
    date: "June 14, 2026, 6:30 PM",
    dogName: "Luna",
    dogBreed: "Golden Retriever",
    recordingDuration: 5,
    riskLevel: "Low"
  },
  {
    id: "hist-2",
    emotion: "Anxious / Lonely",
    confidence: 78,
    intent: "Seeking reassurance, comfort, or physical closeness.",
    dogTranslation: "I'm feeling a little unsure or lonely right now. Can you sit near me and tell me I'm a good dog?",
    trigger: "Separation or feeling left alone in a quiet room",
    recommendations: ["Speak in a calm, soft voice", "Offer gentle slow strokes", "Stay nearby in the same room"],
    emotionColor: "#8B7CFF",
    date: "June 13, 2026, 11:20 AM",
    dogName: "Luna",
    dogBreed: "Golden Retriever",
    recordingDuration: 10,
    riskLevel: "Medium"
  },
  {
    id: "hist-3",
    emotion: "Alert / Curious",
    confidence: 85,
    intent: "Checking out an unfamiliar event or passing noise.",
    dogTranslation: "Whoosh! What was that tiny noise outside? I just want to keep us both safe and make sure you heard it too!",
    trigger: "Heard neighbors walking in the hallway outside",
    recommendations: ["Acknowledge their warning gently", "Check the window", "Redirect to a chew toy"],
    emotionColor: "#6D8CFF",
    date: "June 11, 2026, 3:45 PM",
    dogName: "Luna",
    dogBreed: "Golden Retriever",
    recordingDuration: 6,
    riskLevel: "Low"
  }
];

export const TIPS_DATA: Tip[] = [
  {
    id: "tip-1",
    title: "How to calm an anxious dog in high stress situations",
    category: "Anxiety",
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=600",
    excerpt: "Anxiety can strike dogs in various situations, from thunderous storms to firework displays. Learn simple, reassuring techniques to bring immediate solace.",
    readTime: "4 min read",
    content: [
      "Create a secure, snug sanctuary: When fear sets in, dogs look for tight, shelter-like spaces. Set up a cozy corner, playpen, or crate with soft blankets and a piece of clothing with your scent.",
      "Engage in calm-touch reassurance: Dogs are incredibly sensitive to tactile cues. Avoid patting them quickly, which can mimic nervous excitement. Instead, provide slow, long, gentle strokes down their back while breathing deeply yourself.",
      "Use white noise or soothing classical notes: Soft, ambient sounds help mask sudden triggers outside. Many dog owners find success with specialized calming playlists or a classic white noise machine.",
      "Equip with high-value puzzle interactives: Channeling anxious adrenaline into cognitive problem-solving (like lick mats layered with peanut butter or treats inside a snug toy) triggers positive brain chemicals."
    ]
  },
  {
    id: "tip-2",
    title: "Understanding stranger distress: Why dogs bark at visitors",
    category: "Barking",
    image: schnauzerBirthday,
    excerpt: "Does your quiet companion transform into a warning siren when people knock? Discover the defense triggers and how to build positive stranger greetings.",
    readTime: "5 min read",
    content: [
      "Acknowledge their instinct: To your dog, a knock on the door or a stranger approaching is a massive surprise event. They are signaling that someone is encroaching on your collective secure space.",
      "Never yell or match their tone: Raising your voice to say 'Quiet!' or 'Stop barking!' often sounds like you are adding barks to their alert. They think, 'Wow, human is screaming too, it must be an emergency!'",
      "Assign a target-place job: Train your dog to target a specific spot—like their bed or a special rug—whenever the door sounds. Giving them a known job ('Go to your house') redirects the adrenaline into focused performance.",
      "Reward door-knocks with delicious treats: Associate the sound of visitors with absolute favorites. When someone enters, let them toss (without direct eye contact) a premium piece of chicken or cheese. Turn fears into a welcoming feast!"
    ]
  },
  {
    id: "tip-3",
    title: "Building supreme confidence in your young pup",
    category: "Training",
    image: "https://images.unsplash.com/photo-1517423568366-8b83523034fd?auto=format&fit=crop&q=80&w=600",
    excerpt: "A confident dog lives a happy, stress-free life. Explore weekly socialization blueprints, target touches, and adventurous exploration secrets.",
    readTime: "3 min read",
    content: [
      "Introduce diverse textures and terrains: Help pups walk over bubble wrap, tarps, sand, grates, and slick floors at an early age. Experiencing diverse touch surfaces stimulates neural growth and builds fearless footing.",
      "The choice-reward game: Let your dog explore tall cardboard boxes or step onto unstable balance stools entirely at their own pace. Rewarding self-directed curiosity makes them natural problem solvers.",
      "Socialize gradually, not overwhelmingly: Group dog parks can often overwhelm shy pups. Prefer curated, 1-on-1 matches with balanced, polite dogs to maintain positive safety memories."
    ]
  },
  {
    id: "tip-4",
    title: "Unraveling night barks: Why your dog sings to the moon",
    category: "Behavior",
    image: "https://images.unsplash.com/photo-1544568100-847a948585b9?auto=format&fit=crop&q=80&w=600",
    excerpt: "Nighttime vocalizations can be exhausting for dog parents. Let's look at sensory triggers, evening shadows, and establishing peaceful slumber habits.",
    readTime: "4 min read",
    content: [
      "Super-hearing alerts: During quiet nights, outdoor sounds like crickets, distant sirens, wind, or neighbors shifting are magnified. Your dog's hearing is multiple times sharper than yours, turning tiny murmurs into events.",
      "Establish a robust sleep schedule: Ensure your dog has a high-energy walk and play session in the early evening. A physically tired and mentally satisfied pup is much more likely to settle immediately.",
      "Adjust bedroom light & shadows: Sometimes streetlights cast creepy blowing tree shadows onto bedroom walls. Sleep masks, heavy curtains, or shifting their bed away from direct window views can bring instant tranquility."
    ]
  }
];
