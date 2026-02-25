"use client";

import { motion } from "framer-motion";
import { Heart, MessageCircle, Send, Bookmark, Menu } from "lucide-react";
import { Bebas_Neue, Inter } from "next/font/google";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });
const inter = Inter({ subsets: ["latin"] });

export default function Home() {
  return (
    <div className={`min-h-screen bg-[#062016] text-white overflow-hidden selection:bg-[#c1ff00] selection:text-black ${inter.className}`}>
      
      {/* Floating Glassmorphism Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#062016]/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-5 h-5 bg-[#c1ff00] rotate-45" />
            <span className={`text-2xl tracking-widest ${bebas.className} mt-1`}>LOOPED</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
            <a href="#" className="hover:text-white transition-colors">Home</a>
            <a href="#" className="hover:text-white transition-colors">Features</a>
            <a href="#" className="hover:text-white transition-colors">About</a>
            <a href="#" className="hover:text-white transition-colors">Pricing</a>
            <a href="#" className="hover:text-white transition-colors">Team</a>
          </div>

          <button className="hidden md:block bg-[#c1ff00] text-[#062016] px-6 py-2.5 rounded-full text-sm font-bold hover:scale-105 transition-transform">
            Contact US
          </button>
          <button className="md:hidden bg-[#c1ff00] text-[#062016] p-2 rounded-md">
            <Menu size={20} />
          </button>
        </div>
      </nav>

      {/* Hero Section - Side-by-Side */}
      <main className="max-w-7xl mx-auto px-6 pt-32 lg:pt-0 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center min-h-screen">
        
        {/* Left Column: Text & CTAs */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left relative z-20">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`text-6xl md:text-7xl lg:text-[7.5rem] uppercase tracking-wide leading-[0.85] mb-8 ${bebas.className}`}
          >
            MASTERING <span className="text-[#c1ff00]">SOCIAL</span><br />
            <span className="text-[#c1ff00]">MEDIA</span> SUCCESS
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-gray-300 max-w-md mb-10 text-lg leading-relaxed"
          >
            Master social media with simple strategies to grow your brand, stay on trend, and achieve success online.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <button className="bg-[#c1ff00] text-[#062016] px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform w-full sm:w-auto">
              Work With Us <span className="text-xl leading-none">→</span>
            </button>
            <button className="border border-white/30 text-white px-8 py-4 rounded-full font-bold hover:bg-white/10 transition-colors w-full sm:w-auto">
              Contact Us
            </button>
          </motion.div>
        </div>

        {/* Right Column: Floating Social Cards */}
        <div className="relative w-full h-[550px] flex justify-center items-center mt-10 lg:mt-0 scale-90 lg:scale-100 z-10">
          
          {/* Subtle Background Glow */}
          <div className="absolute w-[400px] h-[400px] bg-[#c1ff00]/15 blur-[120px] rounded-full z-0 pointer-events-none"></div>

          {/* Left Card */}
          <motion.div 
            initial={{ opacity: 0, x: 50, y: 50, rotate: 0 }}
            animate={{ opacity: 1, x: -160, y: 30, rotate: -12 }}
            transition={{ duration: 1, delay: 0.5, type: "spring", stiffness: 50 }}
            className="absolute z-10 w-64 lg:w-72 bg-white rounded-[24px] p-4 shadow-[0_20px_40px_rgba(0,0,0,0.3)] text-black hover:z-40 hover:-translate-y-4 transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop" alt="User" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm leading-tight">Son Heung-min</p>
                <p className="text-[11px] text-gray-500">Busan, South-Korea</p>
              </div>
            </div>
            <div className="w-full aspect-[4/5] bg-gray-100 rounded-xl mb-4 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600&h=800&fit=crop" alt="Post" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="flex justify-between items-center text-black px-1">
              <div className="flex gap-4">
                <Heart size={22} className="text-red-500 fill-red-500" strokeWidth={2} />
                <MessageCircle size={22} strokeWidth={2} />
                <Send size={22} strokeWidth={2} />
              </div>
              <Bookmark size={22} strokeWidth={2} />
            </div>
          </motion.div>

          {/* Center Card */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: -20 }}
            transition={{ duration: 1, delay: 0.7, type: "spring", stiffness: 50 }}
            className="absolute z-30 w-72 lg:w-[320px] bg-white rounded-[24px] p-5 shadow-[0_30px_60px_rgba(0,0,0,0.5)] text-black hover:-translate-y-4 transition-transform cursor-pointer border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-full bg-gray-200 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop" alt="User" />
              </div>
              <div className="text-left">
                <p className="font-bold text-[15px] leading-tight">Lucas Vázquez</p>
                <p className="text-xs text-gray-500 mt-0.5">Ghent, Belgium</p>
              </div>
            </div>
            <div className="w-full aspect-[4/5] bg-gray-100 rounded-xl mb-5 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop" alt="Post" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="flex justify-between items-center text-black px-1">
              <div className="flex gap-4">
                <Heart size={24} className="text-red-500 fill-red-500" strokeWidth={2} />
                <MessageCircle size={24} strokeWidth={2} />
                <Send size={24} strokeWidth={2} />
              </div>
              <Bookmark size={24} strokeWidth={2} />
            </div>
          </motion.div>

          {/* Right Card */}
          <motion.div 
            initial={{ opacity: 0, x: -50, y: 50, rotate: 0 }}
            animate={{ opacity: 1, x: 160, y: 30, rotate: 12 }}
            transition={{ duration: 1, delay: 0.6, type: "spring", stiffness: 50 }}
            className="absolute z-20 w-64 lg:w-72 bg-white rounded-[24px] p-4 shadow-[0_20px_40px_rgba(0,0,0,0.3)] text-black hover:z-40 hover:-translate-y-4 transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" alt="User" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm leading-tight">Kazuyoshi Miura</p>
                <p className="text-[11px] text-gray-500">Tokyo, Japan</p>
              </div>
            </div>
            <div className="w-full aspect-[4/5] bg-gray-100 rounded-xl mb-4 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&h=800&fit=crop" alt="Post" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="flex justify-between items-center text-black px-1">
              <div className="flex gap-4">
                <Heart size={22} className="text-red-500 fill-red-500" strokeWidth={2} />
                <MessageCircle size={22} strokeWidth={2} />
                <Send size={22} strokeWidth={2} />
              </div>
              <Bookmark size={22} strokeWidth={2} />
            </div>
          </motion.div>

        </div>
      </main>
    </div>
  );
}
