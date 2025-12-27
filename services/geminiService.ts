import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRewardText = async (
  caloriesBurned: number,
  isWeeklySuperReward: boolean,
  streak: number
): Promise<{ title: string; message: string }> => {
  try {
    const model = 'gemini-3-flash-preview';
    
    let prompt = '';
    
    if (isWeeklySuperReward) {
      prompt = `
        The user has completed a full week of workouts in a gamified fitness app.
        Total estimated calories burned this week: ${caloriesBurned * 7} (approx).
        Current Streak: ${streak} days.
        
        Generate a "Super Rare Loot Box" reward message in Russian language (Russian).
        1. Title: Something epic (e.g., "Legendary Supply Crate", "Titan's Favor").
        2. Message: A highly motivating comparison. Compare the effort to something extreme (e.g., Arnold Schwarzenegger, superhero feats, massive food items like pizza or burgers that won't affect their weight now).
        Make it sound like a video game achievement.
        Format as JSON: { "title": "...", "message": "..." }
      `;
    } else {
      prompt = `
        The user completed their daily workout quest.
        Calories burned: ${caloriesBurned}.
        
        Generate a "Daily Loot" reward message in Russian language (Russian).
        1. Title: Fun item name (e.g., "Small Health Potion", "Protein Bar of Power").
        2. Message: Tell them a specific food item they "earned" or a fun fact about fat loss. E.g., "You burned enough to enjoy a glazed donut guilt-free!" or "That's 20g of pure fat gone forever."
        Format as JSON: { "title": "...", "message": "..." }
      `;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Error:", error);
    return {
      title: isWeeklySuperReward ? "Героический Сундук" : "Награда Дня",
      message: isWeeklySuperReward 
        ? "Ты отлично поработал на этой неделе! Твоя дисциплина крепче стали." 
        : `Ты сжег ${caloriesBurned} ккал! Это отличный шаг к цели.`
    };
  }
};
