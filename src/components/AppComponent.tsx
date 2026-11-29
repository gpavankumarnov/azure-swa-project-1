import { useState, useRef } from 'react'

const userName = 'John'

export default function AppComponent() {
  const [recording, setRecording] = useState(false)
  const [status, setStatus] = useState('')
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])

  const handleStart = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder.current = new MediaRecorder(stream)
    chunks.current = []

    mediaRecorder.current.ondataavailable = (e) => chunks.current.push(e.data)
    mediaRecorder.current.onstop = async () => {
      const audioBlob = new Blob(chunks.current, { type: 'audio/webm' })
      console.log('audio blob:', audioBlob)
      await sendAudio(audioBlob)
      stream.getTracks().forEach((t) => t.stop())
    }

    mediaRecorder.current.start()
    setRecording(true)
    setStatus('')
  }

  const handleStop = () => {
    mediaRecorder.current?.stop()
    setRecording(false)
  }

  const sendAudio = async (blob: Blob) => {
    setStatus('Sending...')
    try {
      const formData = new FormData()
      formData.append('audio', blob, 'recording.webm')
      const response = await fetch('/api/transcribe', { method: 'POST', body: formData })
      if (!response.ok) {
        throw new Error(`Transcription failed (${response.status} ${response.statusText}).`)
      }
      setStatus('Sent!')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Error sending.')
    }
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '4rem' }}>
      <h2>Welcome {userName}</h2>

      <button onClick={recording ? handleStop : handleStart}>
        {recording ? '⏹ Stop' : '🎤 Speak'}
      </button>

      <p>{recording ? 'Recording...' : 'Mic off'}</p>
      {status && <p>{status}</p>}
    </div>
  )
}
