const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');

// Access API key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to convert file to GoogleGenerativeAI part
function fileToGenerativePart(path, mimeType) {
    return {
        inlineData: {
            data: fs.readFileSync(path).toString("base64"),
            mimeType
        },
    };
}

const analyzeImage = async (imagePath) => {
    try {
        // Check if API key is configured
        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is not set. Converting to mocked response.");
            return mockResponse();
        }

        if (!fs.existsSync(imagePath)) {
            throw new Error('Image file not found');
        }

        // Use Gemini Flash Latest (Standard Free Tier)
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const prompt = "Analyze this image of a livestock animal. Identify the animal species. If there are visible signs of disease or health issues, describe them and name the likely disease. Also provide a confidence level (0-1) for your assessment. Return the result as a valid JSON array of objects with keys: 'diseaseName', 'confidence' (number), and 'description'. If the animal looks healthy, return 'Healthy' as the diseaseName with high confidence.";

        const imagePart = fileToGenerativePart(imagePath, "image/jpeg"); // Assuming jpeg/png handling in controller

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();

        console.log("Gemini Raw Response:", text);

        // Try to parse JSON from the text response
        // Gemini might wrap JSON in markdown code blocks ```json ... ```
        let jsonStr = text;
        if (text.includes("```json")) {
            jsonStr = text.split("```json")[1].split("```")[0];
        } else if (text.includes("```")) {
            jsonStr = text.split("```")[1].split("```")[0];
        }

        try {
            const parsed = JSON.parse(jsonStr);
            return Array.isArray(parsed) ? parsed : [parsed];
        } catch (parseError) {
            console.error("Failed to parse Gemini JSON:", parseError);
            // Fallback if parsing fails but we got text
            return [{
                diseaseName: "Analysis Complete",
                confidence: 0.8,
                description: text.substring(0, 200) + "..."
            }];
        }

    } catch (error) {
        console.error('AI Service Error:', error);
        // Fallback to mock if API fails (e.g., quota exceeded or key invalid) to keep app running
        return mockResponse();
    }
};

const mockResponse = () => {
    return [
        {
            diseaseName: "Healthy (Mocked)",
            confidence: 0.95,
            description: "AI Service is in mock mode. Please configure GEMINI_API_KEY to get real analysis."
        }
    ];
};

module.exports = { analyzeImage };
