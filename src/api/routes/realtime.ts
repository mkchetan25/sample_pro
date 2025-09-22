import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db } from '../../lib/supabase';
import { optionalAuth } from '../../middleware/auth';

const realtime = new Hono();

// Validation schemas
const trainUpdateSchema = z.object({
  schedule_id: z.string().uuid(),
  update_type: z.enum(['delay', 'cancellation', 'platform_change', 'status_update']),
  message: z.string().min(1).max(500),
  delay_minutes: z.number().min(0).optional(),
  new_departure_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  new_arrival_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  new_platform: z.string().optional(),
});

// Get current train status
realtime.get('/status', async (c) => {
  try {
    const scheduleId = c.req.query('schedule_id');
    
    if (!scheduleId) {
      return c.json({ 
        success: false, 
        error: 'Schedule ID is required' 
      }, 400);
    }

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scheduleId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid schedule ID format' 
      }, 400);
    }

    // Get train updates for this schedule
    const updates = await db.trainUpdates.getByScheduleId(scheduleId);
    
    // Get the schedule details
    const schedule = await db.schedules.getById(scheduleId);
    if (!schedule) {
      return c.json({ 
        success: false, 
        error: 'Schedule not found' 
      }, 404);
    }

    // Determine current status
    let currentStatus = 'on_time';
    let statusMessage = 'Train is running on schedule';
    let delay = 0;
    let platform = null;

    if (updates.length > 0) {
      const latestUpdate = updates[0];
      
      switch (latestUpdate.update_type) {
        case 'delay':
          currentStatus = 'delayed';
          statusMessage = latestUpdate.message;
          delay = latestUpdate.delay_minutes || 0;
          break;
        case 'cancellation':
          currentStatus = 'cancelled';
          statusMessage = latestUpdate.message;
          break;
        case 'platform_change':
          currentStatus = 'platform_changed';
          statusMessage = latestUpdate.message;
          platform = latestUpdate.new_platform;
          break;
        case 'status_update':
          currentStatus = 'status_updated';
          statusMessage = latestUpdate.message;
          break;
      }
    }

    const status = {
      schedule_id: scheduleId,
      current_status: currentStatus,
      message: statusMessage,
      delay_minutes: delay,
      platform: platform,
      last_updated: updates.length > 0 ? updates[0].created_at : schedule.updated_at,
      updates: updates.slice(0, 5), // Return last 5 updates
    };

    return c.json({ 
      success: true, 
      data: status,
      message: 'Train status retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get train status error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve train status',
      message: error.message 
    }, 500);
  }
});

// Get train updates for a specific schedule
realtime.get('/updates/:scheduleId', async (c) => {
  try {
    const scheduleId = c.req.param('scheduleId');
    
    if (!scheduleId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scheduleId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid schedule ID format' 
      }, 400);
    }

    // Verify schedule exists
    const schedule = await db.schedules.getById(scheduleId);
    if (!schedule) {
      return c.json({ 
        success: false, 
        error: 'Schedule not found' 
      }, 404);
    }

    // Get train updates
    const updates = await db.trainUpdates.getByScheduleId(scheduleId);
    
    return c.json({ 
      success: true, 
      data: updates,
      message: `Retrieved ${updates.length} updates for this schedule` 
    });
  } catch (error: any) {
    console.error('Get train updates error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve train updates',
      message: error.message 
    }, 500);
  }
});

// Get all active train updates (for dashboard)
realtime.get('/updates', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = parseInt(c.req.query('offset') || '0');
    
    if (limit > 100) {
      return c.json({ 
        success: false, 
        error: 'Limit cannot exceed 100' 
      }, 400);
    }

    // Get all active updates
    const allUpdates = await db.trainUpdates.getByScheduleId(''); // This will need to be modified in the database layer
    
    // Apply pagination
    const updates = allUpdates.slice(offset, offset + limit);
    
    return c.json({ 
      success: true, 
      data: updates,
      pagination: {
        limit,
        offset,
        total: allUpdates.length,
        has_more: offset + limit < allUpdates.length,
      },
      message: `Retrieved ${updates.length} updates` 
    });
  } catch (error: any) {
    console.error('Get all updates error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve updates',
      message: error.message 
    }, 500);
  }
});

// Subscribe to real-time updates (WebSocket endpoint placeholder)
realtime.get('/subscribe', optionalAuth, async (c) => {
  try {
    const user = c.get('user');
    const scheduleIds = c.req.query('schedule_ids')?.split(',') || [];
    
    // Validate schedule IDs
    for (const id of scheduleIds) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return c.json({ 
          success: false, 
          error: 'Invalid schedule ID format' 
        }, 400);
      }
    }

    // For now, return a subscription token
    // In production, this would establish a WebSocket connection
    const subscriptionToken = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const subscription = {
      token: subscriptionToken,
      schedule_ids: scheduleIds,
      user_id: user?.uid || null,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      websocket_url: `ws://localhost:8000/realtime/ws?token=${subscriptionToken}`,
    };

    return c.json({ 
      success: true, 
      data: subscription,
      message: 'Subscription created successfully',
      note: 'Connect to the WebSocket URL to receive real-time updates'
    });
  } catch (error: any) {
    console.error('Subscribe error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to create subscription',
      message: error.message 
    }, 500);
  }
});

// Get notification preferences for a user (protected route)
realtime.get('/notifications', optionalAuth, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Authentication required' 
      }, 401);
    }

    // For now, return default notification preferences
    // In the future, this would come from a user_notifications table
    const preferences = {
      email_notifications: true,
      push_notifications: true,
      sms_notifications: false,
      notification_types: {
        delays: true,
        cancellations: true,
        platform_changes: true,
        booking_confirmations: true,
        payment_updates: true,
      },
      quiet_hours: {
        enabled: false,
        start_time: '22:00',
        end_time: '08:00',
      },
    };

    return c.json({ 
      success: true, 
      data: preferences,
      message: 'Notification preferences retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get notification preferences error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve notification preferences',
      message: error.message 
    }, 500);
  }
});

// Update notification preferences (protected route)
realtime.put('/notifications', optionalAuth, zValidator('json', z.any()), async (c) => {
  try {
    const user = c.get('user');
    const preferences = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Authentication required' 
      }, 401);
    }

    // For now, just return success
    // In the future, this would save to a user_notifications table
    return c.json({ 
      success: true, 
      data: preferences,
      message: 'Notification preferences updated successfully' 
    });
  } catch (error: any) {
    console.error('Update notification preferences error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to update notification preferences',
      message: error.message 
    }, 500);
  }
});

export { realtime };
