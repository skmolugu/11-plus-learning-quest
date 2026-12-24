import { useState } from 'react';
import { topicLibrary } from '../data.js';
import ExamBadge from './ExamBadge.jsx';

function TopicLibrary(){
 const [categoryId,setCategoryId]=useState('maths');
 const [topicId,setTopicId]=useState(topicLibrary[0].topics[0].id);
 const [answers,setAnswers]=useState({});
 const [checked,setChecked]=useState(false);
 const category=topicLibrary.find(x=>x.id===categoryId)||topicLibrary[0];
 const topic=category.topics.find(x=>x.id===topicId)||category.topics[0];
 const score=topic.questions.filter((q,i)=>answers[i]===q[2]).length;
 const questFocus={
  maths:'Expect familiar KS2 maths skills applied in different contexts. Read the whole problem, estimate first and show a clear method.',
  english:'Practise completing sentences, spotting errors and answering questions about a passage. Use clues from the text to support your answer.',
  verbal:'Look carefully for word and letter relationships. Some Quest familiarisation questions may ask you to select more than one answer, so check the instruction.',
  nonverbal:'Compare shapes, positions, shading and rotations. Build confidence with short sets and check each instruction before answering.'
 }[category.id];
 const selectCategory=id=>{const next=topicLibrary.find(x=>x.id===id);setCategoryId(id);setTopicId(next.topics[0].id);setAnswers({});setChecked(false);};
 const selectTopic=id=>{setTopicId(id);setAnswers({});setChecked(false);};
 const choose=(i,j)=>{setAnswers(prev=>({...prev,[i]:j}));setChecked(false);};
 return <section className="panel topic-library">
  <h2>📚 Topic deep dive</h2>
  <p className="muted">Explore each subject in more detail. Choose a section, open a topic, learn the key ideas and practise with questions. The exam badges show where each topic is relevant.</p>
  <div className="exam-legend"><b>Exam guide</b><span className="exam-badge kent">K</span><span>Kent Test</span><span className="exam-badge sutton">S</span><span>Sutton SET</span><span className="muted small">A topic with both badges is useful for both exams.</span></div>
  <details className="quest-guide"><summary>🎯 Kent Test familiarisation (Quest)</summary>
   <p>The Kent Test uses English, Maths, Verbal Reasoning and Non-Verbal Reasoning. Its multiple-choice papers use a separate answer sheet (OMR). Some questions may ask for more than one answer, so always follow the instruction. There is also a 40-minute writing task (including planning); it is not marked but may be considered in a Headteacher Assessment referral.</p>
   <div className="quest-resource-links"><a href="https://www.questassessments.com/parent-guidance-consortium/the-kent-test" target="_blank" rel="noreferrer">Quest and Kent County Council: family guidance and free resources ↗</a><a href="https://cdn.prod.website-files.com/68a4809730149dee652714b3/6b105489a4deb8e22184d4ce_KCC%20familiarisation%20booklet.pdf" target="_blank" rel="noreferrer">Open the official Kent familiarisation booklet (PDF) ↗</a><a href="https://www.kent.gov.uk/education-and-children/schools/school-places/kent-test/prepare-for-the-kent-test" target="_blank" rel="noreferrer">Kent County Council: how to prepare ↗</a></div>
   <p className="muted small">Use these official examples to learn the format. The questions on this website are original practice, not copied official questions.</p>
  </details>
  <div className="kent-update"><b>📢 Kent Test update — Quest Assessments from 2027</b><p>Kent is changing test provider from GL Assessment to Quest, but Kent County Council says the purpose, structure and timing stay the same: English &amp; Maths, verbal &amp; non-verbal reasoning, plus a 40-minute writing task that is not marked but may be considered in a Headteacher Assessment. Question presentation may differ.</p><p><a href="https://www.questassessments.com/parent-guidance-consortium/the-kent-test" target="_blank" rel="noreferrer">Read the official Quest Kent Test guidance and familiarisation materials ↗</a></p></div>
  <div className="topic-category-switch" aria-label="Subject sections">{topicLibrary.map(section=><button key={section.id} className={categoryId===section.id?'active':''} onClick={()=>selectCategory(section.id)}>{section.label}<small>{section.topics.length} topics</small></button>)}</div>
  <div className="topic-library-layout">
   <nav className="topic-library-list" aria-label={category.label+' topics'}><h3>{category.label} topics</h3>{category.topics.map(item=><button key={item.id} className={topic.id===item.id?'selected':''} onClick={()=>selectTopic(item.id)}><b>{item.title}</b><span>{item.level}</span><span className="badge-row">{item.badges.map(tag=><ExamBadge key={tag} tag={tag}/>)}</span></button>)}</nav>
   <article className="topic-deep-content">
    <div className="topic-title-row"><div><span className="pill">{category.label} · {topic.level}</span><h3>{topic.title}</h3></div><div className="badge-row">{topic.badges.map(tag=><ExamBadge key={tag} tag={tag}/>)}</div></div>
    <p><b>What you will learn:</b> {topic.goal}</p>
    <div className="quest-focus"><b>Quest-style practice focus</b><p>{questFocus}</p></div>
    <div className="callout"><h4>📘 Deep dive</h4><p>{topic.learn}</p></div>
    <h4>Key ideas to remember</h4><ul className="key-points">{topic.keyPoints.map((point,i)=><li key={i}>{point}</li>)}</ul>
    <h4>Worked examples</h4>{topic.examples.map((example,i)=><div className="example" key={i}><b>Example {i+1}</b><br/>{example}</div>)}
    <div className="callout"><b>✏️ Try it yourself</b><p>{topic.tryit}</p></div>
    <h4>Practice questions</h4><p className="muted small">Choose an answer for every question, then check to see your score and explanations.</p>
    {topic.questions.map((q,i)=><div className="question" key={i}><b>{i+1}. {q[0]}</b><div className="answers">{q[1].map((option,j)=><button key={j} className={answers[i]===j?'chosen':''} onClick={()=>choose(i,j)}>{String.fromCharCode(65+j)}. {option}</button>)}</div>{checked&&<div className={'feedback '+(answers[i]===q[2]?'':'wrong')}><b>{answers[i]===q[2]?'✓ Correct':'Review this one'}</b><p>{q[3]}</p></div>}</div>)}
    <div className="activity-actions"><button className="primary" onClick={()=>setChecked(true)} disabled={Object.keys(answers).length!==topic.questions.length}>Check answers</button><button onClick={()=>{setAnswers({});setChecked(false);}}>Try again</button>{checked&&<b className="activity-score">Score: {score}/{topic.questions.length}</b>}</div>
   </article>
  </div>
  <p className="muted small">The questions and explanations are original learning practice, not official exam questions. Kent Test includes English, Maths, verbal and non-verbal reasoning; Sutton SET focuses on English and Maths. These topic quizzes are single-answer learning checks, not a full Quest-format mock; official questions may sometimes ask pupils to select more than one answer.</p>
 </section>;
}

export default TopicLibrary;
