import React from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/Button';
import { Train, MapPin, Clock, Users, CreditCard } from 'lucide-react';

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <Layout>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Complete Your Booking</h1>
            <p className="text-muted-foreground">Review your journey details and complete the booking</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Journey Details */}
            <div className="lg:col-span-2">
              <div className="card mb-6">
                <div className="card-header">
                  <h2 className="card-title">Journey Details</h2>
                </div>
                <div className="card-content">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center">
                        <Train className="w-5 h-5 text-primary mr-3" />
                        <div>
                          <h3 className="font-medium">Express Train 123</h3>
                          <p className="text-sm text-muted-foreground">High Speed • AC</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">$89.50</p>
                        <p className="text-sm text-muted-foreground">per passenger</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center p-3 border rounded-lg">
                        <MapPin className="w-5 h-5 text-primary mr-3" />
                        <div>
                          <p className="text-sm text-muted-foreground">From</p>
                          <p className="font-medium">New York Central</p>
                        </div>
                      </div>
                      <div className="flex items-center p-3 border rounded-lg">
                        <MapPin className="w-5 h-5 text-primary mr-3" />
                        <div>
                          <p className="text-sm text-muted-foreground">To</p>
                          <p className="font-medium">Boston South</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center p-3 border rounded-lg">
                        <Clock className="w-5 h-5 text-primary mr-3" />
                        <div>
                          <p className="text-sm text-muted-foreground">Departure</p>
                          <p className="font-medium">Dec 15, 2024 • 9:00 AM</p>
                        </div>
                      </div>
                      <div className="flex items-center p-3 border rounded-lg">
                        <Clock className="w-5 h-5 text-primary mr-3" />
                        <div>
                          <p className="text-sm text-muted-foreground">Arrival</p>
                          <p className="font-medium">Dec 15, 2024 • 1:30 PM</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center p-3 border rounded-lg">
                      <Users className="w-5 h-5 text-primary mr-3" />
                      <div>
                        <p className="text-sm text-muted-foreground">Passengers</p>
                        <p className="font-medium">2 Adults</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Passenger Details */}
              <div className="card mb-6">
                <div className="card-header">
                  <h2 className="card-title">Passenger Details</h2>
                  <p className="card-description">Enter information for all passengers</p>
                </div>
                <div className="card-content">
                  <div className="space-y-4">
                    {[1, 2].map((passenger) => (
                      <div key={passenger} className="p-4 border rounded-lg">
                        <h3 className="font-medium mb-3">Passenger {passenger}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">First Name</label>
                            <input
                              type="text"
                              placeholder="First name"
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Last Name</label>
                            <input
                              type="text"
                              placeholder="Last name"
                              className="input-field"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Date of Birth</label>
                            <input
                              type="date"
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Gender</label>
                            <select className="input-field">
                              <option value="">Select gender</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div>
              <div className="card sticky top-8">
                <div className="card-header">
                  <h2 className="card-title">Booking Summary</h2>
                </div>
                <div className="card-content">
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Base Fare (2 passengers)</span>
                      <span>$179.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Service Fee</span>
                      <span>$5.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes</span>
                      <span>$12.53</span>
                    </div>
                    <hr />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>$196.53</span>
                    </div>
                  </div>
                </div>
                <div className="card-footer">
                  <Button className="w-full mb-3">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Proceed to Payment
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    By proceeding, you agree to our terms and conditions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
