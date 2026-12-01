import { AXES, AXIS_INFO } from './data'
import type { Axis } from './data'

interface Props {
  pct: Record<Axis, number>
  main: Axis
  sub: Axis
}

const CX = 150
const CY = 132
const R = 82

function pt(index: number, ratio: number): [number, number] {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / AXES.length
  return [CX + Math.cos(angle) * R * ratio, CY + Math.sin(angle) * R * ratio]
}

function poly(ratios: number[]): string {
  return ratios
    .map((ratio, i) => {
      const [x, y] = pt(i, ratio)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function RadarChart({ pct, main, sub }: Props) {
  const dataPoints = AXES.map((a) => Math.max(0.12, Math.min(1, pct[a] / 100)))

  return (
    <div className="type-radar-wrap" role="img" aria-label="6軸プレースタイル レーダーチャート">
      <svg className="type-radar" viewBox="0 0 300 264" width="300" height="264" aria-hidden="true">
        {[0.33, 0.66, 1].map((ring) => (
          <polygon
            key={ring}
            className="type-radar-grid"
            points={poly(AXES.map(() => ring))}
          />
        ))}
        {AXES.map((a, i) => {
          const [x, y] = pt(i, 1)
          return <line key={a} className="type-radar-axis" x1={CX} y1={CY} x2={x} y2={y} />
        })}
        <polygon className="type-radar-area" points={poly(dataPoints)} />
        {AXES.map((a, i) => {
          const [x, y] = pt(i, dataPoints[i])
          const [lx, ly] = pt(i, 1.24)
          const isTop = a === main || a === sub
          return (
            <g key={a}>
              <circle
                className={isTop ? 'type-radar-dot is-top' : 'type-radar-dot'}
                cx={x}
                cy={y}
                r={isTop ? 4.5 : 3}
              />
              <text
                className={isTop ? 'type-radar-label is-top' : 'type-radar-label'}
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {AXIS_INFO[a].name}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
