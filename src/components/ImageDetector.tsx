import { useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Image as ImageIcon, X } from 'lucide-react'
import { useObjectDetection } from '../hooks/useObjectDetection'
import { StatsPanel } from './StatsPanel'

export function ImageDetector() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const { isLoading, detections, stats, detectFrame } = useObjectDetection()

  const processImage = useCallback(
    async (src: string) => {
      setIsProcessing(true)
      setImageSrc(src)
      await new Promise((r) => setTimeout(r, 100))
      if (imgRef.current && canvasRef.current) {
        imgRef.current.onload = async () => {
          await detectFrame(imgRef.current!, canvasRef.current!)
          setIsProcessing(false)
        }
      }
    },
    [detectFrame],
  )

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = (e) => processImage(e.target!.result as string)
      reader.readAsDataURL(file)
    },
    [processImage],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  const clear = () => {
    setImageSrc(null)
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full">
      <div className="flex-1">
        {/* Drop zone */}
        <AnimatePresence mode="wait">
          {!imageSrc ? (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`relative bg-dark-800 rounded-2xl border-2 border-dashed cursor-pointer min-h-[360px] flex flex-col items-center justify-center gap-4 transition-all
                ${isDragging ? 'border-accent-cyan bg-accent-cyan/5' : 'border-slate-700 hover:border-slate-600'}`}
            >
              <div className="w-20 h-20 rounded-2xl bg-dark-700 flex items-center justify-center">
                <Upload size={32} className={isDragging ? 'text-accent-cyan' : 'text-slate-500'} />
              </div>
              <div className="text-center">
                <p className="text-slate-300 font-medium">Перетащите изображение</p>
                <p className="text-slate-500 text-sm mt-1">или нажмите для выбора файла</p>
                <p className="text-slate-600 text-xs mt-2">PNG, JPG, WebP — до 10MB</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </motion.div>
          ) : (
            <motion.div
              key="canvas"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative bg-dark-800 rounded-2xl overflow-hidden border-glow"
            >
              <img ref={imgRef} src={imageSrc} className="hidden" alt="" crossOrigin="anonymous" />
              <canvas ref={canvasRef} className="w-full h-full object-contain" />

              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-dark-900/60 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-2 border-accent-cyan border-t-transparent rounded-full animate-spin" />
                    <p className="text-accent-cyan text-sm font-medium">Анализирую...</p>
                  </div>
                </div>
              )}

              {!isProcessing && detections.length > 0 && (
                <div className="absolute top-4 left-4 bg-dark-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-accent-green/30">
                  <span className="text-xs text-accent-green font-bold">
                    {detections.length} объект{detections.length > 1 ? 'а' : ''}
                  </span>
                </div>
              )}

              <button
                onClick={clear}
                className="absolute top-4 right-4 w-8 h-8 bg-dark-900/80 backdrop-blur rounded-full flex items-center justify-center border border-slate-700 hover:border-red-500/50 hover:text-red-400 transition-all"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {imageSrc && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => fileRef.current?.click()}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-dark-700 hover:bg-dark-600 text-slate-300 font-medium py-3 rounded-xl border border-slate-700 transition-all"
          >
            <ImageIcon size={16} />
            Загрузить другое
          </motion.button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>

      <div className="lg:w-72">
        <StatsPanel stats={stats} detectionCount={detections.length} />
      </div>
    </div>
  )
}
