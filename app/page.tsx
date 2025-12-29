'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Download, Play, Pause } from 'lucide-react'
import VideoGenerator from '@/components/VideoGenerator'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-12 h-12 text-yellow-400 mr-3" />
            <h1 className="text-5xl md:text-6xl font-bold text-white">
              Text to Video
            </h1>
          </div>
          <p className="text-xl text-blue-200 max-w-2xl mx-auto">
            Transform your text into engaging animated videos with customizable styles and effects
          </p>
        </motion.div>

        <VideoGenerator />
      </div>
    </main>
  )
}
