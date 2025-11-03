
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ExtractedInvoiceData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeInvoice = async (imageFile: File): Promise<ExtractedInvoiceData> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const prompt = "Analyze this tax invoice image. Extract the vendor name, invoice number, invoice date, total amount, and a list of all line items (including description, quantity, unit price, and total price). For each piece of information and for the line items list as a whole, provide a brief, one-sentence explanation of what it represents in the context of an invoice. Return the result as a JSON object.";

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [imagePart, { text: prompt }] }],
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    vendor_name: { 
                        type: Type.OBJECT, 
                        properties: { value: { type: Type.STRING }, explanation: { type: Type.STRING } } 
                    },
                    invoice_number: { 
                        type: Type.OBJECT, 
                        properties: { value: { type: Type.STRING }, explanation: { type: Type.STRING } } 
                    },
                    invoice_date: { 
                        type: Type.OBJECT, 
                        properties: { value: { type: Type.STRING }, explanation: { type: Type.STRING } } 
                    },
                    total_amount: { 
                        type: Type.OBJECT, 
                        properties: { value: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
                    },
                    line_items: {
                        type: Type.OBJECT,
                        properties: {
                            value: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: { type: Type.STRING },
                                        quantity: { type: Type.NUMBER },
                                        unit_price: { type: Type.NUMBER },
                                        total_price: { type: Type.NUMBER },
                                    }
                                }
                            },
                            explanation: { type: Type.STRING }
                        }
                    }
                }
            }
        }
    });

    try {
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as ExtractedInvoiceData;
    } catch (e) {
        console.error("Failed to parse Gemini response:", response.text);
        throw new Error("The AI response was not in the expected format. Please try again.");
    }
};

export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio,
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("Image generation failed. No images were returned.");
};

export const getChatSession = () => {
    return ai.chats.create({
        model: 'gemini-flash-lite-latest',
        config: {
            systemInstruction: 'You are a helpful and friendly AI assistant specializing in tax and invoice-related questions. Provide clear, concise, and easy-to-understand answers. Be conversational and approachable.',
        },
    });
};
