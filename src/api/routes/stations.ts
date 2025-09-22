import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db } from '../../lib/supabase';

const stations = new Hono();

// Validation schemas
const searchSchema = z.object({
  query: z.string().min(1).max(100),
});

// Get all stations
stations.get('/', async (c) => {
  try {
    const stations = await db.stations.getAll();
    
    return c.json({ 
      success: true, 
      data: stations,
      message: `Retrieved ${stations.length} stations` 
    });
  } catch (error: any) {
    console.error('Get stations error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve stations',
      message: error.message 
    }, 500);
  }
});

// Get station by ID
stations.get('/:id', async (c) => {
  try {
    const stationId = c.req.param('id');
    
    if (!stationId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(stationId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid station ID format' 
      }, 400);
    }

    const station = await db.stations.getById(stationId);
    
    if (!station) {
      return c.json({ 
        success: false, 
        error: 'Station not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: station,
      message: 'Station retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get station error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve station',
      message: error.message 
    }, 500);
  }
});

// Search stations
stations.post('/search', zValidator('json', searchSchema), async (c) => {
  try {
    const { query } = c.req.valid('json');
    
    if (query.length < 2) {
      return c.json({ 
        success: false, 
        error: 'Search query must be at least 2 characters long' 
      }, 400);
    }

    const results = await db.stations.search(query);
    
    return c.json({ 
      success: true, 
      data: results,
      message: `Found ${results.length} stations matching "${query}"`,
      query 
    });
  } catch (error: any) {
    console.error('Station search error:', error);
    return c.json({ 
      success: false, 
      error: 'Search failed',
      message: error.message 
    }, 500);
  }
});

// Get stations by city
stations.get('/city/:city', async (c) => {
  try {
    const city = c.req.param('city');
    
    if (!city || city.length < 2) {
      return c.json({ 
        success: false, 
        error: 'City name must be at least 2 characters long' 
      }, 400);
    }

    const allStations = await db.stations.getAll();
    const cityStations = allStations.filter(station => 
      station.city.toLowerCase().includes(city.toLowerCase())
    );
    
    return c.json({ 
      success: true, 
      data: cityStations,
      message: `Found ${cityStations.length} stations in ${city}`,
      city 
    });
  } catch (error: any) {
    console.error('Get stations by city error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve stations by city',
      message: error.message 
    }, 500);
  }
});

// Get stations by state
stations.get('/state/:state', async (c) => {
  try {
    const state = c.req.param('state');
    
    if (!state || state.length < 2) {
      return c.json({ 
        success: false, 
        error: 'State name must be at least 2 characters long' 
      }, 400);
    }

    const allStations = await db.stations.getAll();
    const stateStations = allStations.filter(station => 
      station.state.toLowerCase().includes(state.toLowerCase())
    );
    
    return c.json({ 
      success: true, 
      data: stateStations,
      message: `Found ${stateStations.length} stations in ${state}`,
      state 
    });
  } catch (error: any) {
    console.error('Get stations by state error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve stations by state',
      message: error.message 
    }, 500);
  }
});

export { stations };
