import { useMemo, useState } from 'react';
import { days, learningActivities, learningStages, topicLibrary } from '../data.js';

const YEAR_INDEX = { year4: 0, year5: 1, year6: 2 };
const EXAM_LABELS = { kent: 'Kent Test practice', sutton: 'Sutton SET practice' };

function buildPaper(year, exam, paperNumber) {
  const badge = exam === 'kent' ? 'K' : 'S';
  const pool = [];
  const seen = new Set();
  const addQuestion = (question, meta) => {
    const text = question?.[0];
    if (!text || seen.has(text.trim().toLowerCase())) return;
    seen.add(text.trim().toLowerCase());
    pool.push({ id: meta.id, subject: meta.subject, topicId: meta.topicId, topicTitle: meta.topicTitle,
      question: text, options: question[1], correctIndex: question[2], explanation: question[3],
      simpleExample: meta.simpleExample || meta.learn || question[3] });
  };
  topicLibrary.forEach(section => {
    if (exam === 'sutton' && !['maths', 'english'].includes(section.id)) return;
    section.topics.forEach(topic => {
      if (!topic.badges.includes(badge)) return;
      topic.questions.forEach((q, index) => addQuestion(q, {
        id: topic.id + '-library-' + index, subject: section.label, topicId: topic.id, topicTitle: topic.title,
        simpleExample: topic.examples?.[index % (topic.examples.length || 1)] || topic.learn, learn: topic.learn
      }));
    });
  });
  (learningActivities[year] || []).forEach(activity => {
    if (exam === 'sutton' && !['Maths', 'English'].includes(activity.subject)) return;
    activity.questions.forEach((q, index) => addQuestion(q, {
      id: activity.id + '-' + index, subject: activity.subject, topicId: activity.id, topicTitle: activity.title,
      simpleExample: activity.examples?.[index % (activity.examples.length || 1)] || activity.learn, learn: activity.learn
    }));
  });
  days.forEach((day, dayIndex) => {
    if (exam === 'sutton' && !['Maths', 'English'].includes(day.subject)) return;
    if (exam === 'kent' && !['Maths', 'English', 'Verbal reasoning', 'Non-verbal reasoning'].includes(day.subject)) return;
    day.qs.forEach((q, index) => addQuestion(q, {
      id: 'weekly-' + dayIndex + '-' + index, subject: day.subject, topicId: 'weekly-' + dayIndex,
      topicTitle: day.title, simpleExample: day.examples?.[index % (day.examples.length || 1)] || day.learn, learn: day.learn
    }));
  });
  if (!pool.length) return [];
  const count = Math.min(10, pool.length);
  const seed = (paperNumber - 1) * 11 + YEAR_INDEX[year] * 17 + (exam === 'sutton' ? 23 : 0);
  const ordered = pool.map((question, index) => ({ question, key: (index * 37 + seed * 13) % pool.length }))
    .sort((x, y) => x.key - y.key).map(item => item.question);
  const startIndex = ((paperNumber - 1) * count + YEAR_INDEX[year] * 5) % ordered.length;
  return Array.from({ length: count }, (_, index) => {
    const question = ordered[(startIndex + index) % ordered.length];
    return { ...question, id: question.id + '-paper' + paperNumber + '-q' + index };
  });
}
function MockSelection({ onStart, attempts }) {
  const [year, setYear] = useState('year4');
  const [exam, setExam] = useState('kent');
  const [paperNumber, setPaperNumber] = useState(1);
  const paper = useMemo(() => buildPaper(year, exam, paperNumber), [year, exam, paperNumber]);
  const latest = attempts[0];
  return <section className="panel mock-selection">
    <h2>📝 Mock tests</h2>
    <p className="muted">Choose your current school year and exam. Each paper contains up to 10 distinct questions drawn from the year-specific lessons, topic library and weekly practice bank. Question selection changes between papers; answers appear only after final submission. You will see your score and explanations only after submitting the whole paper.</p>
    <h3>1. Current school year</h3>
    <div className="year-switch">{learningStages.map(stage=><button key={stage.id} className={year===stage.id?'active':''} onClick={()=>setYear(stage.id)}>{stage.label.split(' · ')[0]}<small>{stage.age}</small></button>)}</div>
    <h3>2. Choose your exam practice</h3>
    <div className="mock-exam-options">
      <button className={exam==='kent'?'selected':''} onClick={()=>setExam('kent')}><b>Kent Test</b><span>Maths · English · Verbal reasoning · Non-verbal reasoning</span></button>
      <button className={exam==='sutton'?'selected':''} onClick={()=>setExam('sutton')}><b>Sutton SET</b><span>Maths · English</span></button>
    </div>
    <h3>3. Choose a paper</h3><div className="mock-paper-choices">{Array.from({length:10},(_,index)=>index+1).map(number=><button key={number} className={paperNumber===number?'selected':''} onClick={()=>setPaperNumber(number)}><b>Paper {number}</b><small>Practice set {number}</small></button>)}</div>
    <div className="mock-paper-summary"><b>{EXAM_LABELS[exam]} · {learningStages.find(s=>s.id===year)?.label.split(' · ')[0]} · Paper {paperNumber}</b><div className="stats-grid"><div className="stat-card"><span>Questions</span><strong>{paper.length}</strong></div><div className="stat-card"><span>Topics covered</span><strong>{new Set(paper.map(q=>q.topicId)).size}</strong></div><div className="stat-card"><span>Subjects</span><strong>{new Set(paper.map(q=>q.subject)).size}</strong></div></div><p className="muted small">Up to ten unique questions selected from the app’s original, age-appropriate question bank. These are practice papers, not official examination papers. {exam==='kent'?"Kent's separate writing task and OMR answer sheet are not simulated in this multiple-choice paper.":''}</p>
      <button className="primary wide" onClick={()=>onStart({year,exam,paperNumber,questions:paper})}>Start mock paper</button>
    </div>
    {latest&&<div className="mock-latest"><b>Latest mock result</b><p>{latest.examLabel} · {latest.yearLabel} · Paper {latest.paperNumber} — {latest.score}/{latest.total} ({Math.round(latest.score/latest.total*100)}%)</p><small className="muted">{new Date(latest.date).toLocaleString()}</small></div>}
  </section>;
}

function MockPaper({ paper, onSubmit, onCancel }) {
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
      score,
      total: items.length,
      items,
    });
  };
  return <section className="panel mock-paper">
    <div className="mock-paper-header"><div><span className="pill">{EXAM_LABELS[paper.exam]} · {paper.year.replace('year','Year ')} · Paper {paper.paperNumber}</span><h2>Mock paper</h2></div><button onClick={onCancel}>Exit paper</button></div>
    <div className="mock-progress"><div className="split"><b>Question {current+1} of {paper.questions.length}</b><span>{answered} answered · {unanswered} remaining</span></div><div className="progress"><span style={{width:(answered/paper.questions.length*100)+'%'}}/></div></div>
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
    <div className="mock-result-heading"><span className="pill">Paper submitted</span><h2>Your mock test results</h2><p className="muted">{result.examLabel} · {result.yearLabel} · Paper {result.paperNumber} · {new Date(result.date).toLocaleString()}</p></div>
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
