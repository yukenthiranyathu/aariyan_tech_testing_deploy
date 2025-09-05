import { Shield, Truck, HeadphonesIcon, Award, CreditCard, RotateCcw } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: "Genuine Products",
    description: "All products come with official warranties and are sourced directly from authorized distributors.",
    color: "text-green-500"
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Same-day delivery in Colombo and express shipping island-wide with secure packaging.",
    color: "text-blue-500"
  },
  {
    icon: HeadphonesIcon,
    title: "Expert Support",
    description: "Our technical team provides professional support and guidance for all your tech needs.",
    color: "text-purple-500"
  },
  {
    icon: Award,
    title: "Quality Assurance",
    description: "Every product undergoes quality testing to ensure you receive only the best technology.",
    color: "text-orange-500"
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description: "Multiple payment options with bank-level security for safe and convenient transactions.",
    color: "text-indigo-500"
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "Hassle-free 14-day return policy with full refund or exchange for your peace of mind.",
    color: "text-red-500"
  }
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 font-heading">
            Why Choose Aariyan Tech?
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We're committed to providing the best technology shopping experience in Sri Lanka. 
            Here's what makes us your trusted electronics partner.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div
                key={index}
                className="group p-4 md:p-6 rounded-lg hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-blue-200"
              >
                <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className={`w-6 h-6 md:w-8 md:h-8 ${feature.color}`} />
                </div>
                
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 font-heading">
                  {feature.title}
                </h3>
                
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Stats Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold mb-2">10K+</div>
              <div className="text-blue-100">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold mb-2">1000+</div>
              <div className="text-blue-100">Products Available</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold mb-2">5+</div>
              <div className="text-blue-100">Years Experience</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Customer Support</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}