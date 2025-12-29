'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Download, RefreshCw } from 'lucide-react'

interface VideoConfig {
  text: string
  fontSize: number
  speed: number
  color: string
  backgroundColor: string
  animation: string
  font: string
}

export default function VideoGenerator() {
  const [config, setConfig] = useState<VideoConfig>({
    text: 'Hello World! Transform your ideas into amazing videos.',
    fontSize: 48,
    speed: 2,
    color: '#ffffff',
    backgroundColor: '#8b5cf6',
    animation: 'fade',
    font: 'Arial'
  })

  const [isPlaying, setIsPlaying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const animations = [
    { value: 'fade', label: 'Fade In' },
    { value: 'slide', label: 'Slide' },
    { value: 'zoom', label: 'Zoom' },
    { value: 'bounce', label: 'Bounce' },
    { value: 'typewriter', label: 'Typewriter' }
  ]

  const fonts = ['Arial', 'Courier New', 'Georgia', 'Times New Roman', 'Verdana', 'Impact']

  useEffect(() => {
    if (isPlaying) {
      startAnimation()
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying, config])

  const startAnimation = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let startTime = Date.now()
    const duration = 5000 / config.speed

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      ctx.fillStyle = config.backgroundColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.font = `bold ${config.fontSize}px ${config.font}`
      ctx.fillStyle = config.color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const centerX = canvas.width / 2
      const centerY = canvas.height / 2

      switch (config.animation) {
        case 'fade':
          ctx.globalAlpha = progress
          ctx.fillText(config.text, centerX, centerY)
          ctx.globalAlpha = 1
          break

        case 'slide':
          const slideX = centerX + (canvas.width * (1 - progress))
          ctx.fillText(config.text, slideX, centerY)
          break

        case 'zoom':
          const scale = progress
          ctx.save()
          ctx.translate(centerX, centerY)
          ctx.scale(scale, scale)
          ctx.fillText(config.text, 0, 0)
          ctx.restore()
          break

        case 'bounce':
          const bounceY = centerY - Math.abs(Math.sin(progress * Math.PI * 3)) * 100 * (1 - progress)
          ctx.fillText(config.text, centerX, bounceY)
          break

        case 'typewriter':
          const chars = Math.floor(config.text.length * progress)
          ctx.fillText(config.text.substring(0, chars), centerX, centerY)
          break
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        startTime = Date.now()
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    animate()
  }

  const handleGenerateVideo = async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    setIsGenerating(true)
    chunksRef.current = []

    const stream = canvas.captureStream(30)
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9'
    })

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'generated-video.webm'
      a.click()
      URL.revokeObjectURL(url)
      setIsGenerating(false)
      setIsPlaying(false)
    }

    mediaRecorderRef.current = mediaRecorder
    mediaRecorder.start()
    setIsPlaying(true)

    setTimeout(() => {
      mediaRecorder.stop()
    }, 5000 / config.speed)
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl"
      >
        <h2 className="text-2xl font-bold text-white mb-6">Configure Your Video</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-white mb-2 font-medium">Text Content</label>
            <textarea
              value={config.text}
              onChange={(e) => setConfig({ ...config, text: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/50 border border-white/30 focus:border-blue-400 focus:outline-none resize-none"
              rows={3}
              placeholder="Enter your text here..."
            />
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">
              Font Size: {config.fontSize}px
            </label>
            <input
              type="range"
              min="20"
              max="100"
              value={config.fontSize}
              onChange={(e) => setConfig({ ...config, fontSize: Number(e.target.value) })}
              className="w-full accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">
              Animation Speed: {config.speed}x
            </label>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={config.speed}
              onChange={(e) => setConfig({ ...config, speed: Number(e.target.value) })}
              className="w-full accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">Font</label>
            <select
              value={config.font}
              onChange={(e) => setConfig({ ...config, font: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30 focus:border-blue-400 focus:outline-none"
            >
              {fonts.map(font => (
                <option key={font} value={font} className="bg-gray-800">
                  {font}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">Animation Style</label>
            <select
              value={config.animation}
              onChange={(e) => setConfig({ ...config, animation: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30 focus:border-blue-400 focus:outline-none"
            >
              {animations.map(anim => (
                <option key={anim.value} value={anim.value} className="bg-gray-800">
                  {anim.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white mb-2 font-medium">Text Color</label>
              <input
                type="color"
                value={config.color}
                onChange={(e) => setConfig({ ...config, color: e.target.value })}
                className="w-full h-12 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-white mb-2 font-medium">Background</label>
              <input
                type="color"
                value={config.backgroundColor}
                onChange={(e) => setConfig({ ...config, backgroundColor: e.target.value })}
                className="w-full h-12 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl"
      >
        <h2 className="text-2xl font-bold text-white mb-6">Preview</h2>

        <div className="bg-black rounded-lg overflow-hidden mb-6">
          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            className="w-full h-auto"
          />
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={isGenerating}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Play
              </>
            )}
          </button>

          <button
            onClick={handleGenerateVideo}
            disabled={isGenerating}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download
              </>
            )}
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-900/30 rounded-lg">
          <p className="text-sm text-blue-200">
            <strong>Tip:</strong> Click Play to preview your animation, then click Download to save it as a video file.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
