import React from 'react';
function ParentCorner({ state, learner, user, cloudBusy, message, restore, onUpdateState }) {
  const mocks=[...(state.mockAttempts||[])].filter(x=>x.total>0).sort((a,b)=>new Date(b.date)-new Date(a.date));
  const recent=mocks.slice(0,5);
  const answerStats=recent.flatMap(p=>p.items||[]);
  const attempted=answerStats.filter(x=>x.selected!==null&&x.selected!==undefined);
  const accuracy=attempted.length?attempted.filter(x=>x.correct).length/attempted.length*100:null;
  const completion=answerStats.length?attempted.length/answerStats.length*100:0;
  const examIndicator=exam=>{
    const papers=mocks.filter(p=>p.exam===exam).slice(0,5);
    const items=papers.flatMap(p=>p.items||[]);
    const answered=items.filter(x=>x.selected!==null&&x.selected!==undefined);
    const score=answered.length?answered.filter(x=>x.correct).length/answered.length*100:null;
    const stats={};
    answered.forEach(x=>{const key=x.topicTitle||x.subject||'Other';stats[key]||={correct:0,total:0};stats[key].total++;if(x.correct)stats[key].correct++;});
    const mastered=Object.values(stats).filter(x=>x.total>=3);
    const mastery=mastered.length?mastered.reduce((sum,x)=>sum+x.correct/x.total*100,0)/mastered.length:null;
    const done=items.length?answered.length/items.length*100:0;
    const ready=papers.length>=3&&answered.length>=30&&score!==null&&mastery!==null;
    const index=ready?Math.round(score*.65+mastery*.2+done*.15):null;
    return {exam,papers:papers.length,answered:answered.length,accuracy:score,mastery,completion:done,index,status:index===null?'More evidence needed':index>=80?'Strong practice performance':index>=65?'Developing well':index>=50?'Needs targeted practice':'Revisit key foundations'};
  };
  const examReadiness=[examIndicator('kent'),examIndicator('sutton')];
  const topicStats={};
  recent.forEach(p=>(p.items||[]).filter(x=>x.selected!==null&&x.selected!==undefined).forEach(x=>{const exam=p.exam||'practice',name=(x.topicTitle||x.subject||'Other').trim(),key=exam+'::'+name;topicStats[key]||={correct:0,total:0,subject:x.subject||'Practice',exam};topicStats[key].total++;if(x.correct)topicStats[key].correct++;}));
  const topicRows=Object.entries(topicStats).map(([key,v])=>({key,name:key.split('::')[1],exam:v.exam,subject:v.subject,score:Math.round(v.correct/v.total*100),total:v.total})).sort((a,b)=>a.score-b.score);
  const subjects={};
  recent.forEach(p=>(p.items||[]).forEach(x=>{if(!x.subject)return;const exam=p.exam||'practice',key=exam+'::'+x.subject;subjects[key]||={correct:0,total:0,exam,subject:x.subject};subjects[key].total++;if(x.correct)subjects[key].correct++;}));
  const rows=Object.entries(subjects).map(([key,v])=>({key,name:v.subject,exam:v.exam,score:Math.round(v.correct/v.total*100),total:v.total})).sort((a,b)=>a.score-b.score);
  const focus=rows.filter(x=>x.total>=10).slice(0,3);
  const topicFocus=topicRows.filter(x=>x.total>=5&&x.score<80).slice(0,5);
  const today=new Date();
  const weekStart=new Date(today); weekStart.setHours(0,0,0,0); weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));
  const localDateKey=date=>{const d=new Date(date);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const weekKey=localDateKey(weekStart);
  const inThisWeek=x=>new Date(x.date)>=weekStart;
  const weekAttempts=(state.attempts||[]).filter(inThisWeek);
  const weekMocks=mocks.filter(inThisWeek);
  const manualChecks=state.weeklyMissionChecks?.[weekKey]||{};
  const readingDays=Array.isArray(manualChecks.readingDays)?manualChecks.readingDays:[];
  const practiceDays=[...new Set([...weekAttempts,...weekMocks].map(x=>localDateKey(x.date)))];
  const missions=[
    {id:'sessions',title:'Practise on three different days',complete:practiceDays.length>=3,progress:Math.min(practiceDays.length,3)+' / 3 days'},
    {id:'mock',title:'Complete one 20-question practice paper',complete:weekMocks.length>=1,progress:weekMocks.length?'Completed':'Not yet completed'},
    {id:'reading',title:'Read for 15 minutes on three days',complete:readingDays.length>=3,progress:readingDays.length+' / 3 days'},
    {id:'explain',title:'Explain one tricky answer to a parent',complete:!!manualChecks.explain,progress:manualChecks.explain?'Completed':'Not yet completed'}
  ];
  const missionPoints=missions.filter(x=>x.complete).length*10+Math.min(practiceDays.length,5)*5+Math.min(weekMocks.length,2)*10;
  const updateMission=patch=>onUpdateState?.({...state,weeklyMissionChecks:{...(state.weeklyMissionChecks||{}),[weekKey]:{...manualChecks,...patch}}});
  const toggleReadingDay=day=>updateMission({readingDays:readingDays.includes(day)?readingDays.filter(x=>x!==day):[...readingDays,day]});
  const toggleExplain=()=>updateMission({explain:!manualChecks.explain});
  return <section className="parent-corner">
    <section className="panel"><h2>👨‍👩‍👦 Parent corner</h2><p className="muted">A learning indicator for Kent Test or Sutton SET preparation, not a prediction or guarantee of an exam outcome.</p>
      <div className="readiness-panel"><span className="muted small">Practice readiness by exam</span><div className="exam-readiness-grid">{examReadiness.map(item=><article className="exam-readiness-card" key={item.exam}><b>{item.exam==='kent'?'Kent Test':'Sutton SET'}</b><strong className="readiness-score">{item.index===null?'Building':item.index+'%'}</strong><span>{item.status}</span><small className="muted">{item.papers} recent papers · {item.answered} answers</small><div className="readiness-meter"><span style={{width:(item.index||0)+'%'}}/></div></article>)}</div><p className="muted small">Each indicator is calculated separately after at least three papers and 30 answered questions for that exam. It combines recent accuracy (65%), topic mastery (20%) and completion (15%). It is a learning measure, not a standardised score or pass prediction.</p><div className="stats-grid"><div className="stat-card"><span>Practice papers</span><strong>{mocks.length}</strong></div><div className="stat-card"><span>Recent accuracy</span><strong>{accuracy===null?'—':Math.round(accuracy)+'%'}</strong></div><div className="stat-card"><span>Completion</span><strong>{Math.round(completion)}%</strong></div></div></div>
      <h3>Subject strengths and focus areas</h3>{rows.length?<div className="topic-list">{rows.map(x=><div className="topic-row" key={x.key}><div className="split"><b>{x.exam==='kent'?'Kent':'Sutton'} · {x.name}</b><b>{x.score}%</b></div><div className="progress"><span style={{width:x.score+'%'}}/></div><small className="muted">{x.total} questions in recent papers</small></div>)}</div>:<p className="muted">Subject scores appear after the first mock paper.</p>}
      <h3>Topic-by-topic progress</h3>{topicRows.length?<div className="topic-list">{topicRows.map(x=><div className="topic-row" key={x.key}><div className="split"><b>{x.exam==='kent'?'Kent':'Sutton'} · {x.name}</b><b>{x.score}%</b></div><div className="progress"><span style={{width:x.score+'%'}}/></div><small className="muted">{x.subject} · {x.total} questions attempted</small></div>)}</div>:<p className="muted">Topic progress will appear as mock papers are completed.</p>}<h3>What to focus on next</h3>{topicFocus.length?<ul>{topicFocus.map(x=><li key={x.key}><b>{x.exam==='kent'?'Kent':'Sutton'} · {x.name} ({x.score}%)</b> — practise this topic on paper for 10–15 minutes, then try a fresh set of questions.</li>)}</ul>:focus.length?<ul>{focus.map(x=><li key={x.key}><b>{x.exam==='kent'?'Kent':'Sutton'} · {x.name} ({x.score}%)</b> — revisit this subject in two short sessions, then practise on paper and retest.</li>)}</ul>:<p className="muted">More evidence is needed before recommending a focus area. Aim for at least three attempts per topic; a single difficult paper should not define a topic as weak.</p>}
    </section>
    <section className="panel"><h2>🏅 Weekly learning missions</h2><p className="muted">Earn points for effort and consistency, not just getting answers right. Your checklist resets each Monday; saved results remain in your history.</p><div className="readiness-panel"><strong className="readiness-score">{missionPoints} pts</strong><span className="muted small">This week · {missions.filter(x=>x.complete).length} of {missions.length} missions complete</span></div><ul className="mission-list">{missions.map(m=><li key={m.id}><b>{m.title}</b> <small className="muted"> — {m.progress}</small></li>)}</ul><div className="reading-day-checks"><b>Reading days</b>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><label key={day}><input type="checkbox" checked={readingDays.includes(day)} onChange={()=>toggleReadingDay(day)}/>{day}</label>)}</div><label className="mission-explain"><input type="checkbox" checked={!!manualChecks.explain} onChange={toggleExplain}/> We talked through one tricky answer together</label></section>
    <section className="panel"><h2>📚 Paper-based practice (less screen time)</h2><p>Use mock results to choose one pencil-and-paper activity for 10–15 minutes. Avoid buying several books at once.</p>
      <div className="book-recommendation"><b>Bond 10 Minute Tests — Age 9–10</b><p>Short tests in English, Maths, Verbal and Non-verbal Reasoning, with explanations and a progress grid. A useful step when ready for Year 5-level work.</p><a href="https://www.bond11plus.co.uk/shop/product/bond-10-minute-tests-bundle-age-9-10" target="_blank" rel="noreferrer">View Bond workbook bundle</a></div>
      <div className="book-recommendation"><b>CGP 11+ GL Verbal Reasoning — Ages 10–11</b><p>Topic-by-topic practice and assessment tests with detailed answers; relevant to GL-style and Kent verbal reasoning. Save for later if the level is too advanced now.</p><a href="https://www.hive.co.uk/product/cgp-books/11-gl-verbal-reasoning-practice-book--assessment-tests---ages-10-11-with-online-edition/23592439" target="_blank" rel="noreferrer">View CGP workbook</a></div>
      <div className="book-recommendation"><b>Bond 11+ Assessment Practice Papers — Age 10–11+</b><p>Topic, mixed and full practice papers across four 11+ subjects. Better suited to later Year 5–6 preparation.</p><a href="https://www.brownsbfs.co.uk/Product/Bond-11/11-GL-Assessment-Practice-Papers-2026-for-Ages-10-11-Bond/9781382054058" target="_blank" rel="noreferrer">View Bond paper bundle</a></div>
      <h3>Suggested progression by school year</h3><ul><li><b>Year 4 — foundations:</b> about 70% learning and reading, 30% gentle practice. Keep sessions to 15–20 minutes.</li><li><b>Year 5 — exam skills:</b> about 40% learning and 60% practice. Introduce short timed sections only when accuracy is secure.</li><li><b>Year 6 — exam preparation:</b> about 20% targeted learning and 80% revision and timed practice, with full review after each paper.</li></ul><h3>A balanced weekly routine</h3><ul><li>3 days: 15–20 minutes of workbook practice or a printable worksheet.</li><li>Daily where possible: 15 minutes of enjoyable reading and a short conversation about the text.</li><li>1 day: a short reasoning lesson or topic deep dive.</li><li>Weekend: review mistakes together; rest if your child is tired.</li></ul>
      <p className="muted small">Age labels are guides. For a Year 4 learner, prioritise foundations and comfortable difficulty before age 10–11 books.</p>
    </section>
    <section className="panel"><div className="callout"><h3>☁️ Your account</h3><p>{cloudBusy?'Syncing progress…':message}</p><p className="small muted">Signed in as {user?.email}. Progress is linked to this parent account.</p></div><h3>Saving and backups</h3><p>Progress is saved on this device and synchronised to your private Supabase account while signed in.</p><h3>Restore a backup</h3><input type="file" accept="application/json" onChange={restore}/><p className="muted small">Restoring replaces the progress currently saved in this account.</p><h3>Study further</h3><ul><li><a href="https://www.kent.gov.uk/education-and-children/schools/school-places/kent-test" target="_blank" rel="noreferrer">Kent Test – official information</a></li><li><a href="https://www.sutton.gov.uk/schools-and-learning/school-admissions/apply-start-secondary-school/secondary-school-tests-assessments-and-supplementary-forms" target="_blank" rel="noreferrer">Sutton secondary school tests</a></li><li><a href="https://11plus.gl-assessment.co.uk/free-materials/" target="_blank" rel="noreferrer">GL Assessment free familiarisation materials</a></li></ul></section>
  </section>;
}
export default ParentCorner;
