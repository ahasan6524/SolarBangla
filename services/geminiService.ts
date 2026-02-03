import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini Client
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

export const getSolarAdvice = async (userQuery: string, contextData?: string): Promise<string> => {
  if (!apiKey) {
    return "API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.";
  }

  // List of models to try in order of preference
  const modelsToTry = ["gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro"];
  let lastError = "";

  for (const modelName of modelsToTry) {
    try {
      console.log(`Trying Gemini model: ${modelName}...`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: `You are SolarBangla AI, an expert solar energy consultant for Bangladesh. 
Your goal is to help users understand solar energy, costs in BDT (Bangladeshi Taka), and technical feasibility.

You have access to the following top-rated solar vendors in Bangladesh:
1. Rahimafrooz Renewable Energy (Tier 1 panels, Premium pricing)
2. Solarland Bangladesh (Mid-range, good service)
3. Osprey Solar (Budget-friendly)
4. Electro Solar (Chittagong focused)

When suggesting products:
- Recommend Monocrystalline panels (Longi, Jinko, Trina) for high efficiency.
- Mention String Inverters (Huawei, Growatt) or Microinverters depending on size.
- Use Bengali Taka (৳) for all prices. Approx 60,000 - 80,000 BDT per kW for turnkey installation.

Be professional, concise, and helpful.
${contextData ? `\n\nUSER CONTEXT:\n${contextData}\n\nUse this context to tailor your recommendations (e.g. system size, budget).` : ''}`
      });

      const result = await model.generateContent(userQuery);
      const response = await result.response;
      const text = response.text();

      if (text) return text;
    } catch (error: any) {
      lastError = error?.message || "Unknown error";
      console.error(`Error with model ${modelName}:`, lastError);

      // If it's not a 404 (model not found), don't bother trying other models
      if (!lastError.includes('404') && !lastError.includes('not found')) {
        break;
      }
    }
  }

  // If all models failed, provide structured feedback
  if (lastError.includes('API_KEY_INVALID')) {
    return "ERROR: The API key is invalid. Please generate a new key at aistudio.google.com.";
  }
  if (lastError.includes('PERMISSION_DENIED')) {
    return "ERROR: Permission denied. Make sure your API key has 'Generative Language API' enabled and check billing/quota.";
  }

  return `AI Error: ${lastError}. This usually means the model is unavailable or the API key is restricted. Please check Google AI Studio settings.`;
};
