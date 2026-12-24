import { useEffect, useMemo, useRef, useState } from 'react';
import { learningStages } from '../data.js';
import { examQuestionBank } from '../data/examQuestionBank.js';

const EXAM_LABELS = { kent: 'Kent Test practice', sutton: 'Sutton SET practice' };

function stableHash(value) {
  let hash=2166136261;
  for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
  return hash>>>0;
}
function buildPaper(year, exam, paperNumber) {
  const pool=examQuestionBank[year]||[];
  const selected=[];
  const orderedFor=(subject,filter=()=>true)=>(pool.filter(q=>q.subject===subject&&filter(q)).sort((a,b)=>stableHash(a.id+'-'+year+'-'+exam)-stableHash(b.id+'-'+year+'-'+exam)||a.id.localeCompare(b.id)));
  if(exam==='kent'){
    Object.entries({'Maths':5,'English':5,'Verbal reasoning':5,'Non-verbal reasoning':5}).forEach(([subject,count])=>{
      selected.push(...orderedFor(subject,q=>q.type!=='select-two').slice((paperNumber-1)*count,paperNumber*count));
    });
  } else {
    selected.push(...orderedFor('Maths').slice((paperNumber-1)*10,paperNumber*10));
    const english=orderedFor('English');
    const multi=english.filter(q=>q.type==='select-two');
    const single=english.filter(q=>q.type!=='select-two');
    selected.push(...single.slice((paperNumber-1)*8,paperNumber*8));
    selected.push(...multi.slice((paperNumber-1)*2,paperNumber*2));
  }
  return selected.map((q,index)=>{
    const optionOrder=q.options.map((option,optionIndex)=>({option,optionIndex,rank:stableHash(q.id+'-'+paperNumber+'-'+optionIndex)})).sort((a,b)=>a.rank-b.rank);
    const correctIndex=q.type==='select-two'?undefined:optionOrder.findIndex(x=>x.optionIndex===q.correctIndex);
    const correctIndices=q.type==='select-two'?q.correctIndices.map(original=>optionOrder.findIndex(x=>x.optionIndex===original)):undefined;
    return {...q,options:optionOrder.map(x=>x.option),correctIndex,correctIndices,id:q.id+'-paper'+paperNumber+'-q'+index,simpleExample:q.simpleExample||q.explanation};
  });
}
function MockSelection({ onStart, onResume, attempts, learnerYear, savedDraft }) {
  const [year, setYear] = useState(learnerYear>=6?'year6':learnerYear>=5?'year5':'year4');
  const [exam, setExam] = useState('kent');
  const [paperNumber, setPaperNumber] = useState(1);
  const paper = useMemo(() => buildPaper(year, exam, paperNumber), [year, exam, paperNumber]);
  const latest = [...attempts].filter(x=>x.exam===exam&&x.year===year).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
  return <section className="panel mock-selection">
    <h2>📝 Practice papers</h2>
    <p className="muted">Choose your current school year and exam. Choose a 20-question practice paper for your school year. The practice bank contains 320 question entries per school year (960 entries across Years 4–6), including year-adjusted Maths and reasoning practice and shared English skills practice. Questions are balanced across the selected exam’s subjects, and answer positions are mixed. These are focused practice sets, not full-length official exam simulations.</p>
    <h3>1. Current school year</h3>
    <div className="year-switch">{learningStages.map(stage=><button key={stage.id} className={year===stage.id?'active':''} onClick={()=>setYear(stage.id)}>{stage.label.split(' · ')[0]}<small>{stage.age}</small></button>)}</div>
    <h3>2. Choose your exam practice</h3>
    <div className="mock-exam-options">
      <button className={exam==='kent'?'selected':''} onClick={()=>setExam('kent')}><b>Kent Test</b><span>Maths · English · Verbal reasoning · Non-verbal reasoning</span></button>
      <button className={exam==='sutton'?'selected':''} onClick={()=>setExam('sutton')}><b>Sutton SET</b><span>Maths · English</span></button>
    </div>
    <div className="exam-format-guide">{exam==='kent'?<><b>Kent Test · official structure</b><ul><li><b>Paper 1:</b> English and Maths, about 1 hour in total. Each subject has a 5-minute practice exercise followed by a 25-minute test.</li><li><b>Paper 2:</b> Verbal and non-verbal reasoning, about 1 hour. Non-verbal reasoning is split into short separately timed sections.</li><li><b>Writing:</b> 40 minutes including 10 minutes planning. It is not marked as part of the test score but may be considered in a headteacher assessment.</li></ul><a href="https://www.kent.gov.uk/education-and-children/schools/school-places/kent-test/prepare-for-the-kent-test" target="_blank" rel="noreferrer">Kent County Council: prepare for the Kent Test ↗</a><p className="muted small">This is a 20-question mixed practice set, not a timed reproduction of the full Kent papers or the separate writing exercise.</p></>:<><b>Sutton SET · Stage 1 structure</b><ul><li>Two multiple-choice papers: Maths and English. Each is typically around 40–50 minutes.</li><li>The English sample format includes spelling, two reading texts and a comparison section. Some questions ask candidates to select TWO answers.</li><li>The real answer sheet uses five choices (A–E); there is no negative marking.</li></ul><a href="https://www.greenshawlearningtrust.co.uk/attachments/download.asp?file=4651&type=pdf" target="_blank" rel="noreferrer">Greenshaw Learning Trust: 2027 English sample guidance ↗</a><p className="muted small">This is a 20-question practice set with two select-two questions. It is not a full-length SET paper or a complete reproduction of every English marking rule.</p></>}</div><h3>3. Choose a paper</h3><div className="mock-paper-choices">{Array.from({length:10},(_,index)=>index+1).map(number=><button key={number} className={paperNumber===number?'selected':''} onClick={()=>setPaperNumber(number)}><b>Paper {number}</b><small>20 questions · Set {number}</small></button>)}</div>
    <div className="mock-paper-summary"><b>{EXAM_LABELS[exam]} · {learningStages.find(s=>s.id===year)?.label.split(' · ')[0]} · Paper {paperNumber}</b><div className="stats-grid"><div className="stat-card"><span>Questions</span><strong>{paper.length}</strong></div><div className="stat-card"><span>Topics covered</span><strong>{new Set(paper.map(q=>q.topicId)).size}</strong></div><div className="stat-card"><span>Subjects</span><strong>{new Set(paper.map(q=>q.subject)).size}</strong></div></div><p className="muted small">Twenty original questions balanced across {exam==='kent'?'four subject areas':'Maths and English'}. Sutton English includes two select-two questions. Each paper number has a separate question set. This is a practice set, not an official examination paper.</p>
      <button className="primary wide" onClick={()=>onStart({year,exam,paperNumber,questions:paper})}>Start 20-question practice set</button>
    </div>
    {savedDraft&&<div className="mock-latest"><b>In-progress practice set</b><p>{EXAM_LABELS[savedDraft.exam]} · {savedDraft.year.replace('year','Year ')} · Paper {savedDraft.paperNumber}</p><button className="primary" onClick={()=>onResume(savedDraft)}>Resume saved practice set</button></div>}
    {latest&&<div className="mock-latest"><b>Latest practice result</b><p>{latest.examLabel} · {latest.yearLabel} · Paper {latest.paperNumber} — {latest.score}/{latest.total} ({Math.round(latest.score/latest.total*100)}%)</p><small className="muted">{new Date(latest.date).toLocaleString()}</small></div>}
  </section>;
}

