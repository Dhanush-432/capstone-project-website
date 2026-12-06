'use client'

import { useState, type FormEvent } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { Send } from 'lucide-react'

const healthAssistantTransport = new DefaultChatTransport({ api: '/api/health-assistant' })

const SUGGESTED_QUESTIONS = [
  'What should I ask my provider before my next visit?',
  'How can I remember to take my medicines on time?',
  'What does a refill reminder usually mean?',
]

export function HealthAssistantSection() {
  const { messages, sendMessage, status, error } = useChat({ transport: healthAssistantTransport })
  const [draft, setDraft] = useState('')
  const isBusy = status === 'submitted' || status === 'streaming'

  function submitQuestion(question: string) {
    const text = question.trim()
    if (!text || isBusy) return
    sendMessage({ text })
    setDraft('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitQuestion(draft)
  }

  return (
    <section className="panel assistant-panel" aria-labelledby="assistant-heading">
      <div>
        <div className="section-overline">SUPPORT</div>
        <h2 className="module-title" id="assistant-heading">Health assistant</h2>
        <p className="assistant-disclaimer">
          General information only. It does not diagnose conditions or replace advice from your healthcare provider.
        </p>
      </div>

      {messages.length === 0 && (
        <ul className="assistant-prompts" aria-label="Suggested questions">
          {SUGGESTED_QUESTIONS.map((question) => (
            <li key={question}>
              <button type="button" className="assistant-prompt" onClick={() => submitQuestion(question)} disabled={isBusy}>
                {question}
              </button>
            </li>
          ))}
        </ul>
      )}

      <ol className="assistant-messages" aria-live="polite">
        {messages.map((message) => (
          <li key={message.id} className={`assistant-message assistant-message-${message.role}`}>
            {message.parts.map((part, index) =>
              part.type === 'text' ? <p key={index}>{part.text}</p> : null,
            )}
          </li>
        ))}
        {isBusy && <li className="assistant-message assistant-message-assistant">Thinking…</li>}
      </ol>

      {error && <p className="form-error" role="alert">The assistant could not respond. Please try again.</p>}

      <form className="assistant-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="assistant-question">Ask a health question</label>
        <input
          id="assistant-question"
          className="field-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a general health question"
          maxLength={500}
          disabled={isBusy}
        />
        <button type="submit" className="assistant-send" disabled={isBusy || !draft.trim()}>
          <Send size={15} /> Send
        </button>
      </form>
    </section>
  )
}
