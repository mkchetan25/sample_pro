import React from 'react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/Button';
import { Search, MapPin, Calendar, Users } from 'lucide-react';

export const SearchPage: React.FC = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Search for Trains
            </h1>
            <p className="text-lg text-muted-foreground">
              Find the perfect train for your journey with our comprehensive search
            </p>
          </div>

          {/* Search Form */}
          <div className="card p-6 mb-8">
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="from" className="block text-sm font-medium mb-2">
                    From Station
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                      type="text"
                      id="from"
                      placeholder="Enter departure station"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="to" className="block text-sm font-medium mb-2">
                    To Station
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                      type="text"
                      id="to"
                      placeholder="Enter destination station"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium mb-2">
                    Date of Journey
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                      type="date"
                      id="date"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="passengers" className="block text-sm font-medium mb-2">
                    Passengers
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <select id="passengers" className="input-field pl-10">
                      <option value="1">1 Passenger</option>
                      <option value="2">2 Passengers</option>
                      <option value="3">3 Passengers</option>
                      <option value="4">4 Passengers</option>
                      <option value="5">5 Passengers</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="class" className="block text-sm font-medium mb-2">
                    Class
                  </label>
                  <select id="class" className="input-field">
                    <option value="">All Classes</option>
                    <option value="economy">Economy</option>
                    <option value="business">Business</option>
                    <option value="first">First Class</option>
                  </select>
                </div>
              </div>

              <div className="text-center">
                <Button type="submit" size="lg" className="px-8">
                  <Search className="w-5 h-5 mr-2" />
                  Search Trains
                </Button>
              </div>
            </form>
          </div>

          {/* Search Results Placeholder */}
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Ready to Search
            </h3>
            <p className="text-muted-foreground">
              Enter your journey details above to find available trains
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};
