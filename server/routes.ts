import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserAnswerSchema, insertNoteSchema } from "@shared/schema";
import { gateOverflowScraper } from "./gateoverflow-scraper";

export async function registerRoutes(app: Express): Promise<Server> {
  // Subjects
  app.get("/api/subjects", async (req, res) => {
    try {
      const subjects = await storage.getSubjects();
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.get("/api/subjects/:id", async (req, res) => {
    try {
      const subject = await storage.getSubject(req.params.id);
      if (!subject) {
        return res.status(404).json({ message: "Subject not found" });
      }
      res.json(subject);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subject" });
    }
  });

  // Questions
  app.get("/api/subjects/:subjectId/questions", async (req, res) => {
    try {
      const questions = await storage.getQuestionsBySubject(req.params.subjectId);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get("/api/questions/:id", async (req, res) => {
    try {
      const question = await storage.getQuestion(req.params.id);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      res.json(question);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });

  // User Answers
  app.get("/api/answers", async (req, res) => {
    try {
      const answers = await storage.getUserAnswers();
      res.json(answers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch answers" });
    }
  });

  app.get("/api/questions/:questionId/answer", async (req, res) => {
    try {
      const answer = await storage.getUserAnswerByQuestion(req.params.questionId);
      res.json(answer || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch answer" });
    }
  });

  app.post("/api/answers", async (req, res) => {
    try {
      const validatedData = insertUserAnswerSchema.parse(req.body);
      const question = await storage.getQuestion(validatedData.questionId);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      
      const isCorrect = validatedData.selectedAnswer === question.correctAnswer;
      const answer = await storage.updateUserAnswer(
        validatedData.questionId,
        validatedData.selectedAnswer,
        isCorrect
      );
      res.json(answer);
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Notes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getAllNotes();
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.get("/api/subjects/:subjectId/notes", async (req, res) => {
    try {
      const notes = await storage.getNotesBySubject(req.params.subjectId);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subject notes" });
    }
  });

  app.get("/api/questions/:questionId/notes", async (req, res) => {
    try {
      const notes = await storage.getNotesByQuestion(req.params.questionId);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch question notes" });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const validatedData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedData);
      res.json(note);
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.put("/api/notes/:id", async (req, res) => {
    try {
      const { content } = req.body;
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ message: "Content is required" });
      }
      const note = await storage.updateNote(req.params.id, content);
      res.json(note);
    } catch (error) {
      res.status(404).json({ message: "Note not found" });
    }
  });

  app.delete("/api/notes/:id", async (req, res) => {
    try {
      await storage.deleteNote(req.params.id);
      res.json({ message: "Note deleted successfully" });
    } catch (error) {
      res.status(404).json({ message: "Note not found" });
    }
  });

  // Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const answers = await storage.getUserAnswers();
      const correct = answers.filter(a => a.isCorrect).length;
      const total = answers.length;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

      res.json({
        correct,
        total,
        accuracy
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Data Import Routes
  app.post("/api/import/gateoverflow/:subjectSlug", async (req, res) => {
    try {
      const { subjectSlug } = req.params;
      const { limit = 1000 } = req.body; // Default to 1000 questions for testing
      
      const questions = await gateOverflowScraper.scrapeQuestions(subjectSlug, limit);
      await gateOverflowScraper.importQuestionsToDatabase(subjectSlug, questions);
      
      res.json({
        message: `Successfully imported ${questions.length} questions for ${subjectSlug}`,
        imported: questions.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to import questions", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/import/all-subjects", async (req, res) => {
    try {
      const { questionsPerSubject = 1000 } = req.body; // Default to 1000 for testing
      
      // Run import in background to avoid timeout
      gateOverflowScraper.populateAllSubjects(questionsPerSubject).catch(console.error);
      
      res.json({
        message: `Started importing ${questionsPerSubject} questions per subject in background`,
        totalQuestions: questionsPerSubject * 7
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to start import", error: error instanceof Error ? error.message : String(error) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
