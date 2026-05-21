import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

// Initialize Gemini API
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security Middlewares
  app.use(helmet({
    contentSecurityPolicy: false, // Disabled for local dev/Vite compat
    crossOriginEmbedderPolicy: false,
  }));
  
  app.use(cors({
    origin: process.env.APP_URL || "*",
    methods: ["GET", "POST"]
  }));

  // Rate Limiting to prevent brute-force and DDoS
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: { error: "Too many requests from this IP, please try again after 15 minutes" }
  });
  app.use("/api/", limiter); // Apply to all API routes

  // Payload body size limit
  app.use(express.json({ limit: "10kb" }));

  // API Route for AI Recommendations
  app.post("/api/recommend", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({ error: "Gemini API key not configured." });
      }
      
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      const systemInstruction = `You are an expert anime recommender AI for a platform called 'AniStream AI'.
The user will ask for anime recommendations. Respond with a valid JSON array of objects representing the recommended anime.
Each object MUST have these exact properties: title (string), synopsis (string, max 2 sentences), genre (array of strings), year (number), score (number 1-10).
Maximum 4 recommendations. Do not wrap the JSON in markdown codeblocks. Return plain JSON parsing directly.`;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      let responseText = response.text || "[]";
      
      // Clean up markdown just in case the model ignores the instruction
      if (responseText.startsWith("```json")) {
         responseText = responseText.replace(/```json/g, '').replace(/```/g, '');
      }

      const parsedData = JSON.parse(responseText.trim());
      
      res.json({ recommendations: parsedData });
    } catch (error: any) {
      console.error("AI Gen Error:", error);
      res.status(500).json({ error: "Failed to generate recommendations." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
