
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// The detailed artistic prompt translated into English for the model
const ARTISTIC_PROMPT = `
Task: Transform the uploaded image into a high-resolution, black and white artistic portrait, blending 'editorial + fine art photography' styles. Preserve the subject's identity and character; do not alter gender, age, or facial structure.

Composition & Background:
- Composition: Half-length or bust shot, natural and unposed. Allow for slight angle adjustments to optimize lighting and composition.
- Background: Create a large area of negative space for a minimalist, airy feel. The background should be a soft gradient from mid-grey to near-white, with no texture, logos, or text.

Lighting & Atmosphere:
- Lighting & Atmosphere: Use a single, soft light source from the front-left at approximately 45 degrees to create delicate contrast on the face. Retain a subtle catchlight in the eyes, but do not exaggerate it.
- Mood: The mood should be intimate, quiet, and subtle, as if capturing a fleeting moment of thought or breath.

Texture & Detail:
- Texture & Detail: The entire image must be in pure black and white with no color tint. Apply a fine, classic film grain of medium intensity, ensuring it is soft but preserves micro-details in skin and hair. Achieve a balance of high micro-contrast and smooth tonal gradations: shadows should not be crushed (pure black), and highlights should not be blown out (pure white), with natural transitions. Use moderate super-resolution and denoising, but strictly avoid a plastic or over-smoothed skin texture.

Subject Requirements:
- Subject Requirements: Use the uploaded image as the sole reference. Strictly maintain the original facial proportions, hairstyle outline, and expressive mood. The face should emerge subtly from the shadows, creating a sense of mystery and elegance with a hint of melancholy and poetry, but without being overly dramatic.

Output Specifications:
- Output Specifications: Longest edge should be at least 2048px, suitable for printing and cropping. Format: PNG. The background must be clean with natural edges. The image should be sharp and clear but without sharpening halos. No HDR blowouts, banding, or moiré patterns.

Negative Constraints (Strictly Avoid):
- Color, illustration/anime/2D styles, oil painting effects, cartoonization, surreal distortions.
- Over-smoothing, plastic skin, waxy appearance, AI artifacts, double images/ghosting.
- Deformed facial features, incorrect number of fingers/ears, strange props or accessories.
- Text, watermarks, logos, background noise/clutter, lens flare.
`;


export async function generateArtisticPortrait(
  base64ImageData: string,
  mimeType: string
): Promise<{ image: string | null; text: string | null }> {
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [
            {
                inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
                },
            },
            {
                text: ARTISTIC_PROMPT,
            },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    let generatedImage: string | null = null;
    let generatedText: string | null = null;

    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                generatedImage = part.inlineData.data;
            } else if (part.text) {
                generatedText = part.text;
            }
        }
    }
    
    if (!generatedImage && !generatedText) {
        throw new Error("The model did not return any content.");
    }
    
    return { image: generatedImage, text: generatedText };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error("An unexpected error occurred while communicating with the Gemini API.");
  }
}
