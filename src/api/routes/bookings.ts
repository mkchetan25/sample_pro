import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { db } from '../../lib/supabase';
import { verifyIdToken } from '../../middleware/auth';
import type { BookingForm } from '../../types';

const bookings = new Hono();

// Validation schemas
const createBookingSchema = z.object({
  schedule_id: z.string().uuid(),
  seat_class_id: z.string().uuid(),
  passenger_count: z.number().min(1).max(10),
  departure_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  passengers: z.array(z.object({
    first_name: z.string().min(1),
    last_name: z.string().min(1),
    date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    gender: z.enum(['male', 'female', 'other']).optional(),
  })).min(1),
});

const updateBookingSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  passenger_count: z.number().min(1).max(10).optional(),
  passengers: z.array(z.object({
    first_name: z.string().min(1),
    last_name: z.string().min(1),
    date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    gender: z.enum(['male', 'female', 'other']).optional(),
  })).optional(),
});

// Create new booking (protected route)
bookings.post('/', verifyIdToken, zValidator('json', createBookingSchema), async (c) => {
  try {
    const user = c.get('user');
    const bookingData: BookingForm = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    // Validate passenger count matches passengers array
    if (bookingData.passenger_count !== bookingData.passengers.length) {
      return c.json({ 
        success: false, 
        error: 'Passenger count must match the number of passengers' 
      }, 400);
    }

    // Validate departure date is not in the past
    const departureDate = new Date(bookingData.departure_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      return c.json({ 
        success: false, 
        error: 'Departure date cannot be in the past' 
      }, 400);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Generate booking reference
    const bookingReference = `BK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    // Calculate total amount (this should come from pricing rules)
    const totalAmount = 50.00 * bookingData.passenger_count; // Simplified pricing

    // Create booking
    const booking = await db.bookings.create({
      user_id: userData.id,
      schedule_id: bookingData.schedule_id,
      seat_class_id: bookingData.seat_class_id,
      passenger_count: bookingData.passenger_count,
      total_amount: totalAmount,
      status: 'pending',
      booking_reference: bookingReference,
      departure_date: bookingData.departure_date,
    });

    // Create passengers
    const passengers = await db.passengers.createMany(
      bookingData.passengers.map(passenger => ({
        booking_id: booking.id,
        ...passenger,
      }))
    );

    // Get complete booking with relations
    const completeBooking = await db.bookings.getByUserId(userData.id);
    const newBooking = completeBooking.find(b => b.id === booking.id);

    return c.json({ 
      success: true, 
      data: newBooking,
      message: 'Booking created successfully',
      booking_reference: bookingReference
    }, 201);
  } catch (error: any) {
    console.error('Create booking error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to create booking',
      message: error.message 
    }, 500);
  }
});

// Get user bookings (protected route)
bookings.get('/', verifyIdToken, async (c) => {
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
    
    return c.json({ 
      success: true, 
      data: bookings,
      message: `Retrieved ${bookings.length} bookings` 
    });
  } catch (error: any) {
    console.error('Get bookings error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve bookings',
      message: error.message 
    }, 500);
  }
});

// Get booking by ID (protected route)
bookings.get('/:id', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('id');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    if (!bookingId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid booking ID format' 
      }, 400);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Get user's bookings and find the specific one
    const userBookings = await db.bookings.getByUserId(userData.id);
    const booking = userBookings.find(b => b.id === bookingId);
    
    if (!booking) {
      return c.json({ 
        success: false, 
        error: 'Booking not found' 
      }, 404);
    }

    return c.json({ 
      success: true, 
      data: booking,
      message: 'Booking retrieved successfully' 
    });
  } catch (error: any) {
    console.error('Get booking error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to retrieve booking',
      message: error.message 
    }, 500);
  }
});

// Update booking (protected route)
bookings.put('/:id', verifyIdToken, zValidator('json', updateBookingSchema), async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('id');
    const updates = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    if (!bookingId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid booking ID format' 
      }, 400);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Get user's bookings and find the specific one
    const userBookings = await db.bookings.getByUserId(userData.id);
    const existingBooking = userBookings.find(b => b.id === bookingId);
    
    if (!existingBooking) {
      return c.json({ 
        success: false, 
        error: 'Booking not found' 
      }, 404);
    }

    // Update booking
    const updatedBooking = await db.bookings.update(bookingId, updates);

    // Update passengers if provided
    if (updates.passengers) {
      // Delete existing passengers and create new ones
      // This is a simplified approach - in production you'd want to handle updates more carefully
      await db.passengers.createMany(
        updates.passengers.map(passenger => ({
          booking_id: bookingId,
          ...passenger,
        }))
      );
    }

    return c.json({ 
      success: true, 
      data: updatedBooking,
      message: 'Booking updated successfully' 
    });
  } catch (error: any) {
    console.error('Update booking error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to update booking',
      message: error.message 
    }, 500);
  }
});

// Cancel booking (protected route)
bookings.delete('/:id', verifyIdToken, async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('id');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    if (!bookingId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid booking ID format' 
      }, 400);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Get user's bookings and find the specific one
    const userBookings = await db.bookings.getByUserId(userData.id);
    const existingBooking = userBookings.find(b => b.id === bookingId);
    
    if (!existingBooking) {
      return c.json({ 
        success: false, 
        error: 'Booking not found' 
      }, 404);
    }

    // Check if booking can be cancelled
    if (existingBooking.status === 'cancelled' || existingBooking.status === 'completed') {
      return c.json({ 
        success: false, 
        error: 'Booking cannot be cancelled' 
      }, 400);
    }

    // Cancel booking
    const cancelledBooking = await db.bookings.cancel(bookingId);

    return c.json({ 
      success: true, 
      data: cancelledBooking,
      message: 'Booking cancelled successfully' 
    });
  } catch (error: any) {
    console.error('Cancel booking error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to cancel booking',
      message: error.message 
    }, 500);
  }
});

// Process payment for booking (protected route)
bookings.post('/:id/pay', verifyIdToken, zValidator('json', z.object({
  payment_method: z.string().min(1),
  amount: z.number().min(0.01),
  currency: z.string().default('USD'),
})), async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('id');
    const paymentData = c.req.valid('json');
    
    if (!user) {
      return c.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, 401);
    }

    if (!bookingId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
      return c.json({ 
        success: false, 
        error: 'Invalid booking ID format' 
      }, 400);
    }

    // Get user from database
    const userData = await db.users.getByFirebaseUid(user.uid);
    if (!userData) {
      return c.json({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }

    // Get user's bookings and find the specific one
    const userBookings = await db.bookings.getByUserId(userData.id);
    const existingBooking = userBookings.find(b => b.id === bookingId);
    
    if (!existingBooking) {
      return c.json({ 
        success: false, 
        error: 'Booking not found' 
      }, 404);
    }

    // Check if booking is pending
    if (existingBooking.status !== 'pending') {
      return c.json({ 
        success: false, 
        error: 'Booking is not in pending status' 
      }, 400);
    }

    // Create payment record
    const payment = await db.payments.create({
      booking_id: bookingId,
      amount: paymentData.amount,
      currency: paymentData.currency,
      payment_method: paymentData.payment_method,
      status: 'completed', // Simplified - in production you'd verify payment first
      payment_date: new Date().toISOString(),
    });

    // Update booking status to confirmed
    const confirmedBooking = await db.bookings.update(bookingId, { status: 'confirmed' });

    return c.json({ 
      success: true, 
      data: {
        booking: confirmedBooking,
        payment,
      },
      message: 'Payment processed successfully' 
    });
  } catch (error: any) {
    console.error('Process payment error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to process payment',
      message: error.message 
    }, 500);
  }
});

export { bookings };
