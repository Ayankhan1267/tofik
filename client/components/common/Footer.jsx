'use client';

import { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaGoogle } from "react-icons/fa";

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
    { name: 'Facebook', icon: <FaFacebook className="w-5 h-5 text-blue-500" />, href: '#' },
    { name: 'Twitter', icon: <FaTwitter className="w-5 h-5 text-blue-400" />, href: '#' },
    { name: 'Instagram', icon: <FaInstagram className="w-5 h-5 text-pink-500" />, href: '#' },
    { name: 'LinkedIn', icon: <FaLinkedin className="w-5 h-5 text-blue-700" />, href: '#' },
    { name: 'Google', icon: <FaGoogle className="w-5 h-5 text-red-500" />, href: '#' },
  ];

  return (
      <footer className="bg-[#003D40] text-white mt-80">
          {/* Newsletter Section */}
          <div className="relative">
              {/* Newsletter Card */}
              <div className="absolute -top-50 left-1/2 transform -translate-x-1/2 w-full max-w-5xl mx-auto px-4">
                  <div className="bg-[#D4F2F4] rounded-[10px] p-0 shadow-lg overflow-hidden">
                      <div className="flex flex-col lg:flex-row">
                          {/* Left Side - Image */}
                          <div className="relative h-0 md:h-[250px] lg:h-auto lg:w-1/3 -ml-4">
                              <Image
                                  src="/images/newsletter-img.png"
                                  alt="Hands with skincare products"
                                  fill
                                  className="hidden md:block object-contain object-center rotate-y-180"
                              />
                          </div>

                          {/* Right Side - Content */}
                          <div className="p-8 lg:p-12 lg:w-2/3">
                              <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                                  Making your beauty routine easier, better, and more fabulous—one email at a time.
                              </h3>
                              <p className="text-gray-600 mb-6 text-md">23% off on your first order just by subscribing to our newsletter</p>

                              {/* Email Subscription Form */}
                              <form
                                  onSubmit={handleSubscribe}
                                  className="relative max-w-xl">
                                  <div className="relative max-w-md">
                                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                      <input
                                          type="email"
                                          value={email}
                                          onChange={(e) => setEmail(e.target.value)}
                                          placeholder="Enter your email"
                                          className="w-full pl-12 pr-32 py-2 rounded-full border-2 border-teal-200 focus:border-teal-500 focus:outline-none text-gray-700"
                                          required
                                      />
                                      <Button
                                          type="submit"
                                          className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full">
                                          Subscribe
                                      </Button>
                                  </div>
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
                          <Image
                              src="/images/white-logo.png"
                              alt="logo"
                              width={100}
                              height={100}
                              className="w-32 h-32"
                          />

                          <p className="text-teal-100 mb-8 leading-relaxed">Lorem ipsum dolor sit amet consectetur. In massa quis a purus eget.</p>

                          {/* Social Media Icons */}
                          <div className="flex gap-4">
                              {socialLinks.map((social) => (
                                  <Link
                                      key={social.name}
                                      href={social.href}
                                      className="w-12 h-12  rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 ">
                                      {social.icon}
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
                                          className="text-teal-100 hover:text-white transition-colors duration-200 underline hover:no-underline">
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
                                          className="text-teal-100 hover:text-white transition-colors duration-200 underline hover:no-underline">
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
                      <p className="text-teal-200">Made with ❣️ by the EasyTechInnovate Team</p>
                      <p className="text-teal-200"> © 2025 Rabt Naturals. All rights reserved.</p>
                  </div>
              </div>
          </div>
      </footer>
  )
};

export default Footer; 