function MockPaper({ paper, onSubmit, onCancel, storageKey }) {
  const draft=useMemo(()=>{try{const value=JSON.parse(localStorage.getItem(storageKey)||'null');return value&&value.year===paper.year&&value.exam===paper.exam&&value.paperNumber===paper.paperNumber?value:null;}catch{return null;}},[storageKey,paper.year,paper.exam,paper.paperNumber]);
  const startedAt = useRef(draft?.startedAt||Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => setElapsed(Math.floor((Date.now()-startedAt.current)/1000)),1000); return () => window.clearInterval(timer); }, []);
  const [answers, setAnswers] = useState(draft?.answers||{});
  const [current, setCurrent] = useState(draft?.current||0);
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify({year:paper.year,exam:paper.exam,paperNumber:paper.paperNumber,startedAt:startedAt.current,answers,current}));}catch{}},[storageKey,paper.year,paper.exam,paper.paperNumber,answers,current]);
  const question = paper.questions[current];
  const answered = paper.questions.filter(q=>q.type==='select-two'?(answers[q.id]||[]).length===2:answers[q.id]!==undefined).length;
  const unanswered = paper.questions.length - answered;
  const choose = optionIndex => setAnswers(previous => {if(question.type!=='select-two')return {...previous,[question.id]:optionIndex};const current=previous[question.id]||[];const next=current.includes(optionIndex)?current.filter(x=>x!==optionIndex):current.length<2?[...current,optionIndex]:current;const updated={...previous};if(next.length)updated[question.id]=next;else delete updated[question.id];return updated;});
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
      selected: answers[q.id] === undefined || (Array.isArray(answers[q.id])&&!answers[q.id].length) ? null : Array.isArray(answers[q.id]) ? answers[q.id].map(i=>q.options[i]).join(', ') : q.options[answers[q.id]],
      correctAnswer: q.type==='select-two' ? q.correctIndices.map(i=>q.options[i]).join(', ') : q.options[q.correctIndex],
      correct: q.type==='select-two' ? JSON.stringify([...(answers[q.id]||[])].sort((a,b)=>a-b))===JSON.stringify([...q.correctIndices].sort((a,b)=>a-b)) : answers[q.id] === q.correctIndex,
      explanation: q.explanation,
      simpleExample: q.simpleExample,
      passage: q.passage,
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
    <div className="mock-paper-header"><div><span className="pill">{EXAM_LABELS[paper.exam]} · {paper.year.replace('year','Year ')} · Paper {paper.paperNumber}</span><h2>20-question practice paper</h2></div><button onClick={onCancel}>Save and exit</button></div>
    <div className="mock-progress"><div className="split"><b>Question {current+1} of {paper.questions.length}</b><span>{answered} answered · {unanswered} remaining · Time {Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}</span></div><div className="progress"><span style={{width:(answered/paper.questions.length*100)+'%'}}/></div></div>
    <div className="mock-question-nav" aria-label="Question navigation">{paper.questions.map((q,index)=><button key={q.id} aria-label={'Go to question '+(index+1)} className={(index===current?'current ':'')+((q.type==='select-two'?(answers[q.id]||[]).length===2:answers[q.id]!==undefined)?'answered':'')} onClick={()=>setCurrent(index)}>{index+1}</button>)}</div>
    <article className="mock-question-card"><div className="mock-question-meta"><span>{question.subject}</span><span>{question.topicTitle}</span></div>{question.passage&&<blockquote className="question-passage">{question.passage}</blockquote>}<h3>{current+1}. {question.question}</h3>{question.type==='select-two'&&<p className="muted small">Select TWO answers. Selected: {(answers[question.id]||[]).length}/2. You can change your choices before submitting.</p>}<div className="answers">{question.options.map((option,index)=>{const selected=question.type==='select-two'?(answers[question.id]||[]).includes(index):answers[question.id]===index;return <button key={index} className={selected?'chosen':''} aria-pressed={selected} onClick={()=>choose(index)}>{String.fromCharCode(65+index)}. {option}</button>;})}</div><p className="muted small mock-no-feedback">Your answers are saved on this device as you go. If you leave or refresh, reopen Practice to continue. Correct answers stay hidden until submission; no marks are deducted for incorrect answers.</p></article>
    <div className="mock-paper-actions"><button onClick={()=>setCurrent(value=>Math.max(0,value-1))} disabled={current===0}>← Previous</button>{current<paper.questions.length-1&&<button className="primary" onClick={()=>setCurrent(value=>Math.min(paper.questions.length-1,value+1))}>Next question →</button>}<button className="primary mock-submit" onClick={submit}>Submit answers</button></div>
    <button className="mock-exit-link" onClick={onCancel}>Save and exit practice</button>
  </section>;
}

