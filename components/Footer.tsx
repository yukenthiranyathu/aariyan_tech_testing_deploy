import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import Image from "next/image";

export default function Footer({ site_settings }:any) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-6">
              <div className="flex-shrink-0">
                <Image
                  src={site_settings?.logo}
                  width={50}
                  height={50}
                  alt={`${site_settings?.website_name} Logo`}
                  className="rounded-md"
                />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {site_settings?.website_name}
                </h3>
                <p className="text-sm text-gray-400">
                  {site_settings?.sub_heading}
                </p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed max-w-md">
              {site_settings?.description}
            </p>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">
              Customer Service
            </h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/about"
                  className="text-gray-300 hover:text-blue-400 transition-colors duration-200 inline-block"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-gray-300 hover:text-blue-400 transition-colors duration-200 inline-block"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">
              Contact Information
            </h4>
            <div className="space-y-4">
              {(site_settings?.address_line_one || site_settings?.address_line_two) && (
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                  <div className="text-gray-300">
                    {site_settings?.address_line_one && (
                      <p className="leading-relaxed">
                        {site_settings.address_line_one}
                      </p>
                    )}
                    {site_settings?.address_line_two && (
                      <p className="leading-relaxed">
                        {site_settings.address_line_two}
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {site_settings?.mobile && (
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <a 
                    href={`tel:${site_settings.mobile}`}
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200"
                  >
                    {site_settings.mobile}
                  </a>
                </div>
              )}
              
              {site_settings?.email && (
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <a 
                    href={`mailto:${site_settings.email}`}
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200"
                  >
                    {site_settings.email}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
            <div className="flex flex-wrap justify-center lg:justify-start gap-6 text-sm text-gray-400">
              <Link
                href="/privacy-policy"
                className="hover:text-blue-400 transition-colors duration-200"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-service"
                className="hover:text-blue-400 transition-colors duration-200"
              >
                Terms of Service
              </Link>
              <Link
                href="/shipping-policy"
                className="hover:text-blue-400 transition-colors duration-200"
              >
                Shipping Policy
              </Link>
              <Link
                href="/return-policy"
                className="hover:text-blue-400 transition-colors duration-200"
              >
                Return Policy
              </Link>
            </div>
            <div className="text-sm text-gray-400 text-center lg:text-right">
              <p>
                &copy; {currentYear} {site_settings?.website_name || 'Aariyan Tech Company'}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}