import type { Express } from "express";
import { createServer, type Server } from "http";
import {
  explainNotes,
  summarizeNotes,
  generateQuiz,
  generateTutorQuestions,
  extractTextFromImage,
  processCustomRequest,
  gradeQuizAttempt,
  chat,
  homeworkHelp,
  tutorHelp,
  essayHelp,
} from "./gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Routes - all require text in request body
  
  app.post("/api/ai/explain", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await explainNotes(text);
      res.json(result);
    } catch (error: any) {
      console.error("Explain error:", error);
      res.status(500).json({ message: error.message || "Failed to explain notes" });
    }
  });

  app.post("/api/ai/summarize", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await summarizeNotes(text);
      res.json(result);
    } catch (error: any) {
      console.error("Summarize error:", error);
      res.status(500).json({ message: error.message || "Failed to summarize notes" });
    }
  });

  app.post("/api/ai/quiz", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await generateQuiz(text);
      res.json(result);
    } catch (error: any) {
      console.error("Quiz generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate quiz" });
    }
  });

  app.post("/api/ai/tutor", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await generateTutorQuestions(text);
      res.json(result);
    } catch (error: any) {
      console.error("Tutor mode error:", error);
      res.status(500).json({ message: error.message || "Failed to generate tutor questions" });
    }
  });

  app.post("/api/ai/ocr", async (req, res) => {
    try {
      const { imageUrl } = req.body;
      
      if (!imageUrl || typeof imageUrl !== "string") {
        return res.status(400).json({ message: "Image URL is required" });
      }

      const result = await extractTextFromImage(imageUrl);
      res.json(result);
    } catch (error: any) {
      console.error("OCR error:", error);
      res.status(500).json({ message: error.message || "Failed to extract text from image" });
    }
  });

  app.post("/api/ai/custom-request", async (req, res) => {
    try {
      const { text, request } = req.body;
      
      if (!text || typeof text !== "string" || !request || typeof request !== "string") {
        return res.status(400).json({ message: "Text and request are required" });
      }

      const result = await processCustomRequest(text, request);
      res.json(result);
    } catch (error: any) {
      console.error("Custom request error:", error);
      res.status(500).json({ message: error.message || "Failed to process custom request" });
    }
  });

  app.post("/api/ai/grade-quiz", async (req, res) => {
    try {
      const { questions, answers, topic } = req.body;
      
      if (!questions || !Array.isArray(questions) || !answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: "Questions and answers are required" });
      }

      const result = await gradeQuizAttempt(questions, answers, topic);
      res.json(result);
    } catch (error: any) {
      console.error("Quiz grading error:", error);
      res.status(500).json({ message: error.message || "Failed to grade quiz" });
    }
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "Message is required" });
      }

      const result = await chat(message);
      res.json(result);
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ message: error.message || "Failed to process chat message" });
    }
  });

  app.post("/api/ai/homework-help", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "Message is required" });
      }

      const result = await homeworkHelp(message);
      res.json(result);
    } catch (error: any) {
      console.error("Homework help error:", error);
      res.status(500).json({ message: error.message || "Failed to process homework help request" });
    }
  });

  app.post("/api/ai/tutor-help", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "Message is required" });
      }

      const result = await tutorHelp(message);
      res.json(result);
    } catch (error: any) {
      console.error("Tutor help error:", error);
      res.status(500).json({ message: error.message || "Failed to process tutor help request" });
    }
  });

  app.post("/api/ai/essay-help", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "Message is required" });
      }

      const result = await essayHelp(message);
      res.json(result);
    } catch (error: any) {
      console.error("Essay help error:", error);
      res.status(500).json({ message: error.message || "Failed to process essay help request" });
    }
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
