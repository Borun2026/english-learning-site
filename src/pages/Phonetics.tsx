import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { AppContext } from '../App'
import { loadPhonemes } from '../lib/phonetics'
import type { Phoneme, PhonemesFile } from '../lib/types'

export default function Phonetics() {
  const { onSpeak } = useOutletContext<AppContext>()
  const [data, setData] = useState<PhonemesFile | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    loadPhonemes()
      .then(setData)
      .catch((e) => setErr((e as Error).message))
  }, [])

  if (err) {
    return (
      <section className="card">
        <h2>⚠️ 音标库加载失败</h2>
        <p className="hint">{err}</p>
        <button className="btn ghost" onClick={() => location.reload()}>
          🔄 重新加载
        </button>
      </section>
    )
  }
  if (!data) return <section className="card"><div className="hint">音标库加载中…</div></section>

  const total = data.groups.reduce((a, g) => a + g.phonemes.length, 0)

  return (
    <div>
      <section className="card">
        <div className="card-head">
          <h2>🔤 音标学习</h2>
          <span className="tag">{total} 个国际音标 · 英式体系 · 点击即听</span>
        </div>
        <p className="hint">
          {data.groups.length} 大类:{data.groups.map((g) => `${g.name} ${g.phonemes.length}`).join(' · ')}。
          点击音标卡或例词即可发音(优先播放本机预生成音频,缺失时自动回退 TTS)。
          先听示范词,对照口型要领跟读,再留意「易错提示」。
        </p>
      </section>

      {data.groups.map((g) => (
        <section className="card" key={g.id}>
          <div className="card-head">
            <h3>{g.name}({g.phonemes.length})</h3>
          </div>
          {g.desc && <p className="hint">{g.desc}</p>}
          <div className="phon-grid">
            {g.phonemes.map((p) => (
              <PhonCard key={p.id} p={p} onSpeak={onSpeak} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function PhonCard({ p, onSpeak }: { p: Phoneme; onSpeak: (w: string) => void }) {
  return (
    <div className="phon-card">
      <div className="phon-card-head">
        <button className="phon-symbol" onClick={() => onSpeak(p.keyword)} title={'示范:' + p.keyword}>
          {p.symbol}
        </button>
        {p.tag && <span className="tag">{p.tag}</span>}
      </div>
      <button className="phon-keyword" onClick={() => onSpeak(p.keyword)} title="点击发音">
        🔊 {p.keyword} <span className="phon-ipa">/{p.keywordIpa}/</span>
      </button>
      <div className="phon-examples">
        {p.examples.map((w) => (
          <button key={w} className="phon-ex-word" onClick={() => onSpeak(w)} title="点击发音">
            {w}
          </button>
        ))}
      </div>
      <div className="phon-tip">👄 {p.tip}</div>
      {p.trap && <div className="phon-trap">⚠️ {p.trap}</div>}
    </div>
  )
}
