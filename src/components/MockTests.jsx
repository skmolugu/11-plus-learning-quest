import { useEffect, useMemo, useRef, useState } from 'react';
import { learningStages } from '../data.js';
import { extendedQuestionBank } from '../data/extendedQuestions.js';

const YEAR_INDEX = { year4: 0, year5: 1, year6: 2 };
const EXAM_LABELS = { kent: 'Kent Test practice', sutton: 'Sutton SET practice' };

function buildPaper(year, exam, paperNumber) {
  const allowed = exam === 'sutton' ? ['Maths', 'English'] : ['Maths', 'English', 'Verbal reasoning', 'Non-verbal reasoning'];
  const pool = (extendedQuestionBank[year] || []).filter(q => allowed.includes(q.subject));
  const seed = (year === 'year4' ? 3 : year === 'year5' ? 7 : 11) + (exam === 'sutton' ? 17 : 0);
  const ordered = [...pool].sort((a,b) => {
    const ai = Number(a.id.split('-').pop()), bi = Number(b.id.split('-').pop());
    const ah = (ai * 37 + seed * 13 + a.subject.length * 11) % pool.length;
    const bh = (bi * 37 + seed * 13 + b.subject.length * 11) % pool.length;
    return ah - bh || a.id.localeCompare(b.id);
  });
  const start = (paperNumber - 1) * 10;
  return ordered.slice(start, start + 10).map((q,index) => ({
    ...q, id: q.id + '-paper' + paperNumber + '-q' + index,
    simpleExample: q.simpleExample || q.explanation
  }));
}
function MockSelection({ onStart, attempts }) {
  const [year, setYear] = useState('year4');
  const [exam, setExam] = useState('kent');
  const [paperNumber, setPaperNumber] = useState(1);
  const paper = useMemo(() => buildPaper(year, exam, paperNumber), [year, exam, paperNumber]);
  const latest = attempts[0];
  return <section className="panel mock-selection">
    <h2>📝 Mock tests</h2>
    <p className="muted">Choose your current school year and exam. Each paper contains 10 original questions. The ten papers use separate question sets for the selected year and exam; answers appear only after final submission. The expanded bank contains 510 original year-specific question variants across Years 4–6. You will see your score and explanations only after submitting the whole paper.</p>
    <h3>1. Current school year</h3>
    <div className="year-switch">{learningStages.map(stage=><button key={stage.id} className={year===stage.id?'active':''} onClick={()=>setYear(stage.id)}>{stage.label.split(' · ')[0]}<small>{stage.age}</small></button>)}</div>
    <h3>2. Choose your exam practice</h3>
    <div className="mock-exam-options">
      <button className={exam==='kent'?'selected':''} onClick={()=>setExam('kent')}><b>Kent Test</b><span>Maths · English · Verbal reasoning · Non-verbal reasoning</span></button>
      <button className={exam==='sutton'?'selected':''} onClick={()=>setExam('sutton')}><b>Sutton SET</b><span>Maths · English</span></button>
    </div>
    <h3>3. Choose a paper</h3><div className="mock-paper-choices">{Array.from({length:10},(_,index)=>index+1).map(number=><button key={number} className={paperNumber===number?'selected':''} onClick={()=>setPaperNumber(number)}><b>Paper {number}</b><small>Practice set {number}</small></button>)}</div>
    <div className="mock-paper-summary"><b>{EXAM_LABELS[exam]} · {learningStages.find(s=>s.id===year)?.label.split(' · ')[0]} · Paper {paperNumber}</b><div className="stats-grid"><div className="stat-card"><span>Questions</span><strong>{paper.length}</strong></div><div className="stat-card"><span>Topics covered</span><strong>{new Set(paper.map(q=>q.topicId)).size}</strong></div><div className="stat-card"><span>Subjects</span><strong>{new Set(paper.map(q=>q.subject)).size}</strong></div></div><p className="muted small">Ten unique questions from an expanded original, year-specific question bank. Each paper in this series has its own set. These are practice papers, not official examination papers. {exam==='kent'?"This is a learning practice set, not a full Kent paper: it does not reproduce the live answer-sheet process or the separate writing task.":''}</p>
      <button className="primary wide" onClick={()=>onStart({year,exam,paperNumber,questions:paper})}>Start mock paper</button>
    </div>
    {latest&&<div className="mock-latest"><b>Latest mock result</b><p>{latest.examLabel} · {latest.yearLabel} · Paper {latest.paperNumber} — {latest.score}/{latest.total} ({Math.round(latest.score/latest.total*100)}%)</p><small className="muted">{new Date(latest.date).toLocaleString()}</small></div>}
  </section>;
}

