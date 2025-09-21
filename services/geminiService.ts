
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateGif = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
  console.log("Starting GIF generation...");

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: prompt,
      image: {
        imageBytes: imageBase64,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1
      }
    });

    console.log("Operation started:", operation);

    while (!operation.done) {
      console.log("Polling for video generation status...");
      await sleep(10000); // Poll every 10 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Current operation status:", operation);
    }
    
    if (operation.error) {
        throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
      console.error("No download link found in the response:", operation);
      throw new Error("Failed to retrieve generated video. The download link was not provided.");
    }
    
    console.log("Video generated. Fetching from:", downloadLink);
    
    const videoResponse = await fetch(`${downloadLink}&key=${API_KEY}`);
    
    if (!videoResponse.ok) {
        const errorText = await videoResponse.text();
        throw new Error(`Failed to download video file: ${videoResponse.statusText} - ${errorText}`);
    }

    const videoBlob = await videoResponse.blob();
    const videoUrl = URL.createObjectURL(videoBlob);
    
    console.log("Video processing complete.");
    return videoUrl;

  } catch (error) {
    console.error("Error in generateGif service:", error);
    if (error instanceof Error) {
        throw new Error(`GIF Generation failed: ${error.message}`);
    }
    throw new Error('An unknown error occurred during GIF generation.');
  }
};
