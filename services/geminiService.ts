
import { GoogleGenAI, Type } from "@google/genai";
import { UserPersona, GeminiAnalysisResult } from "../types";

export const analyzePersona = async (persona: UserPersona): Promise<GeminiAnalysisResult> => {
  // Use recommended initialization pattern and exclusively use process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Basado en el siguiente perfil de User Persona para un ejercicio de Design Thinking, 
    realiza un análisis profundo para extraer un Insight clave y formular una pregunta 'How Might We' (HMW).

    PERFIL DEL USUARIO:
    - Nombre: ${persona.name}
    - Edad: ${persona.age}
    - Ocupación: ${persona.occupation}
    - Sexo/Género: ${persona.gender}
    - Gustos: ${persona.tastes}
    - Miedos: ${persona.fears}
    - Frustraciones: ${persona.frustrations}
    - Deseos: ${persona.desires}

    TAREAS:
    1. Redacta un Insight profundo: Una verdad oculta sobre el comportamiento o necesidad del usuario que no es obvia a simple vista.
    2. Formula una pregunta HMW dinámica dividida en tres partes:
       - Usuario: Quién es el sujeto (debe ser específico).
       - Objetivo: Qué queremos lograr para él.
       - Contexto: Bajo qué condiciones o situación.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          insight: {
            type: Type.STRING,
            description: "Un insight profundo y empático basado en los datos proporcionados."
          },
          hmw_user: {
            type: Type.STRING,
            description: "El segmento de usuario para la pregunta HMW."
          },
          hmw_goal: {
            type: Type.STRING,
            description: "El objetivo o necesidad a resolver."
          },
          hmw_context: {
            type: Type.STRING,
            description: "El contexto o restricción creativa."
          }
        },
        required: ["insight", "hmw_user", "hmw_goal", "hmw_context"]
      }
    }
  });

  // Accessing text property directly (getter) as per instructions
  const jsonStr = response.text || '{}';
  try {
    const result = JSON.parse(jsonStr.trim());
    return result as GeminiAnalysisResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Error al procesar la respuesta de la IA.");
  }
};
