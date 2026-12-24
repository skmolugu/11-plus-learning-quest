import { useMemo, useState } from 'react';
import { examQuestionBank } from '../data/examQuestionBank.js';

const readingPlan = [
  {week:'Week 1 · Read for facts',focus:'Find information stated directly.',task:'Read one page. Write down three facts and point to the sentence that proves each one.',talk:'Which words helped you find the answer?'},
  {week:'Week 2 · Make inferences',focus:'Use clues to work out what is not said directly.',task:'Choose a character. Find one action and one line of dialogue that reveal how the character feels.',talk:'What do you think the character feels? Which clue supports your idea?'},
  {week:'Week 3 · Vocabulary in context',focus:'Work out unfamiliar words from nearby clues.',task:'Choose five new words. Guess each meaning before checking a dictionary; write a synonym and your own sentence.',talk:'What clue in the sentence helped you?'},
  {week:'Week 4 · Summarise',focus:'Separate the main idea from small details.',task:'Retell a page in three sentences. Keep the important events and leave out minor details.',talk:'If you could keep only one sentence, which would it be?'},
  {week:'Week 5 · Explain the writer',focus:'Notice word choices, mood and viewpoint.',task:'Find two descriptive words. Explain what picture or feeling each word creates.',talk:'How would the passage feel if the writer chose a different word?'},
  {week:'Week 6 · Compare texts',focus:'Compare ideas, facts and viewpoints.',task:'Read two short pieces about the same subject. Write one similarity and two differences.',talk:'Which text gives stronger evidence for its point, and why?'}
];
const stableHash = value => {let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}return hash>>>0;};
const kentWritingPrompts = ['A mysterious package arrives at your door. Describe what happens next.','You discover a hidden garden that nobody else can see. What do you find there?','Write a story that begins: “The lights suddenly went out.”'];
const suttonPassage = 'TEXT A — THE COMMUNITY GARDEN\nThe community garden opens at eight each morning. Volunteers grow vegetables in raised beds and use compost made from food scraps. A small shelter gives visitors somewhere quiet to sit. On Saturdays, families can help water the plants.\n\nTEXT B — THE RIVERSIDE TRAIL\nThe riverside trail opens at seven each morning. Walkers and cyclists share the wide path. Small signs help visitors identify birds near the water. There are benches along the route, and a volunteer group collects litter every Sunday.';
const reasoningTips = [
  {title:'1. Say the rule out loud',example:'4, 8, 12, 16 → add 4 each time → 20.',try:'Try: 7, 12, 17, 22, ___.',answer:'27. Add 5 each time.'},
  {title:'2. Check every feature',example:'For a shape pattern, check sides, shading, size and direction separately.',try:'A shape turns 90° clockwise each step: up, right, down, ___.',answer:'Left. Keep turning clockwise by a quarter-turn.'},
  {title:'3. Prove word links',example:'Puppy : dog = kitten : cat. Both pairs mean young animal : adult animal.',try:'Bird : nest = bee : ___.',answer:'Hive. Both pairs connect an animal with its home.'}
];

