import { useRef, useState } from 'react'
import { clampCrop, cropToCoverDataUrl } from '../lib/image.js'

/**
 * Ecrã de recorte da capa: arrasta o retângulo para o mover e os cantos para o redimensionar.
 * `img` é a fotografia já carregada (ver loadPhoto).
 */
export default function CoverCropper({ img, onDone, onCancel }) {
  const boxRef = useRef(null)
  const drag = useRef(null)
  const [crop, setCrop] = useState({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 })

  const start = (mode) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drag.current = { mode, startX: e.clientX, startY: e.clientY, crop }
  }

  const move = (e) => {
    const d = drag.current
    const box = boxRef.current?.getBoundingClientRect()
    if (!d || !box) return
    const dx = (e.clientX - d.startX) / box.width
    const dy = (e.clientY - d.startY) / box.height
    const c = d.crop
    let next
    if (d.mode === 'move') next = { ...c, x: c.x + dx, y: c.y + dy }
    else {
      const left = d.mode.includes('w')
      const top = d.mode.includes('n')
      const x1 = left ? Math.min(c.x + dx, c.x + c.w - 0.1) : c.x
      const y1 = top ? Math.min(c.y + dy, c.y + c.h - 0.1) : c.y
      const x2 = left ? c.x + c.w : Math.min(1, c.x + c.w + dx)
      const y2 = top ? c.y + c.h : Math.min(1, c.y + c.h + dy)
      next = { x: Math.max(0, x1), y: Math.max(0, y1), w: x2 - Math.max(0, x1), h: y2 - Math.max(0, y1) }
    }
    setCrop(clampCrop(next))
  }

  const end = () => {
    drag.current = null
  }

  const pct = (v) => `${v * 100}%`

  return (
    <div className="cropper-backdrop" role="dialog" aria-label="Recortar capa">
      <div className="cropper">
        <p className="cropper-hint">Ajusta o retângulo à capa do livro.</p>
        <div
          ref={boxRef}
          className="cropper-stage"
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <img src={img.src} alt="" draggable={false} />
          <div
            className="cropper-rect"
            style={{ left: pct(crop.x), top: pct(crop.y), width: pct(crop.w), height: pct(crop.h) }}
            onPointerDown={start('move')}
          >
            {['nw', 'ne', 'sw', 'se'].map((c) => (
              <span key={c} className={`cropper-handle cropper-${c}`} onPointerDown={start(c)} />
            ))}
          </div>
        </div>
        <div className="button-row">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onDone(cropToCoverDataUrl(img))}>
            Sem recorte
          </button>
          <button type="button" className="btn" onClick={() => onDone(cropToCoverDataUrl(img, crop))}>
            Usar capa
          </button>
        </div>
      </div>
    </div>
  )
}
