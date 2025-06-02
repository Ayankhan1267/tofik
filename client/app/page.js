/* eslint-disable react/no-unescaped-entities */
'use client'
import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Leaf, Star, Shield, Heart, Menu, X, ChevronRight, Sparkles, Code, Database, Server, Container, Globe } from 'lucide-react';

export default function HomePage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.3], [1, 0.8]);

  const springConfig = { damping: 25, stiffness: 700 };
  const mouseX = useSpring(mousePosition.x, springConfig);
  const mouseY = useSpring(mousePosition.y, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }
  };

  const staggerChildren = {
    animate: {
      transition: { staggerChildren: 0.1 }
    }
  };

  const techStack = [
    { name: "Next.js", category: "Frontend", icon: <Globe className="w-4 h-4" />, color: "from-blue-500 to-cyan-500" },
    { name: "Node.js (Express)", category: "Backend", icon: <Server className="w-4 h-4" />, color: "from-green-500 to-emerald-500" },
    { name: "MongoDB (Mongoose)", category: "Database", icon: <Database className="w-4 h-4" />, color: "from-green-600 to-teal-600" },
    { name: "Docker", category: "Containerization", icon: <Container className="w-4 h-4" />, color: "from-blue-600 to-indigo-600" },
    { name: "QA & Production", category: "Environment", icon: <Code className="w-4 h-4" />, color: "from-purple-500 to-pink-500" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50 overflow-x-hidden relative">
      {/* Animated Background Pattern */}
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(34, 197, 94, 0.1) 0%, transparent 25%), 
                           radial-gradient(circle at 75% 75%, rgba(16, 185, 129, 0.1) 0%, transparent 25%)`
        }}></div>
      </div>

      {/* Mouse Follower */}
      <motion.div
        className="fixed top-0 left-0 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full pointer-events-none z-50 mix-blend-difference"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%'
        }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-40 bg-white/70 backdrop-blur-xl border-b border-green-100/50 shadow-lg shadow-green-100/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex items-center space-x-2"
            >
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <span className="text-xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Rabt
                </span>
                <span className="text-xl font-light text-slate-600"> | </span>
                <span className="text-xl font-medium bg-gradient-to-r from-slate-700 to-slate-500 bg-clip-text text-transparent">
                  Naturals
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Enhanced Background Elements */}
        <motion.div
          style={{ y, opacity, scale }}
          className="absolute inset-0"
        >
          <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-to-br from-green-300/40 to-emerald-400/40 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-to-br from-emerald-300/40 to-teal-400/40 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-yellow-200/30 to-green-300/30 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </motion.div>

        {/* Floating Elements */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-32 right-20 w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl opacity-20"
        />
        <motion.div
          animate={{
            y: [0, 30, 0],
            rotate: [0, -5, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute bottom-40 left-20 w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-xl opacity-20"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <motion.div
            variants={staggerChildren}
            initial="initial"
            animate="animate"
            className="space-y-8"
          >
            <motion.div variants={fadeInUp} className="flex justify-center mb-6">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 rounded-full blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
                <div className="relative inline-flex items-center space-x-2 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full border border-green-200/50 shadow-xl shadow-green-500/10">
                  <Sparkles className="w-4 h-4 text-green-600 animate-pulse" />
                  <span className="text-green-700 font-bold text-sm tracking-wide">Premium Natural Skincare</span>
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div>
                </div>
              </div>
            </motion.div>

            <motion.h1 
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight"
            >
              <div className="relative inline-block">
                <span className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
                  Making Sure Your Skin Gets
                </span>
                <motion.div
                  animate={{ scaleX: [0, 1] }}
                  transition={{ duration: 1.5, delay: 1 }}
                  className="absolute bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-green-400 to-emerald-500 origin-left"
                />
              </div>
              <br />
              <motion.span 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="relative inline-block"
              >
                <span className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent drop-shadow-lg">
                  Good, Better & Best
                </span>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-4 -right-4 w-8 h-8 border-2 border-green-400/30 rounded-full"
                />
              </motion.span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-slate-600 max-w-4xl mx-auto leading-relaxed font-light"
            >
              Transform your skincare routine with our{' '}
              <span className="font-semibold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                carefully crafted natural products
              </span>
              . Experience the power of nature's finest ingredients for radiant, healthy skin.
            </motion.p>

            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6"
            >
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="group relative bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white px-8 py-4 rounded-xl text-lg font-bold shadow-2xl shadow-green-500/30 hover:shadow-3xl hover:shadow-green-500/40 transition-all duration-300 flex items-center space-x-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10">Discover Products</span>
                <ChevronRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
              
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-xl text-lg font-bold border-2 border-green-500 text-green-600 hover:bg-green-50 hover:border-green-600 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm bg-white/80"
              >
                Learn More
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 bg-gradient-to-br from-white via-green-50/30 to-emerald-50/30 relative">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-100 to-emerald-100 px-4 py-2 rounded-full mb-6">
              <span className="text-2xl">🔧</span>
              <span className="text-green-700 font-semibold text-sm">Our Technology</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4 leading-tight">
              Tech <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">Stack</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Powered by cutting-edge technology for an exceptional user experience
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* Enhanced Table Design */}
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-green-500/10 border border-green-200/50 overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-0.5">
                  <div className="bg-white rounded-t-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white">
                      <div className="px-6 py-4">
                        <div className="grid grid-cols-2 gap-6">
                          <h3 className="text-lg font-bold tracking-wide">Layer</h3>
                          <h3 className="text-lg font-bold tracking-wide">Technology</h3>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/90 backdrop-blur-sm">
                  {techStack.map((tech, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="group border-b border-green-100/50 hover:bg-gradient-to-r hover:from-green-50/50 hover:to-emerald-50/50 transition-all duration-300"
                    >
                      <div className="px-6 py-4 grid grid-cols-2 gap-6 items-center">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 bg-gradient-to-br ${tech.color} rounded-lg flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                            {tech.icon}
                          </div>
                          <span className="font-bold text-slate-700 text-base">{tech.category}</span>
                        </div>
                        <div className="text-slate-600 text-base font-medium">{tech.name}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-20 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-10 left-10 w-40 h-40 bg-white/10 rounded-full"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [360, 180, 0]
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute bottom-10 right-10 w-48 h-48 bg-white/5 rounded-full"
          />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">
              Ready to Transform
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Your Skin?
              </span>
            </h2>
            <p className="text-lg text-green-100 max-w-3xl mx-auto leading-relaxed">
              Join thousands of satisfied customers who have discovered the power of natural skincare
              and experienced remarkable transformations.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-6">
              <motion.button 
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-green-600 px-8 py-4 rounded-xl text-lg font-bold shadow-2xl hover:shadow-3xl transform transition-all duration-300 flex items-center space-x-2"
              >
                <Heart className="w-5 h-5" />
                <span>Start Your Journey</span>
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-white hover:text-green-600 transition-all duration-300 backdrop-blur-sm bg-white/10"
              >
                View Products
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-300 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="flex items-center justify-center space-x-3 mb-8"
            >
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl shadow-green-500/30">
                  <Leaf className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <span className="text-2xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  Rabt
                </span>
                <span className="text-2xl font-light text-slate-400"> | </span>
                <span className="text-2xl font-medium text-white">
                  Naturals
                </span>
              </div>
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed"
            >
              Making sure your skin gets Good, Better and Best with natural ingredients, 
              innovative technology, and proven results that transform lives.
            </motion.p>
            
            <div className="border-t border-slate-700/50 pt-8 mt-12">
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
                className="text-slate-400 text-base"
              >
                Made with ❤️ by the{' '}
                <span className="bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent font-bold text-lg">
                  EasyTechInnovate Team
                </span>
              </motion.p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}