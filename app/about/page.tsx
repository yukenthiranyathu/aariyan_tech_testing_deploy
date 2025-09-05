import { Metadata } from 'next';
import { Users, Award, MapPin, Clock, Shield, Heart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Aariyan Tech - Sri Lanka\'s Premier Electronics Store',
  description: 'Learn about Aariyan Tech Company - Sri Lanka\'s trusted electronics retailer since 2019. Discover our mission, values, and commitment to providing quality technology solutions.',
  keywords: 'about Aariyan Tech, electronics store Sri Lanka, computer shop Colombo, tech company history, our mission',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-6xl font-bold mb-6">
            About Aariyan Tech
          </h1>
          <p className="text-xl lg:text-2xl max-w-3xl mx-auto text-blue-100">
            Sri Lanka's trusted technology partner, bringing you the latest electronics, 
            computers, and tech accessories since 2019.
          </p>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                  Our Story
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Founded in 2019 in the heart of Colombo, Aariyan Tech began as a small electronics 
                  store with a simple mission: to make quality technology accessible to everyone in Sri Lanka.
                </p>
                <p className="text-lg text-gray-600 mb-6">
                  What started as a modest shop has grown into one of Sri Lanka's most trusted 
                  electronics retailers, serving thousands of customers across the island with 
                  genuine products, competitive prices, and exceptional service.
                </p>
                <p className="text-lg text-gray-600">
                  Today, we continue to evolve with the latest technology trends while maintaining 
                  our commitment to quality, reliability, and customer satisfaction.
                </p>
              </div>
              <div className="relative">
                <img
                  src="https://images.pexels.com/photos/3184454/pexels-photo-3184454.jpeg?auto=compress&cs=tinysrgb&w=600"
                  alt="Electronics Store"
                  className="rounded-lg shadow-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="glossy-card p-8 rounded-xl">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
              <p className="text-gray-600 text-lg">
                To democratize access to technology in Sri Lanka by providing genuine, 
                high-quality electronics and computing solutions at competitive prices, 
                backed by expert support and reliable service.
              </p>
            </div>

            <div className="glossy-card p-8 rounded-xl">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Heart className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
              <p className="text-gray-600 text-lg">
                To be Sri Lanka's leading technology retailer, recognized for innovation, 
                quality, and customer satisfaction, while fostering digital transformation 
                across communities and businesses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do and shape our commitment to our customers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-blue-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Trust & Reliability</h4>
              <p className="text-gray-600">
                We build lasting relationships through honest business practices and reliable service.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-10 h-10 text-green-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Quality Excellence</h4>
              <p className="text-gray-600">
                We source only genuine products from authorized distributors and manufacturers.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-purple-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Customer First</h4>
              <p className="text-gray-600">
                Every decision we make prioritizes our customers' needs and satisfaction.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-orange-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Community Impact</h4>
              <p className="text-gray-600">
                We're committed to supporting digital literacy and technology adoption in Sri Lanka.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-teal-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-teal-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Innovation</h4>
              <p className="text-gray-600">
                We embrace new technologies and continuously improve our services and offerings.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-10 h-10 text-red-600" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Local Expertise</h4>
              <p className="text-gray-600">
                Deep understanding of the Sri Lankan market and customer preferences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 hero-gradient text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Our Impact in Numbers
            </h2>
            <p className="text-xl text-blue-100">
              Proud milestones that reflect our commitment to excellence
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold mb-2">10,000+</div>
              <div className="text-blue-100">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold mb-2">1,000+</div>
              <div className="text-blue-100">Products Available</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold mb-2">5+</div>
              <div className="text-blue-100">Years Experience</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-bold mb-2">99.5%</div>
              <div className="text-blue-100">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Meet Our Team
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our passionate team of technology experts is dedicated to helping you 
              find the perfect tech solutions for your needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glossy-card rounded-xl overflow-hidden text-center">
              <img
                src="https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=300"
                alt="Team Member"
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h4 className="text-xl font-bold text-gray-900 mb-2">Aariyan Perera</h4>
                <p className="text-blue-600 font-medium mb-3">Founder & CEO</p>
                <p className="text-gray-600 text-sm">
                  Passionate about technology and committed to bringing the best tech solutions to Sri Lanka.
                </p>
              </div>
            </div>

            <div className="glossy-card rounded-xl overflow-hidden text-center">
              <img
                src="https://images.pexels.com/photos/1036622/pexels-photo-1036622.jpeg?auto=compress&cs=tinysrgb&w=300"
                alt="Team Member"
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h4 className="text-xl font-bold text-gray-900 mb-2">Priya Silva</h4>
                <p className="text-blue-600 font-medium mb-3">Technical Manager</p>
                <p className="text-gray-600 text-sm">
                  Expert in computer hardware and software with 8+ years of experience in tech support.
                </p>
              </div>
            </div>

            <div className="glossy-card rounded-xl overflow-hidden text-center">
              <img
                src="https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=300"
                alt="Team Member"
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h4 className="text-xl font-bold text-gray-900 mb-2">Rohitha Fernando</h4>
                <p className="text-blue-600 font-medium mb-3">Sales Director</p>
                <p className="text-gray-600 text-sm">
                  Dedicated to helping customers find the perfect technology solutions for their unique needs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Visit Our Store
              </h2>
              <p className="text-lg text-gray-600">
                Come experience our products firsthand at our flagship store in Colombo.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <div className="glossy-card p-8 rounded-xl">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Store Information</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Address</p>
                        <p className="text-gray-600">123 Galle Road, Colombo 03, Sri Lanka</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Opening Hours</p>
                        <p className="text-gray-600">Monday - Saturday: 9:00 AM - 8:00 PM</p>
                        <p className="text-gray-600">Sunday: 10:00 AM - 6:00 PM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-200 rounded-xl h-80 flex items-center justify-center">
                <p className="text-gray-500">Interactive Map Coming Soon</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}