function MockPaper({ paper, onSubmit, onCancel }) {
  const startedAt = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => setElapsed(Math.floor((Date.now()-startedAt.current)/1000)),1000); return () => window.clearInterval(timer); }, []);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const question = paper.questions[current];
  const answered = Object.keys(answers).length;
  const unanswered = paper.questions.length - answered;
  const choose = optionIndex => setAnswers(previous => ({ ...previous, [question.id]: optionIndex }));
  const submit = () => {
    const message = unanswered
      ? 'You have ' + unanswered + ' unanswered question(s). Submit anyway? You cannot change answers afterwards.'
      : 'Submit your paper now? You cannot change answers afterwards.';
    if (!window.confirm(message)) return;
    const items = paper.questions.map(q => ({
      id: q.id,
      subject: q.subject,
      topicTitle: q.topicTitle,
      question: q.question,
      selected: answers[q.id] === undefined ? null : q.options[answers[q.id]],
      correctAnswer: q.options[q.correctIndex],
      correct: answers[q.id] === q.correctIndex,
      explanation: q.explanation,
      simpleExample: q.simpleExample,
    }));
    const score = items.filter(item => item.correct).length;
    onSubmit({
      id: 'mock-' + Date.now(),
      mode: 'Mock test',
      exam: paper.exam,
      examLabel: EXAM_LABELS[paper.exam],
      year: paper.year,
      yearLabel: paper.year.replace('year', 'Year '),
      paperNumber: paper.paperNumber,
      date: new Date().toISOString(),
      durationSeconds: Math.round((Date.now()-startedAt.current)/1000),
      score,
      total: items.length,
      items,
    });
  };
  return <section className="panel mock-paper">
    <div className="mock-paper-header"><div><span className="pill">{EXAM_LABELS[paper.exam]} · {paper.year.replace('year','Year ')} · Paper {paper.paperNumber}</span><h2>Mock paper</h2></div><button onClick={onCancel}>Exit paper</button></div>
    <div className="mock-progress"><div className="split"><b>Question {current+1} of {paper.questions.length}</b><span>{answered} answered · {unanswered} remaining · Time {Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}</span></div><div className="progress"><span style={{width:(answered/paper.questions.length*100)+'%'}}/></div></div>
    <div className="mock-question-nav" aria-label="Question navigation">{paper.questions.map((q,index)=><button key={q.id} aria-label={'Go to question '+(index+1)} className={(index===current?'current ':'')+(answers[q.id]!==undefined?'answered':'')} onClick={()=>setCurrent(index)}>{index+1}</button>)}</div>
    <article className="mock-question-card"><div className="mock-question-meta"><span>{question.subject}</span><span>{question.topicTitle}</span></div><h3>{current+1}. {question.question}</h3><div className="answers">{question.options.map((option,index)=><button key={index} className={answers[question.id]===index?'chosen':''} aria-pressed={answers[question.id]===index} onClick={()=>choose(index)}>{String.fromCharCode(65+index)}. {option}</button>)}</div><p className="muted small mock-no-feedback">Your answer is saved as you go. Correct answers and explanations are hidden until you submit the complete paper.</p></article>
    <div className="mock-paper-actions"><button onClick={()=>setCurrent(value=>Math.max(0,value-1))} disabled={current===0}>← Previous</button>{current<paper.questions.length-1&&<button className="primary" onClick={()=>setCurrent(value=>Math.min(paper.questions.length-1,value+1))}>Next question →</button>}<button className="primary mock-submit" onClick={submit}>Final submit</button></div>
    <button className="mock-exit-link" onClick={onCancel}>Save nothing and exit paper</button>
  </section>;
}

