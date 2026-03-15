import { motion, AnimatePresence } from 'framer-motion'
import { Activity, Eye, Zap, TrendingUp } from 'lucide-react'
import type { DetectionStats } from '../hooks/useObjectDetection'
import { getClassColor } from '../hooks/useObjectDetection'

interface Props {
  stats: DetectionStats
  detectionCount: number
}

export function StatsPanel({ stats, detectionCount }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={<Zap size={18} />} label="FPS" value={stats.fps} color="cyan" />
        <StatCard icon={<Eye size={18} />} label="На кадре" value={detectionCount} color="purple" />
        <StatCard icon={<TrendingUp size={18} />} label="Всего" value={stats.totalDetections} color="green" />
        <StatCard icon={<Activity size={18} />} label="Классов" value={stats.uniqueClasses.length} color="red" />
      </div>

      {/* Detected classes */}
      {stats.uniqueClasses.length > 0 && (
        <div className="bg-dark-800 rounded-xl p-4 border-glow">
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">Обнаружено</p>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {stats.uniqueClasses.map((cls) => (
                <motion.span
                  key={cls}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: getClassColor(cls) + '22',
                    color: getClassColor(cls),
                    border: `1px solid ${getClassColor(cls)}55`,
                  }}
                >
                  {cls}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Recent detections */}
      {stats.history.length > 0 && (
        <div className="bg-dark-800 rounded-xl p-4 border-glow">
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">История</p>
          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
            <AnimatePresence initial={false}>
              {stats.history.slice(0, 8).map((item, i) => (
                <motion.div
                  key={`${item.class}-${item.timestamp}-${i}`}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex items-center justify-between text-xs"
                >
                  <span style={{ color: getClassColor(item.class) }} className="font-medium">
                    {item.class}
                  </span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-1 rounded-full"
                      style={{
                        width: `${item.score * 60}px`,
                        backgroundColor: getClassColor(item.class),
                      }}
                    />
                    <span className="text-slate-400">{Math.round(item.score * 100)}%</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: number
  color: 'cyan' | 'purple' | 'green' | 'red'
}) {
  const colorMap = {
    cyan: 'text-accent-cyan border-accent-cyan/20 bg-accent-cyan/5',
    purple: 'text-accent-purple border-accent-purple/20 bg-accent-purple/5',
    green: 'text-accent-green border-accent-green/20 bg-accent-green/5',
    red: 'text-accent-red border-accent-red/20 bg-accent-red/5',
  }

  return (
    <div className={`rounded-xl p-3 border ${colorMap[color]} flex flex-col gap-1`}>
      <div className="flex items-center gap-1.5 text-current opacity-70">{icon}
        <span className="text-xs text-slate-400">{label}</span>
      </div>
      <motion.span
        key={value}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className="text-2xl font-bold font-mono"
      >
        {value}
      </motion.span>
    </div>
  )
}
