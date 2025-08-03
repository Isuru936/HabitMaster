// import { OpenAI } from "openai";
// import type { Questionnaire } from "../shared/schema";
// import { generatePersonalizedHabits } from "./syntheticDatabase";
// import { env } from './env';

// // Initialize OpenAI client (this will now work)
// const openai = new OpenAI({
//   apiKey: env.openaiApiKey || "sk-placeholder-key-for-development"
// });

// export interface HabitRecommendation {
//   title: string;
//   description: string;
//   category: string;
//   targetValue: number;
//   unit: string;
//   reminderTime: string;
//   frequency: string;
//   color: string;
//   icon: string;
// }

// export async function generateHabitRecommendations(
//   questionnaire: Questionnaire
// ): Promise<HabitRecommendation[]> {
//   const syntheticHabits = generatePersonalizedHabits(questionnaire);
  
//   const recommendations: HabitRecommendation[] = syntheticHabits.map(habit => ({
//     title: habit.title,
//     description: habit.description,
//     category: habit.category,
//     targetValue: habit.targetValue,
//     unit: habit.unit,
//     reminderTime: habit.reminderTime,
//     frequency: habit.frequency,
//     color: habit.color,
//     icon: habit.icon
//   }));

//   // Use centralized env instead of process.env
//   if (env.openaiApiKey && env.openaiApiKey !== "sk-placeholder-key-for-development") {
//     try {
//       const enhancedRecommendations = await enhanceRecommendationsWithAI(questionnaire, recommendations);
//       return enhancedRecommendations;
//     } catch (error: any) {
//       console.log("OpenAI enhancement failed, using synthetic recommendations:", error.message);
//     }
//   }
  
//   return recommendations;
// }

// export async function generateAIRecommendations(
//   questionnaire: Questionnaire
// ): Promise<HabitRecommendation[]> {
//   return generateHabitRecommendations(questionnaire);
// }

// async function enhanceRecommendationsWithAI(
//   questionnaire: Questionnaire,
//   baseRecommendations: HabitRecommendation[]
// ): Promise<HabitRecommendation[]> {
//   const prompt = `Based on the following user profile and base recommendations, enhance and personalize these habit suggestions:

// User Profile:
// - Focus Areas: ${questionnaire.focusAreas?.join(", ") || "Not specified"}
// - Motivation Time: ${questionnaire.motivationTime || "Not specified"}
// - Mood: ${questionnaire.mood || "Not specified"}
// - Motivation Style: ${questionnaire.motivationStyle || "Not specified"}
// - Consistency Rating: ${questionnaire.consistencyRating || "Not specified"}/5
// - Main Distractions: ${questionnaire.mainDistraction || "Not specified"}

// Base Recommendations: ${JSON.stringify(baseRecommendations, null, 2)}

// Please return an enhanced JSON array of exactly 10 habits with personalized descriptions and optimized reminder times based on their profile. Maintain the same structure but improve descriptions and timing.`;

//   const response = await openai.chat.completions.create({
//     model: "gpt-4o",
//     messages: [
//       { 
//         role: "system",
//         content: "You are an expert habit coach. Enhance habit recommendations with personalized insights while maintaining the JSON structure.",
//       },
//       { 
//         role: "user",
//         content: prompt,
//       }
//     ],
//     response_format: { type: "json_object" },
//   });

//   const result = JSON.parse(response.choices[0].message.content || "{}");
//   return result.habits || baseRecommendations;
// }

// export async function generatePersonalizedInsight(
//   habits: any[],
//   completions: any[]
// ): Promise<{ title: string; content: string; type: string }> {
//   try {
//     const habitSummary = habits.map(h => `${h.title} (${h.category})`).join(", ");
//     const recentCompletions = completions.slice(-7);

//     const prompt = `Based on the user's habit data, generate a personalized insight or suggestion:

// User's Habits: ${habitSummary}
// Recent Completions: ${recentCompletions.length} in the last 7 days

