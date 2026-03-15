import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, CameraOff, AlertCircle } from 'lucide-react'
import { useObjectDetection } from '../hooks/useObjectDetection'
import { StatsPanel } from './StatsPanel'

export function WebcamDetector() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { isLoading, detections, stats, startWebcam, stopWebcam } = useObjectDetection()

  const start = useCallback(async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'environment' },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current!.play()
          setActive(true)
        }
      }
    } catch {
      setError('Нет доступа к камере. Разрешите доступ в браузере.')
    }
  }, [])

  useEffect(() => {
    if (active && videoRef.current && canvasRef.current) {
      startWebcam(videoRef.current, canvasRef.current)
    }
    return () => stopWebcam()
  }, [active, startWebcam, stopWebcam])

  const stop = useCallback(() => {
    stopWebcam()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setActive(false)
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
  }, [stopWebcam])

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full">
      {/* Video area */}
      <div className="flex-1">
        <div className="relative bg-dark-800 rounded-2xl overflow-hidden border-glow scanline-effect min-h-[360px] flex items-center justify-center">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover opacity-0"
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="w-full h-full object-contain" />

          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-slate-500">
              <div className="w-20 h-20 rounded-full bg-dark-700 flex items-center justify-center border border-slate-700">
                <Camera size={36} className="text-slate-600" />
              </div>
              {error ? (
                <div className="flex items-center gap-2 text-red-400 text-sm max-w-xs text-center">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              ) : (
                <p className="text-sm">Нажмите «Запустить» для начала детекции</p>
              )}
            </div>
          )}

          {/* Live badge */}
          {active && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-dark-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-red-500/30">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-red-400 font-bold tracking-widest">LIVE</span>
            </div>
          )}

          {/* FPS badge */}
          {active && (
            <div className="absolute top-4 right-4 bg-dark-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-accent-cyan/30">
              <span className="text-xs text-accent-cyan font-mono">{stats.fps} FPS</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex gap-3 mt-4">
          {!active ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={start}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 bg-accent-cyan text-dark-900 font-bold py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Camera size={18} />
              {isLoading ? 'Загрузка модели...' : 'Запустить камеру'}
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={stop}
              className="flex-1 flex items-center justify-center gap-2 bg-dark-700 hover:bg-dark-600 text-red-400 font-bold py-3 rounded-xl border border-red-500/30 transition-all"
            >
              <CameraOff size={18} />
              Остановить
            </motion.button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="lg:w-72">
        <StatsPanel stats={stats} detectionCount={detections.length} />
      </div>
    </div>
  )
}