function MockResults({ result, onBack }) {
  const bySubject=Object.entries(result.items.reduce((acc,item)=>{acc[item.subject]||={correct:0,total:0};acc[item.subject].total++;if(item.correct)acc[item.subject].correct++;return acc;},{})).map(([subject,v])=>({subject,...v,percentage:Math.round(v.correct/v.total*100)}));
  const percentage = Math.round(result.score / result.total * 100);
  const wrong = result.items.filter(item => !item.correct);
  return <section className="panel mock-results">
    <div className="mock-result-heading"><span className="pill">Paper submitted</span><h2>Your practice results</h2><p className="muted">{result.examLabel} · {result.yearLabel} · Paper {result.paperNumber} · {new Date(result.date).toLocaleString()}{result.durationSeconds?` · Time taken ${Math.floor(result.durationSeconds/60)}m ${result.durationSeconds%60}s`:''}</p></div>
    <div className="mock-score-panel"><strong>{result.score}/{result.total}</strong><span>{percentage}%</span><p>{percentage>=80?'Great work! Keep practising carefully.':percentage>=60?'Good effort. Review the explanations and try again.':'Every mistake is a chance to learn. Work through the examples below.'}</p></div>
    <div className="stats-grid"><div className="stat-card"><span>Correct</span><strong>{result.score}</strong></div><div className="stat-card"><span>To review</span><strong>{wrong.length}</strong></div><div className="stat-card"><span>Questions</span><strong>{result.total}</strong></div></div>
    <h3>Performance by subject</h3><div className="subject-result-grid">{bySubject.map(x=><div className="stat-card" key={x.subject}><span>{x.subject}</span><strong>{x.percentage}%</strong><small>{x.correct}/{x.total} correct</small></div>)}</div><h3>Review every answer</h3>
    <p className="muted small">Green means correct. For each answer to review, read the explanation and try the simple example.</p>
    {result.items.map((item,index)=><article className={'mock-review-item '+(item.correct?'correct':'incorrect')} key={item.id}>
      <div className="mock-review-title"><div><small className="muted">{item.subject} · {item.topicTitle}</small><b>{index+1}. {item.question}</b></div><span className={'mock-mark '+(item.correct?'correct':'incorrect')}>{item.correct?'Correct':'Review'}</span></div>
      {item.passage&&<blockquote className="question-passage">{item.passage}</blockquote>}<p><b>Your answer:</b> {item.selected??'Not answered'}</p><p><b>Correct answer:</b> {item.correctAnswer}</p>
      <p><b>Explanation:</b> {item.explanation}</p>
      {!item.correct&&<div className="mock-simple-example"><b>💡 Simple example</b><p>{item.simpleExample}</p></div>}
    </article>)}
    <button className="primary wide" onClick={onBack}>Back to practice papers</button>
  </section>;
}