// Provide a JSON response with:
// - title: Brief title for the insight
// - content: Helpful, encouraging message with actionable advice (2-3 sentences)
// - type: One of "suggestion", "motivation", "tip"

// Focus on patterns, improvements, or encouragement based on their progress.`;

//     const response = await openai.chat.completions.create({
//       model: "gpt-4o",
//       messages: [
//         {
//           role: "system",
//           content: "You are a supportive habit coach. Provide encouraging, actionable insights.",
//         },
//         {
//           role: "user",
//           content: prompt,
//         }
//       ],
//       response_format: { type: "json_object" },
//     });

//     const result = JSON.parse(response.choices[0].message.content || "{}");
//     return {
//       title: result.title || "Keep Going!",
//       content: result.content || "You're building great habits. Consistency is key to success!",
//       type: result.type || "motivation"
//     };
//   } catch (error) {
//     console.error("Failed to generate AI insight:", error);
//     return {
//       title: "Keep Going!",
//       content: "You're building great habits. Consistency is key to success!",
//       type: "motivation"
//     };
//   }
// }

// const openaiService = {
//   generateHabitRecommendations,
//   generateAIRecommendations,
//   generatePersonalizedInsight
// };

// export default openaiService;
// server/openai.ts
// COMMENTED OUT: Real OpenAI implementation for development/testing
// import { OpenAI } from "openai";
import type { Questionnaire } from "../shared/schema";
import { generatePersonalizedHabits } from "./syntheticDatabase";
import { env, isOpenAIEnabled } from './env';

// MOCK: OpenAI client replacement for testing
const mockOpenAI = {
  chat: {
    completions: {
      create: async (options: any) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock responses based on the request
        if (options.messages[0]?.content?.includes("habit coach")) {
          return {
            choices: [{
              message: {
                content: JSON.stringify({
                  habits: [
                    {
                      title: "Morning Meditation (Enhanced)",
                      description: "Start your day with 10 minutes of mindfulness to reduce stress and improve focus throughout the day",
                      category: "Mindfulness",
                      targetValue: 10,
                      unit: "minutes",
                      reminderTime: "07:00",
                      frequency: "daily",
                      color: "#8B5CF6",
                      icon: "fas fa-om"
                    },
                    {
                      title: "Hydration Tracking (Personalized)",
                      description: "Drink 8 glasses of water daily to maintain energy and support your health goals",
                      category: "Health",
                      targetValue: 8,
                      unit: "glasses",
                      reminderTime: "08:00",
                      frequency: "daily",
                      color: "#06B6D4",
                      icon: "fas fa-tint"
                    }
                  ]
                })
              }
            }]
          };
        } else {
          // Mock insight response
          return {
            choices: [{
              message: {
                content: JSON.stringify({
                  title: "Great Progress!",
                  content: "You're building consistent habits! Try focusing on one habit at a time to maximize your success rate.",
                  type: "motivation"
                })
              }
            }]
          };
        }
      }
    }
  }
};

// COMMENTED OUT: Real OpenAI initialization
// const openai = new OpenAI({
//   apiKey: env.openaiApiKey || "sk-placeholder-key-for-development"
// });

// Use mock instead of real OpenAI
const openai = mockOpenAI;

export interface HabitRecommendation {
  title: string;
  description: string;
  category: string;
  targetValue: number;
  unit: string;
  reminderTime: string;
  frequency: string;
  color: string;
  icon: string;
}

export async function generateHabitRecommendations(
  questionnaire: Questionnaire
): Promise<HabitRecommendation[]> {
  const syntheticHabits = generatePersonalizedHabits(questionnaire);
  
  const recommendations: HabitRecommendation[] = syntheticHabits.map(habit => ({
    title: habit.title,
    description: habit.description,
    category: habit.category,
    targetValue: habit.targetValue,
    unit: habit.unit,
    reminderTime: habit.reminderTime,
    frequency: habit.frequency,
    color: habit.color,
    icon: habit.icon
  }));

  // MOCK: Always use synthetic data for testing, with optional mock AI enhancement
  if (isOpenAIEnabled && env.nodeEnv === 'production') {
    // COMMENTED OUT: Real OpenAI enhancement (only in production with real API key)
    // try {
    //   const enhancedRecommendations = await enhanceRecommendationsWithAI(questionnaire, recommendations);
    //   return enhancedRecommendations;
    // } catch (error: any) {
    //   console.log("OpenAI enhancement failed, using synthetic recommendations:", error.message);
    // }
    console.log("🤖 Mock: Using synthetic habits (OpenAI disabled for testing)");
  }
  
  return recommendations;
}

