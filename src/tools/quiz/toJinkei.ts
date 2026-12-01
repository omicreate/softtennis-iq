// 局面クイズの配置を、陣形ラボの共有レイアウト（?layout=...#/jinkei）へ正確に変換する
// 4人揃ったダブルスまたは2人揃ったシングルスのみ変換し、推測や補完はしない（信頼性優先）。
import { clampToWorld } from '../jinkei/geometry'
import { buildShareUrl, LAYOUT_VERSION } from '../jinkei/layoutShare'
import type { PublicLayout } from '../jinkei/layoutShare'
import { sanitizePremise } from '../jinkei/playerState'
import type { MatchMode, Player } from '../jinkei/types'
import type { Point, QuizPlayer, QuizQuestion } from './logic'

function setupPositions(q: QuizQuestion): Record<string, Point> {
  const pos = Object.fromEntries(q.players.map((p) => [p.id, p.pos])) as Record<string, Point>
  for (const e of [...q.setup.ev].sort((a, b) => (a.t0 ?? 0) - (b.t0 ?? 0))) {
    if (e.k === 'move' && e.who && e.to && pos[e.who]) {
      pos[e.who] = e.to
    }
  }
  return pos
}

function isFrontRole(role: string): boolean {
  return role.includes('前') || role.toLowerCase().includes('front')
}

function isBackRole(role: string): boolean {
  return role.includes('後') || role.toLowerCase().includes('back')
}

function orderPair(pair: QuizPlayer[], pos: Record<string, Point>): [QuizPlayer, QuizPlayer] {
  const [p0, p1] = pair
  if (isBackRole(p0.role) && isFrontRole(p1.role)) return [p0, p1]
  if (isFrontRole(p0.role) && isBackRole(p1.role)) return [p1, p0]
  // 役割表記で決まらないときは、ネット（y=0）から遠い方を後衛（1番目）とする
  const y0 = Math.abs((pos[p0.id] ?? p0.pos)[1])
  const y1 = Math.abs((pos[p1.id] ?? p1.pos)[1])
  return y0 >= y1 ? [p0, p1] : [p1, p0]
}

export function quizToJinkeiLayout(q: QuizQuestion): PublicLayout | null {
  const blue = q.players.filter((p) => p.team === 'blue')
  const red = q.players.filter((p) => p.team === 'red')
  const isDoubles = blue.length === 2 && red.length === 2
  const isSingles = blue.length === 1 && red.length === 1
  if (!isDoubles && !isSingles) return null

  const mode: MatchMode = isDoubles ? 'doubles' : 'singles'
  const pos = setupPositions(q)
  const idMap = new Map<string, string>()

  const makePlayer = (qp: QuizPlayer, id: string, team: 'A' | 'B', label: string, role: Player['role']): Player => {
    idMap.set(qp.id, id)
    const raw = pos[qp.id] ?? qp.pos
    const pt = clampToWorld({ x: raw[0], y: raw[1] })
    return {
      id,
      team,
      label,
      x: pt.x,
      y: pt.y,
      hand: 'right',
      stroke: 'fore',
      role,
    }
  }

  let players: Player[]
  if (isDoubles) {
    const [aBack, aFront] = orderPair(blue, pos)
    const [bBack, bFront] = orderPair(red, pos)
    players = [
      makePlayer(aBack, 'a1', 'A', 'A後衛', 'back'),
      makePlayer(aFront, 'a2', 'A', 'A前衛', 'front'),
      makePlayer(bBack, 'b1', 'B', 'B後衛', 'back'),
      makePlayer(bFront, 'b2', 'B', 'B前衛', 'front'),
    ]
  } else {
    players = [
      makePlayer(blue[0], 'a1', 'A', 'A', 'all'),
      makePlayer(red[0], 'b1', 'B', 'B', 'all'),
    ]
  }

  const ballId = q.setup.ball ? idMap.get(q.setup.ball) : undefined
  const youPlayer = q.players.find((p) => p.you)
  const youId = youPlayer ? idMap.get(youPlayer.id) : undefined
  const activeId = ballId || youId || 'a1'

  return {
    v: LAYOUT_VERSION,
    mode,
    players,
    activeIds: [activeId],
    premise: sanitizePremise(`No.${q.no} ${q.category}`),
    junior: false,
  }
}

export function buildQuizJinkeiUrl(q: QuizQuestion, baseUrl: string): string | null {
  const layout = quizToJinkeiLayout(q)
  if (!layout) return null
  return buildShareUrl(baseUrl, layout, '#/jinkei')
}
