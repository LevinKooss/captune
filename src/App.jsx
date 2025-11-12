import { useState } from 'react'
import './App.css'
import StartScreen from './components/StartScreen'
import FormScreen from './components/FormScreen'
import IsLoadingScreen from './components/IsLoadingScreen'
import ResultScreen from './components/ResultScreen'

function App() {
  const SCREENS = {
    START: 'start',
    FORM: 'form',
    LOADING: 'loading',
    RESULT: 'result'
  }
  const [screen, setScreen] = useState(SCREENS.START)
  const [form, setForm] = useState({
    platform: 'instagram',
    description: ''
  })
  const [items, setItems] = useState([])
  const [copiedId, setCopiedId] = useState(null)
  const [regeneratingId, setRegeneratingId] = useState(null)
  const [statusMsg, setStatusMsg] = useState('')



  async function copyCaption(text, id){
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      alert("Copy failed. Try again.")
    }
  }

  async function copyAll() {
   if (!items.length) return
      const text = items.map(it => [
        `Hook: ${it.hook}`,
        `Caption: ${it.caption}`,
        `Hashtags: ${it.hashtags.join(' ')}`
      ].join('\n')).join('\n\n---\n\n')

      try {
        await navigator.clipboard.writeText(text)
        setStatusMsg(`Copied ${items.length} item${items.length > 1 ? 's' : ''} to clipboard!`)
        setTimeout(() => setStatusMsg(''), 2000)
      } catch {
        setStatusMsg("Copy failed.")
      }
  }

  function goToForm() {
  setScreen(SCREENS.FORM)
}

function autoGrow(e) {
  e.target.style.height = "auto"; 
  e.target.style.height = `${e.target.scrollHeight}px`;
}


async function generate() {
  const desc = form.description.trim()
  if (!desc) {
    alert("Please write a short description first.")
    return
  }

  setScreen(SCREENS.LOADING)

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: form.platform,
        description: desc,
        n: 5
      })
    })

    if (!res.ok) {
      let msg = 'Failed to generate captions'
      try {
        const err = await res.json()
        msg = err.error || err.detail || msg
      } catch {
        const txt = await res.text().catch(() => '')
        if (txt) msg = txt
      }
      throw new Error(msg)
    }
    const data = await res.json()
    const normalized = (Array.isArray(data.items) ? data.items : []).map(it => ({
    id: crypto.randomUUID(),                               
    hook: it.hook ?? "",
    caption: it.caption ?? "",
    hashtags: Array.isArray(it.hashtags)
      ? it.hashtags.map(h => (h?.startsWith("#") ? h : `#${h}`)) 
      : []
    }))
    setItems(normalized)
    setScreen(SCREENS.RESULT)

  } catch (e) {
    console.error(e)
    alert(e?.message || 'Could not generate captions') 
    setItems([])
    setScreen(SCREENS.FORM)
  }
}


  function backToForm() {
  setScreen(SCREENS.FORM)
  setRegeneratingId(null)
  setCopiedId(null)
}


async function regenerateOne(id) {
  if (!items.some(it => it.id === id)) return

  setRegeneratingId(id)

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: form.platform,
        description: form.description.trim(),
        n: 1
      })
    })

    if (!res.ok) {
      let msg = 'Could not regenerate'
      try { const err = await res.json(); msg = err.error || err.detail || msg } catch {}
      throw new Error(msg)
    }

    const normalize = (it) => ({
      id: crypto.randomUUID(),
      hook: it?.hook ?? "",
      caption: it?.caption ?? "",
      hashtags: Array.isArray(it?.hashtags)
        ? it.hashtags.map(h => (h?.startsWith('#') ? h : `#${h}`))
        : []
    })

    const data = await res.json()
    const [freshRaw] = Array.isArray(data.items) ? data.items : []
    const fresh = freshRaw ? normalize(freshRaw) : null

    if (fresh) {
      setItems(prev => prev.map(x => x.id === id ? fresh : x))
}
  } catch (e) {
    alert(e?.message || 'Regenerate failed.')
  } finally {
    setRegeneratingId(null)
  }
}



  function deleteItem(id){
    setItems(prev => prev.filter(cap => cap.id !== id))
  }

  return (
   <div className='app-container'>
    <div className="brand-glow"></div>
    {screen === SCREENS.START && (
      <StartScreen goToForm={goToForm} />
      )}

    {screen === SCREENS.FORM && (
      <FormScreen 
        platform={form.platform}
        description={form.description}
        onPlatformChange={(value) =>
          setForm(prev => ({ ...prev, platform: value }))
        }
        onDescriptionChange={(text) =>
          setForm(prev => ({ ...prev, description: text }))
        }
        onSubmit={generate}
        isLoading={screen === SCREENS.LOADING}
        autoGrow={autoGrow}
      />
    )}

    {screen === SCREENS.LOADING && (
      <IsLoadingScreen />
    )}
    
    {screen === SCREENS.RESULT && (
      <ResultScreen
        onBack={backToForm}
        onRegenerateAll={generate}
        onCopyAll={copyAll}
        disabledCopyAll={!items.length}
        statusMsg={statusMsg}
        captions={items}
        copiedId={copiedId}
        regeneratingId={regeneratingId}
        onRegenerateOne={regenerateOne}
        onCopyCaption={copyCaption}
        onDeleteCaption={deleteItem}
  />
)}

    </div>
  )
}

export default App