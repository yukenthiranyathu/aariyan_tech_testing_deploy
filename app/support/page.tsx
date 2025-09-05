import { Metadata } from 'next';
import { Phone, Mail, MessageCircle, Clock, MapPin, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Customer Support - Aariyan Tech | Get Help & Technical Support',
  description: 'Get expert technical support and customer service. Contact our support team for product help, warranty claims, and technical assistance.',
  keywords: 'customer support, technical support, help center, warranty support, contact support Sri Lanka',
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 font-heading">Customer Support</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our expert support team is here to help you with any questions or technical issues. 
            Get the assistance you need, when you need it.
          </p>
        </div>

        {/* Contact Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="glossy-card rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-heading">Phone Support</h3>
            <p className="text-gray-600 mb-4">Speak directly with our technical experts</p>
            <p className="text-2xl font-bold text-blue-600 mb-4">+94 11 234 5678</p>
            <p className="text-sm text-gray-500">Mon-Sat: 9:00 AM - 8:00 PM</p>
          </div>

          <div className="glossy-card rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-heading">Live Chat</h3>
            <p className="text-gray-600 mb-4">Get instant help through live chat</p>
            <Button className="glossy-button mb-4">Start Chat</Button>
            <p className="text-sm text-gray-500">Available 24/7</p>
          </div>

          <div className="glossy-card rounded-lg p-6 text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-heading">Email Support</h3>
            <p className="text-gray-600 mb-4">Send us your questions via email</p>
            <p className="text-lg font-semibold text-purple-600 mb-4">support@aariyantech.lk</p>
            <p className="text-sm text-gray-500">Response within 2 hours</p>
          </div>
        </div>

        {/* Support Categories */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center font-heading">How Can We Help?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Headphones className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Technical Support</h3>
              <p className="text-gray-600 text-sm">
                Get help with product setup, troubleshooting, and technical issues.
              </p>
            </div>

            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Phone className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Warranty Claims</h3>
              <p className="text-gray-600 text-sm">
                Process warranty claims and get support for defective products.
              </p>
            </div>

            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Order & Delivery</h3>
              <p className="text-gray-600 text-sm">
                Track orders, delivery updates, and shipping information.
              </p>
            </div>

            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Product Information</h3>
              <p className="text-gray-600 text-sm">
                Get detailed product specifications and compatibility information.
              </p>
            </div>

            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Returns & Refunds</h3>
              <p className="text-gray-600 text-sm">
                Process returns, exchanges, and refund requests.
              </p>
            </div>

            <div className="glossy-card rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                <Mail className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 font-heading">Account Support</h3>
              <p className="text-gray-600 text-sm">
                Help with account issues, password resets, and profile updates.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto">
          <div className="glossy-card rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center font-heading">Send Us a Message</h2>
            
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="Enter your first name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="Enter your last name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Enter your email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                  <option>Select a topic</option>
                  <option>Technical Support</option>
                  <option>Warranty Claim</option>
                  <option>Order & Delivery</option>
                  <option>Product Information</option>
                  <option>Returns & Refunds</option>
                  <option>Account Support</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Describe your issue or question in detail..."
                ></textarea>
              </div>

              <Button size="lg" className="w-full glossy-button">
                Send Message
              </Button>
            </form>
          </div>
        </div>

        {/* Visit Store */}
        <div className="mt-12 text-center">
          <div className="glossy-card rounded-lg p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 font-heading">Visit Our Store</h2>
            <p className="text-gray-600 mb-6">
              Prefer face-to-face support? Visit our flagship store in Colombo for personalized assistance.
            </p>
            <div className="flex items-center justify-center space-x-2 text-gray-700 mb-4">
              <MapPin className="w-5 h-5" />
              <span>123 Galle Road, Colombo 03, Sri Lanka</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-gray-700">
              <Clock className="w-5 h-5" />
              <span>Mon-Sat: 9:00 AM - 8:00 PM | Sun: 10:00 AM - 6:00 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}