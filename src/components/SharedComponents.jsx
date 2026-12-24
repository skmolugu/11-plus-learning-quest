import { useEffect, useState } from 'react';
import { days } from '../data.js';

function Stat({label,value}){return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>}
function ProgressBar({value}){return <div className="progress"><span style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div>}
function DayGrid({stats,activeDay,openDay}){return <div className="day-grid">{days.map((d,i)=><button key={d.day} className={'day-card '+(activeDay===i?'selected':'')} onClick={()=>openDay(i)}><b>{d.day}</b><span>{d.subject}</span><small>{stats[i].completed?'✓ Completed · ':''}{stats[i].hasScore?stats[i].accuracy+'% accuracy':'Not tested'}</small></button>)}</div>}
function Lesson({day,answers,choose,finishTest,testMessage,retestQuestions,retestAnswers,finishRetest,retestSaved}) {
  const [showTest,setShowTest]=useState(false);
  useEffect(()=>setShowTest(false),[day]);
  const renderQuestion=(q,i,chosen,mode)=><div className="question" key={i}><b>{i+1}. {q[0]}</b><div className="answers">{q[1].map((a,j)=><button key={j} className={chosen[i]===j?'chosen':''} onClick={()=>choose(i,j,mode)}>{String.fromCharCode(65+j)}. {a}</button>)}</div>{chosen[i]!==undefined&&<div className={'feedback '+(chosen[i]===q[2]?'':'wrong')}><b>{chosen[i]===q[2]?'✓ That’s right!':'Let’s learn from this one.'}</b>{q[3]}</div>}</div>;
  return <><section className="panel"><span className="pill">{day.day} · {day.subject} · {day.time}</span><h2 className="lesson-title">{day.title}</h2><p><b>Today’s goal:</b> {day.goal}</p><div className="callout"><h3>📘 Learn this</h3><p>{day.learn}</p></div><h3>Worked examples</h3>{day.examples.map((x,i)=><div className="example" key={i}><b>Example {i+1}</b><br/>{x}</div>)}<div className="callout"><b>✏️ Your turn</b><p>{day.tryit}</p></div><button className="primary" onClick={()=>setShowTest(true)}>I’m ready – start the test</button></section>{showTest&&<section className="panel"><h2>🧠 {day.day} practice test</h2><p className="muted">Five questions. Choose an answer to see an explanation. Finish the test to save your score.</p>{day.qs.map((q,i)=>renderQuestion(q,i,answers,'main'))}<button className="primary" onClick={finishTest}>Finish and save my result</button>{testMessage&&<p className="status">{testMessage}</p>}</section>}{retestQuestions.length>0&&<section className="panel"><h2>🔁 Quick retest</h2><p className="muted">Try a fresh question on each skill you missed.</p>{retestQuestions.map((q,i)=>renderQuestion(q,i,retestAnswers,'retest'))}<button className="primary" onClick={finishRetest} disabled={retestSaved}>Save retest result</button>{retestSaved&&<p className="status">Retest saved.</p>}</section>}</>;
}


export { Stat, ProgressBar, DayGrid, Lesson };
