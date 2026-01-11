import { GoogleGenAI } from "@google/genai";

export const getMathHint = async (
  numbers: number[],
  target: number
): Promise<{ possible: boolean; solution: string; explanation?: string }> => {
  if (!import.meta.env.VITE_GEMINI_API_KEY) {
    throw new Error("API Key is missing: VITE_GEMINI_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

  const prompt = `
    I am playing a math game.
    I have these 4 numbers: [${numbers.join(', ')}].
    My target number is: ${target}.
    
    The rules are:
    1. You MUST use EXACTLY these 4 numbers.
    2. You MUST use each number EXACTLY once.
    3. You can use addition (+), subtraction (-), multiplication (*), division (/), and parentheses ().
    4. The result of the expression must equal exactly ${target}.
    
    Task:
    Determine if this is mathematically possible.
    
    Return a JSON object with this structure:
    {
      "possible": boolean,
      "solution": "string of the mathematical expression (e.g. '(4+5)*2-1') or null if impossible",
      "explanation": "Short text explanation (max 1 sentence) or friendly encouragement if impossible"
    }
    
    Do NOT use any other text, just the JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");

    const result = JSON.parse(text);
    return {
      possible: result.possible,
      solution: result.solution || "",
      explanation: result.explanation
    };

  } catch (error) {
    console.error("Error fetching hint from Gemini:", error);
    return {
      possible: false,
      solution: "",
      explanation: "Unable to contact the AI assistant right now. Please try again."
    };
  }
};
