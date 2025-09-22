import { Context, Next } from 'hono';
import { auth as firebaseAuth } from '../../lib/firebase';

// Extend Context type to include user
declare module 'hono' {
  interface ContextVariableMap {
    user: {
      uid: string;
      email: string;
      email_verified: boolean;
    };
  }
}

export const verifyIdToken = async (c: Context, next: Next) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ 
        success: false, 
        error: 'No token provided' 
      }, 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
      // Verify the Firebase ID token
      const decodedToken = await firebaseAuth.verifyIdToken(token);
      
      // Set user info in context
      c.set('user', {
        uid: decodedToken.uid,
        email: decodedToken.email || '',
        email_verified: decodedToken.email_verified || false,
      });
      
      await next();
    } catch (tokenError: any) {
      console.error('Token verification failed:', tokenError);
      return c.json({ 
        success: false, 
        error: 'Invalid token',
        message: 'The provided authentication token is invalid or expired' 
      }, 401);
    }
  } catch (error: any) {
    console.error('Auth middleware error:', error);
    return c.json({ 
      success: false, 
      error: 'Authentication failed',
      message: error.message 
    }, 500);
  }
};

// Optional authentication middleware
export const optionalAuth = async (c: Context, next: Next) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      try {
        const decodedToken = await firebaseAuth.verifyIdToken(token);
        c.set('user', {
          uid: decodedToken.uid,
          email: decodedToken.email || '',
          email_verified: decodedToken.email_verified || false,
        });
      } catch (tokenError) {
        // Token is invalid, but we continue without authentication
        console.warn('Invalid token in optional auth:', tokenError);
      }
    }
    
    await next();
  } catch (error: any) {
    console.error('Optional auth middleware error:', error);
    // Continue without authentication
    await next();
  }
};