export default function StudyStudio({ attempts = [], learnerYear = 4 }) {
 const [year,setYear]=useState(learnerYear>=6?'year6':learnerYear>=5?'year5':'year4'),[exam,setExam]=useState('kent'),[subject,setSubject]=useState('Maths');
 const [showAnswers,setShowAnswers]=useState(false),[writingPrompt,setWritingPrompt]=useState(0),[focusTopic,setFocusTopic]=useState('all');
 const pool=useMemo(()=> (examQuestionBank[year]||[]).filter(q=>(exam==='kent'||['Maths','English'].includes(q.subject))&&q.subject===subject),[year,exam,subject]);
 const topicChoices=[...new Set(pool.map(q=>q.topicTitle))];
 const weakTopics=useMemo(()=>{const stats={};[...attempts].filter(p=>p.year===year&&p.exam===exam).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5).forEach(p=>(p.items||[]).forEach(x=>{if(!x.topicTitle||!x.subject)return;const k=x.topicTitle;stats[k]||={correct:0,total:0};stats[k].total++;if(x.correct)stats[k].correct++;}));return Object.entries(stats).filter(([,v])=>v.total>=3&&v.correct/v.total<.8).map(([name])=>name);},[attempts,year,exam]);
 const questions=useMemo(()=>{const selected=focusTopic==='all'?pool:pool.filter(q=>q.topicTitle===focusTopic);return selected.slice(0,10).map(q=>{const order=q.options.map((option,optionIndex)=>({option,optionIndex,rank:stableHash(q.id+'-worksheet-'+optionIndex)})).sort((a,b)=>a.rank-b.rank);return {...q,options:order.map(x=>x.option),correctIndex:q.type==='select-two'?undefined:order.findIndex(x=>x.optionIndex===q.correctIndex),correctIndices:q.type==='select-two'?q.correctIndices.map(i=>order.findIndex(x=>x.optionIndex===i)):undefined};});},[pool,focusTopic]);
 const subjects=exam==='kent'?['Maths','English','Verbal reasoning','Non-verbal reasoning']:['Maths','English'];
 return <section className="panel study-studio">
  <h2>📖 Reading and reasoning studio</h2>
  <p className="muted">Short, practical activities to build the skills behind exam questions. Use a paper book for reading whenever possible.</p>
  <h3>Six-week reading programme</h3>
  <div className="reading-plan">{readingPlan.map(item=><details className="reading-week" key={item.week}><summary><b>{item.week}</b><span>{item.focus}</span></summary><p><b>At home:</b> {item.task}</p><p><b>Talk about it:</b> {item.talk}</p></details>)}</div>
  <h3>Reasoning workout</h3>
  <div className="reasoning-cards">{reasoningTips.map((tip,i)=><article className="reasoning-card" key={tip.title}><b>{tip.title}</b><p>{tip.example}</p><p><b>Try it:</b> {tip.try}</p><details><summary>Show explanation</summary><p>{tip.answer}</p></details></article>)}</div>
  {exam==='kent'?<section className="exam-extension"><h3>✍️ Kent-style writing practice</h3><p>Practise planning and organising a short piece of writing. This is an optional learning activity, not a scored multiple-choice question.</p><label>Choose a prompt<select value={writingPrompt} onChange={e=>setWritingPrompt(Number(e.target.value))}>{kentWritingPrompts.map((p,i)=><option value={i} key={p}>Prompt {i+1}</option>)}</select></label><div className="writing-prompt"><b>{kentWritingPrompts[writingPrompt]}</b><p>Plan: opening · describe the setting · build an interesting event · finish clearly.</p><p>Practise the full 40-minute task: spend about 10 minutes planning, then write and review. Check paragraphing, punctuation, spelling and precise vocabulary.</p></div></section>:<section className="exam-extension"><h3>📚 Sutton-style reading and text comparison</h3><blockquote className="question-passage">{suttonPassage}</blockquote><ol><li>Which TWO details are specific to Text A?</li><li>Which TWO activities are carried out by volunteers?</li><li>Give one similarity and one difference between the writers’ descriptions.</li></ol><p className="muted small">Underline evidence in both texts before choosing an answer. The worksheet bank also includes select-two questions.</p></section>}
  <h3>Printable practice worksheet</h3>
  <p className="muted">Choose a subject and topic to print up to ten original questions with a separate answer key. Topics marked ★ are currently weaker in recent mock results, where enough attempts are available.</p>
  <div className="worksheet-controls">
   <label>School year<select value={year} onChange={e=>{setYear(e.target.value);setFocusTopic('all');}}><option value="year4">Year 4</option><option value="year5">Year 5</option><option value="year6">Year 6</option></select></label>
   <label>Exam practice<select value={exam} onChange={e=>{setExam(e.target.value);setSubject('Maths');setFocusTopic('all');}}><option value="kent">Kent</option><option value="sutton">Sutton</option></select></label>
   <label>Subject<select value={subject} onChange={e=>{setSubject(e.target.value);setFocusTopic('all');}}>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Topic focus<select value={focusTopic} onChange={e=>setFocusTopic(e.target.value)}><option value="all">All topics</option>{topicChoices.map(t=><option key={t} value={t}>{weakTopics.includes(t)?'★ Needs practice · ':''}{t}</option>)}</select></label>
  </div>
  {questions.length?<><div id="worksheet-print" className="worksheet-paper">
    <div className="worksheet-heading"><h2>11+ Learning Quest · Practice worksheet</h2><p>{year.replace('year','Year ')} · {exam==='kent'?'Kent Test practice':'Sutton SET practice'} · {subject}</p><p>Name: __________________________ Date: ______________</p><p>Instructions: Choose the best answer unless a question says SELECT TWO. Show your working on the page.</p></div>
    {questions.map((q,i)=><article className="worksheet-question" key={q.id}>{q.passage&&<blockquote className="question-passage">{q.passage}</blockquote>}<b>{i+1}. {q.question}</b>{q.type==='select-two'&&<small> Select TWO answers.</small>}<ol type="A">{q.options.map((option,j)=><li key={j}>{option}</li>)}</ol><div className="working-lines">Working: __________________________________________________________</div></article>)}
    <div className="worksheet-answer-key"><h3>Answer key — parent copy</h3>{questions.map((q,i)=><p key={q.id}><b>{i+1}. {q.type==='select-two'?q.correctIndices.map(index=>String.fromCharCode(65+index)).join(' and '):String.fromCharCode(65+q.correctIndex)}.</b> {q.type==='select-two'?q.correctIndices.map(index=>q.options[index]).join(' / '):q.options[q.correctIndex]} — {q.explanation}</p>)}</div>
   </div><div className="worksheet-actions"><button className="primary" onClick={()=>window.print()}>Print worksheet and answer key</button><button onClick={()=>setShowAnswers(v=>!v)}>{showAnswers?'Hide':'Show'} answer key on screen</button></div>{showAnswers&&<ol className="worksheet-screen-answers">{questions.map(q=><li key={q.id}><b>{q.type==='select-two'?q.correctIndices.map(index=>q.options[index]).join(' / '):q.options[q.correctIndex]}</b> — {q.explanation}</li>)}</ol>}</>:<p>No questions are available for this selection.</p>}
  <p className="muted small">All questions in this worksheet are original practice material, not official or copied exam questions.</p>
 </section>;
}
