import { useEffect, useMemo, useRef, useState } from 'react'
import './PaperReview.css'

type Question = { id: string; title: string; maxMarks: number; marks: number; feedback: string }
type Draft = { student: string; roll: string; subject: string; exam: string; questions: Question[] }
type PaperFile = { id: string; name: string; url: string; type: string }

const initialQuestions = (): Question[] => [
  { id: crypto.randomUUID(), title: 'Question 1', maxMarks: 10, marks: 0, feedback: '' },
  { id: crypto.randomUUID(), title: 'Question 2', maxMarks: 10, marks: 0, feedback: '' },
  { id: crypto.randomUUID(), title: 'Question 3', maxMarks: 10, marks: 0, feedback: '' },
]
const emptyDraft = (): Draft => ({ student: '', roll: '', subject: '', exam: '', questions: initialQuestions() })
const draftKey = 'annotation-paper-review-draft-v1'

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function PaperReview({ onBack }: { onBack: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      const saved = localStorage.getItem(draftKey)
      if (saved) return { ...emptyDraft(), ...JSON.parse(saved) as Partial<Draft> }
    } catch { /* Start with a clean draft when browser storage is unavailable. */ }
    return emptyDraft()
  })
  const [files, setFiles] = useState<PaperFile[]>([])
  const [activeFileId, setActiveFileId] = useState<string | null>(null)
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved')
  const [message, setMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSaveState('saving')
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(draft))
        setSaveState('saved')
      } catch { setSaveState('error') }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [draft])

  useEffect(() => () => files.forEach((file) => URL.revokeObjectURL(file.url)), [files])

  const total = useMemo(() => draft.questions.reduce((sum, question) => sum + question.marks, 0), [draft.questions])
  const maximum = useMemo(() => draft.questions.reduce((sum, question) => sum + question.maxMarks, 0), [draft.questions])
  const activeFile = files.find((file) => file.id === activeFileId) ?? files[0] ?? null
  const activeQuestion = draft.questions.find((question) => question.id === activeQuestionId) ?? null

  function updateQuestion(id: string, patch: Partial<Question>) {
    setDraft((current) => ({ ...current, questions: current.questions.map((question) => question.id === id ? { ...question, ...patch } : question) }))
  }

  function addFiles(selected: FileList | null) {
    if (!selected) return
    const accepted = Array.from(selected).filter((file) => file.type === 'application/pdf' || file.type.startsWith('image/'))
    const next = accepted.map((file) => ({ id: crypto.randomUUID(), name: file.name, url: URL.createObjectURL(file), type: file.type }))
    setFiles((current) => [...current, ...next])
    if (next[0]) setActiveFileId(next[0].id)
    if (accepted.length !== selected.length) setMessage('Only PDF and image files are supported.')
    else if (next.length) setMessage(`Added ${next.length} answer-sheet file(s).`)
  }

  function exportEvaluation() {
    const payload = {
      exportedAt: new Date().toISOString(),
      student: draft.student,
      rollNumber: draft.roll,
      subject: draft.subject,
      examination: draft.exam,
      totalMarks: total,
      maximumMarks: maximum,
      percentage: maximum ? Number((total / maximum * 100).toFixed(2)) : 0,
      questions: draft.questions,
      sourceFiles: files.map(({ name, type }) => ({ name, type })),
      status: 'Draft - examiner review required',
    }
    download('paper-evaluation.json', JSON.stringify(payload, null, 2), 'application/json')
    const rows = [['Question', 'Maximum marks', 'Awarded marks', 'Feedback'], ...draft.questions.map((question) => [question.title, String(question.maxMarks), String(question.marks), question.feedback])]
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    download('paper-evaluation.csv', csv, 'text/csv;charset=utf-8')
    setMessage('Evaluation JSON and CSV reports exported.')
  }

  function resetDraft() {
    if (!window.confirm('Clear student details and marks for this draft?')) return
    setDraft(emptyDraft())
    setMessage('A fresh evaluation draft is ready.')
  }

  return (
    <main className="review-shell">
      <header className="review-topbar">
        <button className="review-back" onClick={onBack}>← <span>Annotation workspace</span></button>
        <div className="review-brand"><span className="review-brand-mark">A</span><span>Paper review <small>EXAMINER WORKSPACE</small></span></div>
        <div className="review-save"><span className={`review-save-dot ${saveState}`} />{saveState === 'saved' ? 'Draft saved' : saveState === 'saving' ? 'Saving draft…' : 'Save unavailable'}</div>
      </header>

      <div className="review-layout">
        <section className="review-main">
          <div className="review-heading">
            <div><p className="review-eyebrow">HANDWRITTEN ANSWER EVALUATION</p><h1>Review answer sheet</h1><p>Record marks and examiner feedback question by question.</p></div>
            <span className="review-draft-badge">DRAFT · NOT PUBLISHED</span>
          </div>

          <section className="review-card">
            <div className="review-card-heading"><div><h2>Student and examination</h2><p>Identify the script before entering marks.</p></div><span>01</span></div>
            <div className="review-fields">
              <label>Student name<input value={draft.student} onChange={(event) => setDraft((current) => ({ ...current, student: event.target.value }))} placeholder="Enter student name" /></label>
              <label>Roll / enrollment number<input value={draft.roll} onChange={(event) => setDraft((current) => ({ ...current, roll: event.target.value }))} placeholder="Enter roll number" /></label>
              <label>Subject<input value={draft.subject} onChange={(event) => setDraft((current) => ({ ...current, subject: event.target.value }))} placeholder="e.g. Mathematics" /></label>
              <label>Examination<input value={draft.exam} onChange={(event) => setDraft((current) => ({ ...current, exam: event.target.value }))} placeholder="e.g. Semester examination" /></label>
            </div>
          </section>

          <section className="review-card paper-card">
            <div className="review-card-heading"><div><h2>Answer sheet</h2><p>Upload a scanned PDF or page images. Files stay in this browser session.</p></div><span>02</span></div>
            <input ref={inputRef} className="review-hidden" type="file" accept="application/pdf,image/*" multiple onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} />
            <button className="review-upload" onClick={() => inputRef.current?.click()}><span className="review-upload-icon">↑</span><span><strong>Upload answer sheet</strong><small>PDF, JPG, PNG or WEBP · multiple files</small></span><span className="review-upload-cta">Browse files</span></button>
            {files.length > 0 && <div className="review-file-tabs">{files.map((file) => <button key={file.id} className={activeFile?.id === file.id ? 'active' : ''} onClick={() => setActiveFileId(file.id)}>{file.type === 'application/pdf' ? 'PDF' : 'IMG'} · {file.name}</button>)}</div>}
            <div className="review-preview">
              {activeFile ? activeFile.type === 'application/pdf' ? <iframe title={activeFile.name} src={activeFile.url} /> : <img src={activeFile.url} alt={activeFile.name} /> : <div className="review-preview-empty"><span>▧</span><strong>No answer sheet uploaded</strong><p>Upload a PDF or image to view the student's handwritten work here.</p></div>}
            </div>
          </section>

          <section className="review-card">
            <div className="review-card-heading"><div><h2>Question-wise evaluation</h2><p>Enter marks within each question's maximum and add constructive feedback.</p></div><span>03</span></div>
            <div className="question-list">
              {draft.questions.map((question, index) => <article className={activeQuestionId === question.id ? 'question-item active' : 'question-item'} key={question.id}>
                <button className="question-select" onClick={() => setActiveQuestionId(activeQuestionId === question.id ? null : question.id)}><span className="question-number">{String(index + 1).padStart(2, '0')}</span><span><strong>{question.title}</strong><small>{question.marks} / {question.maxMarks} marks awarded</small></span><span className="question-chevron">{activeQuestionId === question.id ? '−' : '+'}</span></button>
                <div className="question-edit">
                  <label>Question title<input value={question.title} onChange={(event) => updateQuestion(question.id, { title: event.target.value })} /></label>
                  <label>Maximum marks<input type="number" min="0" step="0.5" value={question.maxMarks} onChange={(event) => { const maxMarks = Math.max(0, Number(event.target.value) || 0); updateQuestion(question.id, { maxMarks, marks: Math.min(question.marks, maxMarks) }) }} /></label>
                  <label>Marks awarded<input type="number" min="0" max={question.maxMarks} step="0.5" value={question.marks} onChange={(event) => updateQuestion(question.id, { marks: Math.min(question.maxMarks, Math.max(0, Number(event.target.value) || 0)) })} /></label>
                  <label className="question-feedback">Examiner feedback<textarea value={question.feedback} onChange={(event) => updateQuestion(question.id, { feedback: event.target.value })} placeholder="Add feedback, strengths, or areas to improve…" rows={2} /></label>
                  <button className="question-remove" onClick={() => setDraft((current) => ({ ...current, questions: current.questions.filter((item) => item.id !== question.id) }))}>Remove question</button>
                </div>
              </article>)}
            </div>
            <button className="review-add-question" onClick={() => { const question = { id: crypto.randomUUID(), title: `Question ${draft.questions.length + 1}`, maxMarks: 10, marks: 0, feedback: '' }; setDraft((current) => ({ ...current, questions: [...current.questions, question] })); setActiveQuestionId(question.id) }}>＋ Add question</button>
          </section>
        </section>

        <aside className="review-summary">
          <div className="summary-sticky">
            <p className="review-eyebrow">EVALUATION SUMMARY</p>
            <h2>Marks overview</h2>
            <div className="review-total"><strong>{total}</strong><span>/ {maximum} marks</span></div>
            <div className="review-progress"><span style={{ width: `${maximum ? Math.min(100, total / maximum * 100) : 0}%` }} /></div>
            <div className="review-summary-row"><span>Questions</span><strong>{draft.questions.length}</strong></div>
            <div className="review-summary-row"><span>Marks awarded</span><strong>{total}</strong></div>
            <div className="review-summary-row"><span>Maximum marks</span><strong>{maximum}</strong></div>
            <div className="review-summary-row"><span>Percentage</span><strong>{maximum ? `${(total / maximum * 100).toFixed(1)}%` : '—'}</strong></div>
            <div className="review-summary-note">This is a working draft. Review every question and verify marks before any institutional result workflow.</div>
            <button className="review-export" onClick={exportEvaluation}>Export evaluation <span>↗</span></button>
            <button className="review-reset" onClick={resetDraft}>Clear draft</button>
          </div>
        </aside>
      </div>
      {message && <div className="review-toast" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss message">×</button></div>}
    </main>
  )
}
