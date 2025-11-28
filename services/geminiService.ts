import { GoogleGenAI, Type } from "@google/genai";
import { FIS_SX_FIELDS, ColumnMapping } from "../types";

const parseJsonSafe = (text: string) => {
  try {
    // Remove markdown code blocks if present
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse JSON from AI response", e);
    return null;
  }
};

export const suggestMapping = async (excelHeaders: string[]): Promise<ColumnMapping | null> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key available for Gemini.");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const fisFieldsList = FIS_SX_FIELDS.map(f => `${f.key} (${f.description})`).join(', ');

  const prompt = `
    I have an Excel file containing Ski Cross (SX) race results.
    The columns in the Excel file are: ${JSON.stringify(excelHeaders)}.
    
    I need to map these columns to the standard FIS XML format fields:
    ${fisFieldsList}
    
    Please analyze the semantic meaning of the Excel headers and map them to the corresponding FIS field keys.
    If a field has no clear match in the Excel headers, omit it from the mapping.
    
    Return the result as a JSON object where the keys are the FIS field keys (e.g., 'bib', 'lastname') and the values are the exact strings from the Excel headers array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          description: "Mapping of FIS fields to Excel headers",
          properties: Object.fromEntries(
            FIS_SX_FIELDS.map(field => [
              field.key,
              { type: Type.STRING, description: `The Excel header corresponding to ${field.label}` }
            ])
          ),
        },
      },
    });

    const json = parseJsonSafe(response.text);
    return json as ColumnMapping;

  } catch (error) {
    console.error("Gemini mapping error:", error);
    return null;
  }
};