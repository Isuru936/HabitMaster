// server/routes/habitRoutes.ts - Enhanced version
import { Router } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { insertHabitSchema } from "../../shared/schema";
import { fromZodError } from "zod-validation-error";
import { requireAuth, validateHabitInput } from "./middlewareRoutes";

export function habitRoutes() {
  const router = Router();
  const getUserId = (req: any) => req.user.id;

  // Get all habits for user
 // Get all habits for user
router.get('/', requireAuth, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { message: 'User ID not found' }
      });
    }

    const habits = await storage.getUserHabits(userId);
    
    res.json({
      success: true,
      habits,
      count: habits.length
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch habits';
    console.error("Error fetching habits:", errorMessage, {
      userId: getUserId(req),
      error: error
    });
    
    res.status(500).json({
      success: false,
      error: { 
        message: "Failed to fetch habits",
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      }
    });
  }
});

// Create new habit - SIMPLIFIED (no user creation needed)
router.post('/', requireAuth, validateHabitInput, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { message: 'User ID not found' }
      });
    }

    console.log('Creating habit for user:', userId, 'with data:', req.body);
    
    const habitData = insertHabitSchema.parse({ ...req.body, userId });
    const habit = await storage.createHabit(habitData);

    res.status(201).json({
      success: true,
      habit
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: { message: fromZodError(error).toString() }
      });
    }

    const errorMessage = error instanceof Error ? error.message : 'Failed to create habit';
    console.error("Error creating habit:", errorMessage, {
      userId: getUserId(req),
      requestBody: req.body,
      error: error
    });
    
    // ✅ ENHANCED: Better error message for foreign key violations
    if (errorMessage.includes('user_id_users_id_fk') || errorMessage.includes('violates foreign key constraint')) {
      return res.status(400).json({
        success: false,
        error: { message: "User authentication issue. Please sign out and sign back in." }
      });
    }
    
    res.status(500).json({
      success: false,
      error: { 
        message: "Failed to create habit",
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      }
    });
  }
});


  // Rest of your routes remain the same...
  router.put('/:id', requireAuth, async (req: any, res) => {
    try {
      const habitId = parseInt(req.params.id);
      const updates = insertHabitSchema.partial().parse(req.body);
      const habit = await storage.updateHabit(habitId, updates);

      res.json({
        success: true,
        habit
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: fromZodError(error).toString() }
        });
      }

      const errorMessage = error instanceof Error ? error.message : 'Failed to update habit';
      console.error("Error updating habit:", errorMessage);
      res.status(500).json({
        success: false,
        error: { message: "Failed to update habit" }
      });
    }
  });

  router.delete('/:id', requireAuth, async (req: any, res) => {
    try {
      const habitId = parseInt(req.params.id);
      await storage.deleteHabit(habitId);

      res.json({
        success: true
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete habit';
      console.error("Error deleting habit:", errorMessage);
      res.status(500).json({
        success: false,
        error: { message: "Failed to delete habit" }
      });
    }
  });

  router.post('/:id/complete', requireAuth, async (req: any, res) => {
    try {
      const habitId = parseInt(req.params.id);
      const { value = 1, date } = req.body;

      if (isNaN(habitId)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid habit ID' }
        });
      }

      const completion = await storage.createHabitCompletion({
        habitId,
        userId: getUserId(req),
        value,
        completedAt: date || new Date().toISOString().split('T')[0]
      });

      const currentStreak = await storage.getStreak(habitId, getUserId(req));
      await storage.updateStreak(
        habitId,
        getUserId(req),
        (currentStreak?.currentStreak || 0) + 1,
        Math.max((currentStreak?.longestStreak || 0), (currentStreak?.currentStreak || 0) + 1),
        date || new Date().toISOString().split('T')[0]
      );

      res.json({
        success: true,
        completion,
        streak: {
          current: (currentStreak?.currentStreak || 0) + 1,
          longest: Math.max((currentStreak?.longestStreak || 0), (currentStreak?.currentStreak || 0) + 1)
        }
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to complete habit';
      console.error("Error completing habit:", errorMessage);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to complete habit' }
      });
    }
  });

  return router;
}
