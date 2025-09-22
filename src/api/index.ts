import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { auth } from './routes/auth';
import { trains } from './routes/trains';
import { bookings } from './routes/bookings';
import { users } from './routes/users';
import { stations } from './routes/stations';
import { realtime } from './routes/realtime';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));
app.use('*', secureHeaders());

// Health check
app.get('/', (c) => c.json({ 
  status: 'ok', 
  message: 'Train Booking API', 
  version: '1.0.0',
  timestamp: new Date().toISOString()
}));

// Routes
app.route('/auth', auth);
app.route('/trains', trains);
app.route('/bookings', bookings);
app.route('/users', users);
app.route('/stations', stations);
app.route('/realtime', realtime);

// Error handling
app.onError((err, c) => {
  console.error('API Error:', err);
  return c.json({ 
    success: false, 
    error: 'Internal server error',
    message: err.message 
  }, 500);
});

// 404 handler
app.notFound((c) => {
  return c.json({ 
    success: false, 
    error: 'Not found',
    message: 'The requested endpoint does not exist' 
  }, 404);
});

export default app;
