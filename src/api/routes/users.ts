import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db } from '../../lib/supabase';
import { verifyIdToken } from '../../middleware/auth';

const users = new Hono();

// Validation schemas
const updateUserSchema = z.object({
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
});

// Get user profile (protected route)
users.get('/profile', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: userData,
      message: 'Profile retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve profile',
      message: error.message 
    }, 500);
  }
});

// Update user profile (protected route)
users.put('/profile', verifyIdToken, zValidator('json', updateUserSchema), async (c) => {
  try {
    const user = c.get('user');
    const updates = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Update user
    const updatedUser = await db.users.update(userData.id, updates);

    return c.json({ 
      success: true, 
      data: updatedUser,
      message: 'Profile updated successfully' 
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to update profile',
      message: error.message 
    }, 500);
  }
});

// Get user statistics (protected route)
users.get('/stats', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Get user's bookings
    const bookings = await db.bookings.getByUserId(userData.id);
    
    // Calculate statistics
    const stats = {
      total_bookings: bookings.length,
      confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
      pending_bookings: bookings.filter(b => b.status === 'pending').length,
      cancelled_bookings: bookings.filter(b => b.status === 'cancelled').length,
      completed_bookings: bookings.filter(b => b.status === 'completed').length,
      total_spent: bookings
        .filter(b => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + b.total_amount, 0),
      member_since: userData.created_at,
    };

    return c.json({ 
      success: true, 
      data: stats,
      message: 'User statistics retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get user stats error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve user statistics',
      message: error.message 
    }, 500);
  }
});

// Get user preferences (placeholder for future features)
users.get('/preferences', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // For now, return default preferences
    // In the future, this would come from a user_preferences table
    const preferences = {
      notifications: {
        email: true,
        push: true,
        sms: false,
      },
      language: 'en',
      timezone: 'UTC',
      currency: 'USD',
      accessibility: {
        high_contrast: false,
        large_text: false,
        screen_reader: false,
      },
    };

    return c.json({ 
      success: true, 
      data: preferences,
      message: 'User preferences retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get preferences error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve user preferences',
      message: error.message 
    }, 500);
  }
});

// Update user preferences (placeholder for future features)
users.put('/preferences', verifyIdToken, zValidator('json', z.any()), async (c) => {
  try {
    const user = c.get('user');
    const preferences = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // For now, just return success
    // In the future, this would save to a user_preferences table
    return c.json({ 
      success: true, 
      data: preferences,
      message: 'User preferences updated successfully' 
    });
  } catch (error: any) {
    console.error('Update preferences error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to update user preferences',
      message: error.message 
    }, 500);
  }
});

export { users };
