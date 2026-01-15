import { GoogleGenAI } from "@google/genai";
import { UploadedImage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates an image using Gemini based on a text prompt and optional reference image.
 */
export const generateImageContent = async (
  prompt: string,
  referenceImage?: UploadedImage | null
): Promise<string> => {
  try {
    // Determine model based on whether we have a reference image or complex requirements.
    // gemini-2.5-flash-image is excellent for general generation and editing.
    const modelId = 'gemini-2.5-flash-image';

    const parts: any[] = [];

    // If there is a reference image, add it to parts first
    if (referenceImage) {
      parts.push({
        inlineData: {
          data: referenceImage.base64,
          mimeType: referenceImage.mimeType,
        },
      });
      // If we have an image, the prompt acts as an instruction for editing/transformation
      parts.push({
        text: prompt || "Generate a digital art variation of this image.",
      });
    } else {
      // Text-to-image only
      parts.push({
        text: prompt,
      });
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      config: {
        // Image generation specific configs could go here if using Imagen models,
        // but for Gemini 2.5 Flash Image, we often just rely on the prompt.
      }
    });

    // Iterate through candidates to find the image part
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        const content = candidates[0].content;
        if (content && content.parts) {
            for (const part of content.parts) {
                if (part.inlineData && part.inlineData.data) {
                    return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
                }
            }
        }
    }

    throw new Error("No image data found in response. The model might have returned text instead.");

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate image.");
  }
};