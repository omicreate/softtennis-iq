import { Component, Suspense, lazy } from 'react'
import type { ReactNode } from 'react'
import { Home } from './shell/Home'
import { PrivacyNotice } from './shell/PrivacyNotice'
import { href, useRoute } from './shell/route'
import type { AdvisorSection } from './tools/advisor/logic'
import type { NoteSection } from './tools/note/Note'

const Privacy = lazy(() => import('./shell/Privacy').then((m) => ({ default: m.Privacy })))
const Advisor = lazy(() => import('./tools/advisor/Advisor').then((m) => ({ default: m.Advisor })))
const Drill = lazy(() => import('./tools/drill/Drill').then((m) => ({ default: m.Drill })))
const Jinkei = lazy(() => import('./tools/jinkei/Jinkei').then((m) => ({ default: m.Jinkei })))
const Note = lazy(() => import('./tools/note/Note').then((m) => ({ default: m.Note })))
const Quiz = lazy(() => import('./tools/quiz/Quiz').then((m) => ({ default: m.Quiz })))
const Type = lazy(() => import('./tools/type/Type').then((m) => ({ default: m.Type })))
const GearPage = lazy(() => import('./tools/type/GearPage').then((m) => ({ default: m.GearPage })))

// 共有リンク（?layout=）だけで開かれたときは陣形ラボを開く（旧 jinkei-lab の共有リンクの転送先）
const openedWithLayout =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('layout')

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="screen">
          <main className="screen-body" style={{ paddingTop: '2rem', gap: '1rem' }}>
            <h1 className="section-title">画面を読み込めませんでした</h1>
            <p className="hint">
              アプリの更新直後や通信が不安定なときに起きることがあります。再読み込みをお試しください。
            </p>
            <button
              type="button"
              className="btn btn-accent btn-block"
              onClick={() => window.location.reload()}
            >
              最新の状態へ再読み込み
            </button>
            <a className="btn btn-ghost btn-block" href={href()}>
              ホームへ戻る
            </a>
          </main>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const route = useRoute()
  return (
    <>
      <RouteErrorBoundary key={route[0] || 'home'}>
        <Suspense fallback={<div className="screen" aria-busy="true" />}>
          <Page route={route} />
        </Suspense>
      </RouteErrorBoundary>
      {/* タイプ診断・用具紹介は下のタブがなく、浮かせたお知らせがボタンに重なるので画面の中に置く */}
      <PrivacyNotice
        hidden={route[0] === 'privacy' || route[0] === 'type' || route[0] === 'gear'}
      />
    </>
  )
}

function Page({ route }: { route: string[] }) {
  const [tool, section, sub, extra] = route

  if (tool === 'privacy') return <Privacy />

  if (tool === 'gear') {
    return <GearPage gearId={section} fromType={sub} styleId={extra} />
  }

  if (tool === 'advisor') {
    const s: AdvisorSection = section === 'guide' || section === 'letter' ? section : 'plan'
    return <Advisor section={s} />
  }

  if (tool === 'quiz') {
    const s = section === 'archive' || section === 'record' ? section : 'today'
    return <Quiz section={s} id={s === 'archive' ? sub : undefined} />
  }

  if (tool === 'type') {
    return (
      <Type
        view={section === 't' ? sub : section === 'all' ? 'all' : undefined}
        partner={section === 'pair' ? sub : undefined}
      />
    )
  }

  if (tool === 'drill') {
    const s = section === 'review' || section === 'record' ? section : 'play'
    return <Drill section={s} />
  }
  if (tool === 'jinkei' || (!tool && openedWithLayout)) {
    const s = section === 'setup' || section === 'save' ? section : 'court'
    return <Jinkei section={s} />
  }
  if (tool === 'note') {
    const allowed: NoteSection[] = ['analysis', 'history', 'menu', 'new', 'edit', 'archive', 'summary']
    const s = allowed.includes(section as NoteSection) ? (section as NoteSection) : 'record'
    return <Note section={s} />
  }
  return <Home />
}
