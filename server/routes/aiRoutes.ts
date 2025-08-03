// server/routes/aiRoutes.ts
import { Router, Request, Response } from "express";
import {
  generateHabitRecommendations,
  generatePersonalizedInsight,
  generateAIRecommendations
} from "../openai";
import { questionnaireSchema } from "../../shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import { requireAuth } from "./middlewareRoutes";
import { storage } from "../storage";
// import type { AuthenticatedUser } from '../types/user'; // ← Import centralized type
import {env} from "../env";

export function aiRoutes() {
  const router = Router();

  const getUserId = (req: Request) => req.user?.id;

  // Public questionnaire endpoint
  router.post('/questionnaire', async (req: Request, res: Response) => {
    try {
      const questionnaire = questionnaireSchema.parse(req.body);
      const recommendations = await generateHabitRecommendations(questionnaire);
      res.json({ recommendations });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      console.error("Error processing questionnaire:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Get AI insights (authenticated)
  router.get('/insights', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) throw new Error('User ID not found');

      const insights = await storage.getAIInsights(userId);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  // Generate AI insights (authenticated)
  router.post('/insights/generate', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) throw new Error('User ID not found');

      const habits = await storage.getUserHabits(userId);
      const completions = await storage.getHabitCompletions(userId);
      const insight = await generatePersonalizedInsight(habits, completions);

      const createdInsight = await storage.createAIInsight(
        userId,
        insight.type,
        insight.title,
        insight.content
      );

      res.json(createdInsight);
    } catch (error) {
      console.error("Error generating insight:", error);
      res.status(500).json({ message: "Failed to generate insight" });
    }
  });

  // Mark insight as read (authenticated)
  router.put('/insights/:id/read', requireAuth, async (req: Request, res: Response) => {
    try {
      const insightId = parseInt(req.params.id);
      await storage.markInsightAsRead(insightId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking insight as read:", error);
      res.status(500).json({ message: "Failed to mark insight as read" });
    }
  });

  // Get AI recommendations (authenticated)
  router.get('/recommendations', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) throw new Error('User ID not found');

      const { recommendationEngine } = await import('../recommendationEngine');
      const recommendations = await recommendationEngine.generatePersonalizedRecommendations(userId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating AI recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Post AI recommendations (authenticated with guest support)
  router.post('/recommendations', requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = questionnaireSchema.parse(req.body);
      const userId = getUserId(req);

      // Handle guest users - now properly typed with centralized interface
      if (req.user?.isGuest) {
        return res.json({
          recommendations: getGuestRecommendations()
        });
      }

      if (!userId) throw new Error('User ID not found');

      if (!env.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }

      const recommendations = await generateAIRecommendations(validatedData);
      res.json({ recommendations });

    } catch (error: unknown) {
      console.error("Recommendation error details:", {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        requestBody: req.body
      });

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: 'Invalid questionnaire data',
          details: fromZodError(error).toString()
        });
      }

      res.status(500).json({
        message: "Failed to generate recommendations",
        error: env.nodeEnv === 'development'
          ? error instanceof Error ? error.message : 'Unknown error'
          : undefined
      });
    }
  });

  // Helper function for guest recommendations
  function getGuestRecommendations() {
    return {
      habits: [
        "Start with 5 minute meditation daily",
        "Drink water first thing in morning"
      ],
      insights: "As a guest, try these starter habits. Sign up to get personalized AI recommendations."
    };
  }

  return router;
}
