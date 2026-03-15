import { useEffect, useRef, useState, useCallback } from 'react'
import * as tf from '@tensorflow/tfjs'
import * as cocoSsd from '@tensorflow-models/coco-ssd'

export interface Detection {
  class: string
  score: number
  bbox: [number, number, number, number]
}

export interface DetectionStats {
  fps: number
  totalDetections: number
  uniqueClasses: string[]
  history: { class: string; score: number; timestamp: number }[]
}

const CLASS_COLORS: Record<string, string> = {
  person: '#00d4ff',
  car: '#ff4757',
  bicycle: '#00ff88',
  motorcycle: '#ffa502',
  bus: '#ff6b81',
  truck: '#eccc68',
  cat: '#a29bfe',
  dog: '#fd79a8',
  chair: '#55efc4',
  bottle: '#fdcb6e',
  laptop: '#e17055',
  phone: '#74b9ff',
  default: '#8b5cf6',
}

export function getClassColor(className: string): string {
  return CLASS_COLORS[className] || CLASS_COLORS.default
}

export function useObjectDetection() {
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [detections, setDetections] = useState<Detection[]>([])
  const [stats, setStats] = useState<DetectionStats>({
    fps: 0,
    totalDetections: 0,
    uniqueClasses: [],
    history: [],
  })

  const frameCount = useRef(0)
  const lastTime = useRef(Date.now())
  const historyRef = useRef<DetectionStats['history']>([])
  const totalRef = useRef(0)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    async function loadModel() {
      await tf.ready()
      const loaded = await cocoSsd.load({ base: 'lite_mobilenet_v2' })
      setModel(loaded)
      setIsLoading(false)
    }
    loadModel()
  }, [])

  const detectFrame = useCallback(
    async (source: HTMLVideoElement | HTMLImageElement, canvas: HTMLCanvasElement) => {
      if (!model) return

      const results = await model.detect(source)
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      canvas.width = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth
      canvas.height = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height)

      results.forEach((det) => {
        const [x, y, w, h] = det.bbox
        const color = getClassColor(det.class)
        const label = `${det.class} ${Math.round(det.score * 100)}%`

        // Glow effect
        ctx.shadowColor = color
        ctx.shadowBlur = 12

        // Box
        ctx.strokeStyle = color
        ctx.lineWidth = 2.5
        ctx.strokeRect(x, y, w, h)

        // Fill semi-transparent
        ctx.fillStyle = color + '22'
        ctx.fillRect(x, y, w, h)

        ctx.shadowBlur = 0

        // Corner accents
        const cs = 14
        ctx.strokeStyle = color
        ctx.lineWidth = 3
        // top-left
        ctx.beginPath(); ctx.moveTo(x, y + cs); ctx.lineTo(x, y); ctx.lineTo(x + cs, y); ctx.stroke()
        // top-right
        ctx.beginPath(); ctx.moveTo(x + w - cs, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cs); ctx.stroke()
        // bottom-left
        ctx.beginPath(); ctx.moveTo(x, y + h - cs); ctx.lineTo(x, y + h); ctx.lineTo(x + cs, y + h); ctx.stroke()
        // bottom-right
        ctx.beginPath(); ctx.moveTo(x + w - cs, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cs); ctx.stroke()

        // Label background
        ctx.font = 'bold 13px Inter, sans-serif'
        const textW = ctx.measureText(label).width
        ctx.fillStyle = color + 'ee'
        const lh = 22
        ctx.beginPath()
        ctx.roundRect(x - 1, y - lh - 2, textW + 10, lh, 4)
        ctx.fill()

        // Label text
        ctx.fillStyle = '#0a0a0f'
        ctx.fillText(label, x + 4, y - 6)
      })

      setDetections(results as Detection[])

      // Stats
      frameCount.current++
      totalRef.current += results.length

      const newHistory = results.map((d) => ({
        class: d.class,
        score: d.score,
        timestamp: Date.now(),
      }))
      historyRef.current = [...newHistory, ...historyRef.current].slice(0, 50)

      const now = Date.now()
      if (now - lastTime.current >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / (now - lastTime.current))
        frameCount.current = 0
        lastTime.current = now

        const allClasses = [...new Set(historyRef.current.map((h) => h.class))]
        setStats({
          fps,
          totalDetections: totalRef.current,
          uniqueClasses: allClasses,
          history: historyRef.current.slice(0, 10),
        })
      }
    },
    [model],
  )

  const startWebcam = useCallback(
    (video: HTMLVideoElement, canvas: HTMLCanvasElement) => {
      const loop = async () => {
        if (video.readyState === 4) {
          await detectFrame(video, canvas)
        }
        animFrameRef.current = requestAnimationFrame(loop)
      }
      animFrameRef.current = requestAnimationFrame(loop)
    },
    [detectFrame],
  )

  const stopWebcam = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current)
  }, [])

  return { model, isLoading, detections, stats, detectFrame, startWebcam, stopWebcam }
}