export async function generateAIRecommendations(
  questionnaire: Questionnaire
): Promise<HabitRecommendation[]> {
  return generateHabitRecommendations(questionnaire);
}

// MOCK: Enhanced with simulated AI responses
export async function enhanceRecommendationsWithAI(
  questionnaire: Questionnaire,
  baseRecommendations: HabitRecommendation[]
): Promise<HabitRecommendation[]> {
  console.log("🤖 Mock: Simulating AI enhancement...");
  
  const prompt = `Based on the following user profile and base recommendations, enhance and personalize these habit suggestions:

User Profile:
- Focus Areas: ${questionnaire.focusAreas?.join(", ") || "Not specified"}
- Motivation Time: ${questionnaire.motivationTime || "Not specified"}
- Mood: ${questionnaire.mood || "Not specified"}
- Motivation Style: ${questionnaire.motivationStyle || "Not specified"}
- Consistency Rating: ${questionnaire.consistencyRating || "Not specified"}/5
- Main Distractions: ${questionnaire.mainDistraction || "Not specified"}

Base Recommendations: ${JSON.stringify(baseRecommendations, null, 2)}

Please return an enhanced JSON array of exactly 10 habits with personalized descriptions and optimized reminder times based on their profile. Maintain the same structure but improve descriptions and timing.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Mock doesn't actually use this
      messages: [
        { 
          role: "system",
          content: "You are an expert habit coach. Enhance habit recommendations with personalized insights while maintaining the JSON structure.",
        },
        { 
          role: "user",
          content: prompt,
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.habits || baseRecommendations;
  } catch (error) {
    console.log("🤖 Mock AI enhancement failed, using synthetic recommendations");
    return baseRecommendations;
  }
}

export async function generatePersonalizedInsight(
  habits: any[],
  completions: any[]
): Promise<{ title: string; content: string; type: string }> {
  try {
    console.log("🤖 Mock: Generating personalized insight...");
    
    const habitSummary = habits.map(h => `${h.title} (${h.category})`).join(", ");
    const recentCompletions = completions.slice(-7);

    const prompt = `Based on the user's habit data, generate a personalized insight or suggestion:

User's Habits: ${habitSummary}
Recent Completions: ${recentCompletions.length} in the last 7 days

Provide a JSON response with:
- title: Brief title for the insight
- content: Helpful, encouraging message with actionable advice (2-3 sentences)
- type: One of "suggestion", "motivation", "tip"

Focus on patterns, improvements, or encouragement based on their progress.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Mock doesn't actually use this
      messages: [
        {
          role: "system",
          content: "You are a supportive habit coach. Provide encouraging, actionable insights.",
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      title: result.title || "Keep Going!",
      content: result.content || "You're building great habits. Consistency is key to success!",
      type: result.type || "motivation"
    };
  } catch (error) {
    console.error("🤖 Mock: Failed to generate AI insight:", error);
    return {
      title: "Keep Building Habits!",
      content: "You're making great progress with your habits. Focus on consistency and celebrate small wins!",
      type: "motivation"
    };
  }
}

// Enhanced mock service for comprehensive testing
const openaiService = {
  generateHabitRecommendations,
  generateAIRecommendations,
  generatePersonalizedInsight,
  
  // Additional mock methods for testing
  mockStatus: () => ({
    enabled: isOpenAIEnabled,
    mode: "mock",
    apiKey: env.openaiApiKey ? "configured" : "missing",
    environment: env.nodeEnv
  })
};

export default openaiService;
