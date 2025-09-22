import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db, searchTrains } from '../../lib/supabase';
import type { TrainSearchParams } from '../../types';

const trains = new Hono();

// Validation schemas
const searchSchema = z.object({
  origin_station_id: z.string().uuid(),
  destination_station_id: z.string().uuid(),
  departure_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  passenger_count: z.number().min(1).max(10).optional(),
  seat_class_id: z.string().uuid().optional(),
  max_price: z.number().min(0).optional(),
  departure_time_from: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  departure_time_to: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

// Search for available trains
trains.post('/search', zValidator('json', searchSchema), async (c) => {
  try {
    const searchParams: TrainSearchParams = c.req.valid('json');
    
    // Validate that origin and destination are different
    if (searchParams.origin_station_id === searchParams.destination_station_id) {
      return c.json({ 
        success: false, 
        error: 'Origin and destination stations must be different' 
      }, 400);
    }

    // Validate departure date is not in the past
    const departureDate = new Date(searchParams.departure_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      return c.json({ 
        success: false, 
        error: 'Departure date cannot be in the past' 
      }, 400);
    }

    // Search for trains
    const results = await searchTrains(searchParams);
    
    return c.json({ 
      success: true, 
      data: results,
      message: `Found ${results.length} available trains`,
      search_params: searchParams
    });
  } catch (error: any) {
    console.error('Train search error:', error);
    return c.json({ 
      success: false, 
      error: 'Search failed',
      message: error.message 
    }, 500);
  }
});

// Get all trains
trains.get('/', async (c) => {
  try {
    const trains = await db.trains.getAll();
    
    return c.json({ 
      success: true, 
      data: trains,
      message: `Retrieved ${trains.length} trains` 
    });
  } catch (error: any) {
    console.error('Get trains error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve trains',
      message: error.message 
    }, 500);
  }
});

// Get train by ID
trains.get('/:id', async (c) => {
  try {
    const trainId = c.req.param('id');
    
    if (!trainId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trainId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid train ID format' 
      }, 400);
    }

    const train = await db.trains.getById(trainId);
    
    if (!train) {
      return c.json({ 
        success: false, 
        error: 'Train not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: train,
      message: 'Train retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get train error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve train',
      message: error.message 
    }, 500);
  }
});

// Get train schedule
trains.get('/:id/schedule', async (c) => {
  try {
    const trainId = c.req.param('id');
    
    if (!trainId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trainId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid train ID format' 
      }, 400);
    }

    // Get all schedules for this train
    const schedules = await db.schedules.getAll();
    const trainSchedules = schedules.filter(schedule => schedule.train_id === trainId);
    
    if (trainSchedules.length === 0) {
      return c.json({ 
        success: false, 
        error: 'No schedules found for this train' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: trainSchedules,
      message: `Found ${trainSchedules.length} schedules for this train` 
    });
  } catch (error: any) {
    console.error('Get train schedule error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve train schedule',
      message: error.message 
    }, 500);
  }
});

// Get all routes
trains.get('/routes', async (c) => {
  try {
    const routes = await db.routes.getAll();
    
    return c.json({ 
      success: true, 
      data: routes,
      message: `Retrieved ${routes.length} routes` 
    });
  } catch (error: any) {
    console.error('Get routes error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve routes',
      message: error.message 
    }, 500);
  }
});

// Get route by ID
trains.get('/routes/:id', async (c) => {
  try {
    const routeId = c.req.param('id');
    
    if (!routeId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(routeId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid route ID format' 
      }, 400);
    }

    const route = await db.routes.getById(routeId);
    
    if (!route) {
      return c.json({ 
        success: false, 
        error: 'Route not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: route,
      message: 'Route retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get route error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve route',
      message: error.message 
    }, 500);
  }
});

// Get all schedules
trains.get('/schedules', async (c) => {
  try {
    const schedules = await db.schedules.getAll();
    
    return c.json({ 
      success: true, 
      data: schedules,
      message: `Retrieved ${schedules.length} schedules` 
    });
  } catch (error: any) {
    console.error('Get schedules error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve schedules',
      message: error.message 
    }, 500);
  }
});

// Get schedule by ID
trains.get('/schedules/:id', async (c) => {
  try {
    const scheduleId = c.req.param('id');
    
    if (!scheduleId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scheduleId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid schedule ID format' 
      }, 400);
    }

    const schedule = await db.schedules.getById(scheduleId);
    
    if (!schedule) {
      return c.json({ 
        success: false, 
        error: 'Schedule not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: schedule,
      message: 'Schedule retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get schedule error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve schedule',
      message: error.message 
    }, 500);
  }
});

export { trains };