export default function MockTests({ attempts = [], onSave, learnerYear = 4, learnerId }) {
  const storageKey='11plus-active-paper:'+(learnerId||'local');
  const [paper, setPaper] = useState(()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');return saved?.year&&saved?.exam&&saved?.paperNumber?{...saved,questions:buildPaper(saved.year,saved.exam,saved.paperNumber)}:null;}catch{return null;}});
  const [result, setResult] = useState(null);
  const [reviewSaved, setReviewSaved] = useState(null);
  const [savedDraft,setSavedDraft]=useState(null);
  const startPaper = selection => { try{localStorage.setItem(storageKey,JSON.stringify({...selection,startedAt:Date.now(),answers:{},current:0}));}catch{} setSavedDraft(null);setPaper(selection); setResult(null); setReviewSaved(null); };
  const resumePaper = selection => {setSavedDraft(null);setPaper(selection);};
  const cancelPaper = () => {setSavedDraft(paper);setPaper(null);};
  const completePaper = record => { try{localStorage.removeItem(storageKey);}catch{} setSavedDraft(null);onSave(record); setResult(record); setPaper(null); };
  if (result) return <MockResults result={result} onBack={()=>setResult(null)}/>;
  if (reviewSaved) return <MockResults result={reviewSaved} onBack={()=>setReviewSaved(null)}/>;
  if (paper) return <MockPaper paper={paper} onSubmit={completePaper} onCancel={cancelPaper} storageKey={storageKey}/>;
  return <><MockSelection onStart={startPaper} onResume={resumePaper} savedDraft={savedDraft} attempts={attempts} learnerYear={learnerYear}/>{attempts.length>0&&<section className="panel"><h3>Previous practice papers</h3>{[...attempts].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(item=><div className="topic-row split" key={item.id}><div><b>{item.examLabel} · {item.yearLabel} · Paper {item.paperNumber}</b><small className="muted"> {new Date(item.date).toLocaleDateString()}</small></div><div><b>{item.score}/{item.total} ({Math.round(item.score/item.total*100)}%)</b><button onClick={()=>setReviewSaved(item)}>Review answers</button></div></div>)}</section>}</>;
}