function MockResults({ result, onBack }) {
  const percentage = Math.round(result.score / result.total * 100);
  const wrong = result.items.filter(item => !item.correct);
  return <section className="panel mock-results">
    <div className="mock-result-heading"><span className="pill">Paper submitted</span><h2>Your mock test results</h2><p className="muted">{result.examLabel} · {result.yearLabel} · Paper {result.paperNumber} · {new Date(result.date).toLocaleString()}{result.durationSeconds?` · Time taken ${Math.floor(result.durationSeconds/60)}m ${result.durationSeconds%60}s`:''}</p></div>
    <div className="mock-score-panel"><strong>{result.score}/{result.total}</strong><span>{percentage}%</span><p>{percentage>=80?'Great work! Keep practising carefully.':percentage>=60?'Good effort. Review the explanations and try again.':'Every mistake is a chance to learn. Work through the examples below.'}</p></div>
    <div className="stats-grid"><div className="stat-card"><span>Correct</span><strong>{result.score}</strong></div><div className="stat-card"><span>To review</span><strong>{wrong.length}</strong></div><div className="stat-card"><span>Questions</span><strong>{result.total}</strong></div></div>
    <h3>Review every answer</h3>
    <p className="muted small">Green means correct. For each answer to review, read the explanation and try the simple example.</p>
    {result.items.map((item,index)=><article className={'mock-review-item '+(item.correct?'correct':'incorrect')} key={item.id}>
      <div className="mock-review-title"><div><small className="muted">{item.subject} · {item.topicTitle}</small><b>{index+1}. {item.question}</b></div><span className={'mock-mark '+(item.correct?'correct':'incorrect')}>{item.correct?'Correct':'Review'}</span></div>
      <p><b>Your answer:</b> {item.selected??'Not answered'}</p><p><b>Correct answer:</b> {item.correctAnswer}</p>
      <p><b>Explanation:</b> {item.explanation}</p>
      {!item.correct&&<div className="mock-simple-example"><b>💡 Simple example</b><p>{item.simpleExample}</p></div>}
    </article>)}
    <button className="primary wide" onClick={onBack}>Back to mock tests</button>
  </section>;
}

export default function MockTests({ attempts = [], onSave }) {
  const [paper, setPaper] = useState(null);
  const [result, setResult] = useState(null);
  const [reviewSaved, setReviewSaved] = useState(null);
  const startPaper = selection => { setPaper(selection); setResult(null); setReviewSaved(null); };
  const completePaper = record => { onSave(record); setResult(record); setPaper(null); };
  if (result) return <MockResults result={result} onBack={()=>setResult(null)}/>;
  if (reviewSaved) return <MockResults result={reviewSaved} onBack={()=>setReviewSaved(null)}/>;
  if (paper) return <MockPaper paper={paper} onSubmit={completePaper} onCancel={()=>setPaper(null)}/>;
  return <><MockSelection onStart={startPaper} attempts={attempts}/>{attempts.length>0&&<section className="panel"><h3>Previous mock papers</h3>{attempts.map(item=><div className="topic-row split" key={item.id}><div><b>{item.examLabel} · {item.yearLabel} · Paper {item.paperNumber}</b><small className="muted"> {new Date(item.date).toLocaleDateString()}</small></div><div><b>{item.score}/{item.total} ({Math.round(item.score/item.total*100)}%)</b><button onClick={()=>setReviewSaved(item)}>Review answers</button></div></div>)}</section>}</>;
}
