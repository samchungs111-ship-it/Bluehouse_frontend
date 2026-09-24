import { useEffect, useRef } from 'react'
import { usePlayer } from '../../context/PlayerContext.jsx'
import './Equalizer.css'

const BAR_COLORS = ['#7c4dff', '#2e7dff', '#17b978', '#ef4444', '#948fa1']

export default function Equalizer({ compact = false }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const { analyserNode, isPlaying } = usePlayer()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1

    function resize() {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const bufferLength = analyserNode ? analyserNode.frequencyBinCount : 32
    const data = new Uint8Array(bufferLength)
    const barCount = compact ? 4 : 24

    function draw() {
      rafRef.current = requestAnimationFrame(draw)
      const rect = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)

      if (analyserNode && isPlaying) {
        analyserNode.getByteFrequencyData(data)
      }

      const gap = compact ? 3 : 4
      const barWidth = (rect.width - gap * (barCount - 1)) / barCount

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * bufferLength)
        let value = analyserNode && isPlaying ? data[dataIndex] / 255 : 0.06
        if (!isPlaying && !analyserNode) value = 0.06
        // gentle idle animation so it never looks dead
        if (!isPlaying) {
          value = 0.08 + 0.05 * Math.abs(Math.sin(Date.now() / 900 + i))
        }
        const h = Math.max(rect.height * value, 3)
        const x = i * (barWidth + gap)
        const y = rect.height - h
        ctx.fillStyle = BAR_COLORS[i % BAR_COLORS.length]
        ctx.globalAlpha = isPlaying ? 1 : 0.5
        const r = Math.min(2, barWidth / 2)
        roundRect(ctx, x, y, barWidth, h, r)
        ctx.fill()
      }
    }

    function roundRect(c, x, y, w, h, r) {
      c.beginPath()
      c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r)
      c.arcTo(x + w, y + h, x, y + h, r)
      c.arcTo(x, y + h, x, y, r)
      c.arcTo(x, y, x + w, y, r)
      c.closePath()
    }

    draw()
    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [analyserNode, isPlaying, compact])

  return <canvas ref={canvasRef} className={`equalizer ${compact ? 'equalizer--compact' : ''}`} aria-hidden="true" />
}
