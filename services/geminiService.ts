
import { GoogleGenAI, Type } from "@google/genai";
import { Match, SquadPlayer } from "../types";

// Always initialize GoogleGenAI with the process.env.API_KEY within functions to ensure the correct context.
export const getMatchAnalysis = async (match: Match, lang: 'tr' | 'en' = 'tr') => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const langPrompt = lang === 'tr' 
      ? "Professional football commentator in Turkish. Fun, witty, 2 sentences. Include football jargon and some trash talk."
      : "Professional football commentator in English. Fun, witty, 2 sentences. Include football jargon and some trash talk.";

    const prompt = `
      ${langPrompt}
      Match: ${match.homeTeam} vs ${match.awayTeam}.
      Odds: Home ${match.odds.home}, Draw ${match.odds.draw}, Away ${match.odds.away}.
      Keep it brief.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || (lang === 'tr' ? "Analiz mevcut değil. İçgüdülerine güven!" : "No analysis available. Trust your gut!");
  } catch (error) {
    console.error("Gemini Error:", error);
    return lang === 'tr' 
      ? "AI Gözlemcisi trafiğe takıldı. Bahsinde iyi şanslar!" 
      : "The AI scout is stuck in traffic. Good luck with your bet!";
  }
};

/**
 * Searches for an official football team logo URL using Google Search grounding.
 */
export const searchTeamLogo = async (teamName: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Find the direct official logo URL (PNG or SVG) for the football team: "${teamName}". 
    Return ONLY the raw URL string, nothing else. No markdown, no quotes. 
    If you can't find a direct high-quality PNG/SVG image link, return null.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const url = response.text?.trim();
    if (url && url.startsWith('http')) {
      return url;
    }
    return null;
  } catch (error) {
    console.error(`Error searching logo for ${teamName}:`, error);
    return null;
  }
};

/**
 * Parses raw OSM text (squads or fixtures) into structured JSON data.
 */
export const parseOSMData = async (rawText: string): Promise<{
  type: 'squad' | 'fixture',
  teamName?: string,
  players?: SquadPlayer[],
  matches?: any[]
} | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Analyze this raw text from Online Soccer Manager (OSM) or a Python data export. 
    Extract structured data. 
    Format: JSON.
    Identify if it's a squad list (with player names, positions GK/DF/MF/FW, and ratings) or a fixture list.
    
    Data: "${rawText}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: "squad or fixture" },
            teamName: { type: Type.STRING },
            players: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  position: { type: Type.STRING, description: "GK, DF, MF, or FW" },
                  rating: { type: Type.NUMBER }
                },
                required: ["name", "position", "rating"]
              }
            },
            matches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  homeTeam: { type: Type.STRING },
                  awayTeam: { type: Type.STRING },
                  odds: {
                    type: Type.OBJECT,
                    properties: {
                      home: { type: Type.NUMBER },
                      draw: { type: Type.NUMBER },
                      away: { type: Type.NUMBER }
                    }
                  }
                }
              }
            }
          },
          required: ["type"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("OSM Parsing Error:", error);
    return null;
  }
};
