import { useState } from 'react';
import { learningStages, learningActivities } from '../data.js';

function YearPathway(){
 const [year,setYear]=useState('year4');
 const [lessonId,setLessonId]=useState(learningActivities.year4[0].id);
 const [answers,setAnswers]=useState({});
 const [checked,setChecked]=useState(false);
 const stage=learningStages.find(x=>x.id===year);
 const lessons=learningActivities[year];
 const lesson=lessons.find(x=>x.id===lessonId)||lessons[0];
 const selectYear=id=>{setYear(id);setLessonId(learningActivities[id][0].id);setAnswers({});setChecked(false);};
 const choose=(index,value)=>{setAnswers(prev=>({...prev,[index]:value}));setChecked(false);};
 const score=lesson.questions.filter((q,i)=>answers[i]===q[2]).length;
 return <section className="panel"><h2>🎯 Your 11+ learning pathway</h2><p className="muted">Choose the school year to explore short lessons and original practice questions. Start with understanding, then build confidence before adding speed.</p><div className="year-switch">{learningStages.map(s=><button key={s.id} className={year===s.id?'active':''} onClick={()=>selectYear(s.id)}>{s.label.split(' · ')[0]}<small>{s.age}</small></button>)}</div><div className="callout"><b>{stage.label}</b><p>{stage.description}</p><p className="small"><b>Suggested routine:</b> {stage.practice}</p></div><div className="activity-layout"><nav className="activity-list" aria-label="Lessons">{lessons.map(l=><button key={l.id} className={lesson.id===l.id?'selected':''} onClick={()=>{setLessonId(l.id);setAnswers({});setChecked(false);}}><b>{l.subject}</b><span>{l.title}</span></button>)}</nav><article className="activity-content"><span className="pill">{lesson.subject} · {stage.age}</span><h3>{lesson.title}</h3><p><b>Today's goal:</b> {lesson.goal}</p><div className="callout"><b>Learn this</b><p>{lesson.learn}</p></div><h4>Worked examples</h4>{lesson.examples.map((e,i)=><div className="example" key={i}><b>Example {i+1}</b><br/>{e}</div>)}<div className="callout"><b>Your turn</b><p>{lesson.tryit}</p></div><h4>Practice questions</h4><p className="muted small">Choose an answer for each question, then check your answers to see explanations.</p>{lesson.questions.map((q,i)=><div className="question" key={i}><b>{i+1}. {q[0]}</b><div className="answers">{q[1].map((option,j)=><button key={j} className={answers[i]===j?'chosen':''} onClick={()=>choose(i,j)}>{String.fromCharCode(65+j)}. {option}</button>)}</div>{checked&&<div className={'feedback '+(answers[i]===q[2]?'':'wrong')}><b>{answers[i]===q[2]?'✓ Correct':'Review this one'}</b><p>{q[3]}</p></div>}</div>)}<div className="activity-actions"><button className="primary" onClick={()=>setChecked(true)} disabled={Object.keys(answers).length!==lesson.questions.length}>Check answers</button><button onClick={()=>{setAnswers({});setChecked(false);}}>Try again</button>{checked&&<b className="activity-score">Score: {score}/{lesson.questions.length}</b>}</div></article></div><p className="muted small">These are original practice activities designed for learning. They are not official Kent Test or Sutton SET papers.</p></section>;
}


export default YearPathway;
