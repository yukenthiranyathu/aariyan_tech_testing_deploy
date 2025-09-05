'use client';

import { useState } from 'react';
import { Mail, CheckCircle, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center text-white">
          {!subscribed ? (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                  <Mail className="w-12 h-12" />
                </div>
              </div>
              
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 font-heading">
                Stay Updated with Latest Tech Deals
              </h2>
              
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Subscribe to our newsletter and be the first to know about new arrivals, 
                exclusive deals, and special promotions. Plus, get 5% off your first order!
              </p>

              <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 px-6 py-4 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-white/25"
                    required
                  />
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-4 rounded-lg transition-all duration-300 hover:shadow-lg"
                  >
                    Subscribe
                  </Button>
                </div>
              </form>

              <div className="flex items-center justify-center space-x-6 mt-8 text-blue-100">
                <div className="flex items-center space-x-2">
                  <Gift className="w-5 h-5" />
                  <span>5% Welcome Discount</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5" />
                  <span>Weekly Tech Updates</span>
                </div>
              </div>

              <p className="text-sm text-blue-200 mt-6">
                No spam, unsubscribe at any time. Read our{' '}
                <a href="/privacy-policy" className="underline hover:text-white">
                  Privacy Policy
                </a>
              </p>
            </>
          ) : (
            <div className="py-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-green-500 rounded-full p-4">
                  <CheckCircle className="w-12 h-12" />
                </div>
              </div>
              
              <h2 className="text-3xl font-bold mb-4 font-heading">
                Welcome to Aariyan Tech!
              </h2>
              
              <p className="text-xl text-blue-100">
                Thank you for subscribing! Check your email for a 5% discount code 
                and the latest tech updates.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}