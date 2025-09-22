import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db } from '../../lib/supabase';
import { auth as firebaseAuth } from '../../lib/firebase';
import { verifyIdToken } from '../../middleware/auth';

const auth = new Hono();

// Validation schemas
const registerSchema = z.object({
  firebase_uid: z.string(),
  email: z.string().email(),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
});

const loginSchema = z.object({
  idToken: z.string(),
});

// Register new user
auth.post('/register', zValidator('json', registerSchema), async (c) => {
  try {
    const body = c.req.valid('json');
    
    // Check if user already exists
    const existingUser = await db.users.getByFirebaseUid(body.firebase_uid);
    if (existingUser) {
      return c.json({ 
        success: false, 
        error: 'User already exists' 
      }, 400);
    }

    // Create user in database
    const user = await db.users.create({
      firebase_uid: body.firebase_uid,
      email: body.email,
      first_name: body.first_name,
      last_name: body.last_name,
      phone: body.phone,
      date_of_birth: body.date_of_birth,
    });

    return c.json({ 
      success: true, 
      data: user,
      message: 'User registered successfully' 
    }, 201);
  } catch (error: any) {
    console.error('Registration error:', error);
    return c.json({ 
      success: false, 
      error: 'Registration failed',
      message: error.message 
    }, 500);
  }
});

// Login user (verify Firebase token and get user data)
auth.post('/login', zValidator('json', loginSchema), async (c) => {
  try {
    const { idToken } = c.req.valid('json');
    
    // Verify Firebase token
    const decodedToken = await firebaseAuth.verifyIdToken(idToken);
    
    // Get user from database
    const user = await db.users.getByFirebaseUid(decodedToken.uid);
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: user,
      message: 'Login successful' 
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return c.json({ 
      success: false, 
      error: 'Login failed',
      message: error.message 
    }, 500);
  }
});

// Get current user profile (protected route)
auth.get('/profile', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // Get fresh user data from database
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
    console.error('Profile retrieval error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve profile',
      message: error.message 
    }, 500);
  }
});

// Update user profile (protected route)
auth.put('/profile', verifyIdToken, zValidator('json', registerSchema.partial()), async (c) => {
  try {
    const user = c.get('user');
    const body = c.req.valid('json');
    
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
    const updatedUser = await db.users.update(userData.id, body);

    return c.json({ 
      success: true, 
      data: updatedUser,
      message: 'Profile updated successfully' 
    });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to update profile',
      message: error.message 
    }, 500);
  }
});

export { auth };
