'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Subscribing email:', email);
    setEmail('');
    // You can add toast notification here
  };

  const companyLinks = [
    { name: 'Reseller Page', href: '/reseller' },
    { name: 'Testimonial', href: '/testimonials' },
    { name: 'About Us', href: '/about' },
  ];

  const supportLinks = [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms & Condition', href: '/terms' },
    { name: 'Contact Us', href: '/contact' },
  ];

  const socialLinks = [
    { name: 'Facebook', icon: '📘', href: '#' },
    { name: 'Twitter', icon: '🐦', href: '#' },
    { name: 'Instagram', icon: '📷', href: '#' },
    { name: 'LinkedIn', icon: '💼', href: '#' },
    { name: 'Google', icon: '🔍', href: '#' },
  ];

  return (
    <footer className="bg-gradient-to-br from-teal-800 to-teal-900 text-white mt-80">
      {/* Newsletter Section */}
      <div className="relative">
        {/* Newsletter Card */}
        <div className="absolute -top-80 left-1/2 transform -translate-x-1/2 w-full max-w-5xl mx-auto px-4">
          <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-3xl p-8 lg:p-12 shadow-2xl border border-teal-100">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              {/* Left Side - Image */}
              <div className="relative  w-full h-full">
               
            
                  <Image
                    src="/images/newsletter-img.png"
                    alt="Hands with skincare products"
                    fill
                    className="object-contain rotate-y-180"
                  />
               
              </div>

              {/* Right Side - Content */}
              <div className="text-center lg:text-left">
                <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                  Making your beauty routine easier, better, and more fabulous—one email at a time.
                </h3>
                <p className="text-gray-600 mb-6 text-lg">
                  23% off on your first order just by subscribing to our newsletter
                </p>

                {/* Email Subscription Form */}
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto lg:mx-0">
                  <div className="flex-1 relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-teal-200 focus:border-teal-500 focus:outline-none text-gray-700 bg-white/80 backdrop-blur-sm"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="pt-32 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-white">
                  rabt<br />NATURALS
                </h2>
              </div>
              <p className="text-teal-100 mb-8 leading-relaxed">
                Lorem ipsum dolor sit amet consectetur. In massa quis a purus eget.
              </p>

              {/* Social Media Icons */}
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <Link
                    key={social.name}
                    href={social.href}
                    className="w-12 h-12 bg-teal-700 hover:bg-teal-600 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-lg"
                  >
                    <span className="text-xl">{social.icon}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-6">Company</h3>
              <ul className="space-y-4">
                {companyLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-teal-100 hover:text-white transition-colors duration-200 underline hover:no-underline"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support Links */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-6">Support</h3>
              <ul className="space-y-4">
                {supportLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-teal-100 hover:text-white transition-colors duration-200 underline hover:no-underline"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-6">Contact Us</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-teal-300" />
                  <span className="text-teal-100">+91 7668009623</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-teal-300" />
                  <span className="text-teal-100">mukulparmar470@gmail.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-teal-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <p className="text-teal-200">
              © 2025 - Rabt
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 