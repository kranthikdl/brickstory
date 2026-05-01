import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const KNOWN_STYLES = [
  "Victorian", "Craftsman", "Colonial", "Tudor", "Mid-Century Modern",
  "Ranch", "Cape Cod", "Farmhouse", "Bungalow", "Georgian",
  "Art Deco", "Mediterranean", "Greek Revival", "Italianate",
  "Queen Anne", "Federal", "Prairie", "Contemporary", "Modern",
  "Spanish Colonial", "Dutch Colonial", "French Provincial",
  "Log Cabin", "Cottage", "Split-Level", "A-Frame",
];

export interface ScanResult {
  style: string;
  confidence: number;
  description: string;
}

export async function identifyHomeStyle(imageBase64: string): Promise<ScanResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are an expert architectural historian specializing in American residential architecture. When shown a photo of a home, identify its architectural style. Respond with ONLY a JSON object in this exact format: {"style": "Style Name", "confidence": 0.95, "description": "Brief 1-2 sentence description of why this matches the style."}. The style must be one of these known styles: ${KNOWN_STYLES.join(", ")}. If it doesn't clearly match any, pick the closest match. Confidence should be 0.0-1.0.`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "What architectural style is this home? Identify the style and provide your analysis.",
          },
          {
            type: "image_url",
            image_url: {
              url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
    max_tokens: 300,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content || "";

  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        style: parsed.style || "Unknown",
        confidence: Math.min(1, Math.max(0, parsed.confidence || 0.5)),
        description: parsed.description || "Style identified from image analysis.",
      };
    }
  } catch {
  }

  return {
    style: "Unknown",
    confidence: 0.3,
    description: content || "Unable to determine the architectural style from the provided image.",
  };
}
