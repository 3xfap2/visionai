import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Camera, ImageIcon, Github, Cpu, Zap } from 'lucide-react'
import { WebcamDetector } from './components/WebcamDetector'
import { ImageDetector } from './components/ImageDetector'

type Tab = 'webcam' | 'image'

export default function App() {
  const [tab, setTab] = useState<Tab>('webcam')

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,212,255,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center glow-cyan">
              <Eye size={24} className="text-accent-cyan" />
            </div>
            <h1 className="text-4xl font-black tracking-tight">
              Vision
              <span className="text-accent-cyan">AI</span>
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Real-time детекция объектов прямо в браузере.{' '}
            <span className="text-accent-cyan">80+ классов</span>, работает без сервера.
          </p>

          {/* Tech badges */}
          <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
            {[
              { icon: <Cpu size={12} />, label: 'TensorFlow.js' },
              { icon: <Zap size={12} />, label: 'COCO-SSD' },
              { icon: <Eye size={12} />, label: 'Real-time' },
            ].map((b) => (
              <span
                key={b.label}
                className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-dark-700 border border-slate-700 text-slate-400"
              >
                {b.icon}
                {b.label}
              </span>
            ))}
          </div>
        </motion.header>

        {/* Tabs */}
        <div className="flex bg-dark-800 rounded-2xl p-1.5 mb-8 border-glow max-w-xs mx-auto">
          {([
            { id: 'webcam' as Tab, icon: <Camera size={16} />, label: 'Камера' },
            { id: 'image' as Tab, icon: <ImageIcon size={16} />, label: 'Изображение' },
          ] as { id: Tab; icon: React.ReactNode; label: string }[]).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all duration-200
                ${tab === t.id
                  ? 'bg-accent-cyan text-dark-900'
                  : 'text-slate-500 hover:text-slate-300'
                }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <AnimatePresence mode="wait">
            {tab === 'webcam' ? (
              <motion.div key="webcam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <WebcamDetector />
              </motion.div>
            ) : (
              <motion.div key="image" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ImageDetector />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <footer className="mt-16 text-center text-slate-600 text-sm flex items-center justify-center gap-4">
          <span>VisionAI — TensorFlow.js + COCO-SSD</span>
          <a
            href="https://github.com/3xfap2/visionai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-slate-400 transition-colors"
          >
            <Github size={14} />
            GitHub
          </a>
        </footer>
      </div>
    </div>
  )
}
