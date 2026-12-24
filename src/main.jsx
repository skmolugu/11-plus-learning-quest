import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { days, topicHelp, learningStages, learningActivities, topicLibrary } from './data';
import './style.css';

const SUPABASE_URL = 'https://evllsbnulolzgwfbeysj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Nky4lmncYSzc5s8HFKxfMQ_Y547U1Q0';
const APP_REDIRECT_URL = 'https://skmolugu.github.io/11-plus-learning-quest/';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const STORAGE_KEY = 'quest-v2';
const fresh = () => ({ attempts: [], sessions: [], weak: {}, completedDays: {} });

function readLocal() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || fresh(); }
  catch { return fresh(); }
}
function mondayOf(value) {
  const d = new Date(value); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay()+6)%7)); return d;
}
function weekLabel(value) {
  const start = mondayOf(value), end = new Date(start); end.setDate(end.getDate()+6);
  return start.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' – '+end.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
}
function topicStats(state, index, weekStart = null, weekEnd = null) {
  const day = days[index];
  const rows = state.attempts.filter(r => {
    const date = new Date(r.date);
    return r.day === day.day && r.mode === 'Practice test' && (!weekStart || date >= weekStart) && (!weekEnd || date < weekEnd);
  }).sort((a,b) => new Date(b.date) - new Date(a.date));
  const latest = rows[0] || null;
  const items = latest ? (latest.items || []).filter(x => x.selected !== null) : [];
  return { hasScore: items.length > 0, accuracy: items.length ? Math.round(items.filter(x=>x.correct).length/items.length*100) : 0, completed: !!latest && latest.total === day.qs.length, latest };
}
function App() {
  const [state,setState] = useState(readLocal);
  const [user,setUser] = useState(null);
  const [learner,setLearner] = useState(null);
  const [authReady,setAuthReady] = useState(false);
  const [screen,setScreen] = useState('welcome');
  const [authMode,setAuthMode] = useState('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [learnerName,setLearnerName] = useState('');
  const [message,setMessage] = useState('Please log in or create a parent account to open your learning space.');
  const [activeTab,setActiveTab] = useState('home');
  const [activeDay,setActiveDay] = useState(0);
  const [selectedWeekDate,setSelectedWeekDate] = useState(() => { const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); });
  const [answers,setAnswers] = useState({});
  const [retestQuestions,setRetestQuestions] = useState([]);
  const [retestAnswers,setRetestAnswers] = useState({});
  const [retestSaved,setRetestSaved] = useState(false);
  const [testMessage,setTestMessage] = useState('');
  const [cloudReady,setCloudReady] = useState(false);
  const [cloudBusy,setCloudBusy] = useState(false);

  const sync = async (nextState = state, account = user, child = learner) => {
    if (!cloudReady || !account || !child) return;
    setCloudBusy(true);
    const {error} = await supabase.from('learner_progress').upsert({
      learner_id: child.id, parent_id: account.id, state: nextState, updated_at: new Date().toISOString()
    }, {onConflict:'learner_id'});
    setCloudBusy(false);
    setMessage(error ? 'Cloud sync issue: '+error.message : '✓ Progress synced to your private cloud account.');
  };
  const updateState = next => {
    setState(next); localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
    if (cloudReady && user && learner) void sync(next,user,learner);
  };
  const connectSession = async session => {
    if (!session) { setUser(null);setLearner(null);setCloudReady(false);setScreen('welcome');return; }
    setUser(session.user);
    let {data:rows,error} = await supabase.from('learners').select('id,display_name').order('created_at').limit(1);
    if (error) throw error;
    let child = rows?.[0];
    if (!child) {
      const name = session.user.user_metadata?.learner_name || 'My learner';
      const result = await supabase.from('learners').insert({parent_id:session.user.id,display_name:name,school_year:4,target_exam:['Kent','Sutton']}).select('id,display_name').single();
      if (result.error) throw result.error; child = result.data;
    }
    setLearner(child);
    const loaded = await supabase.from('learner_progress').select('state').eq('learner_id',child.id).maybeSingle();
    if (loaded.error) throw loaded.error;
    const next = loaded.data?.state || readLocal();
    setState(next);localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
    setCloudReady(true);setScreen('app');
    if (!loaded.data?.state) {
      const migrated = await supabase.from('learner_progress').upsert({learner_id:child.id,parent_id:session.user.id,state:next,updated_at:new Date().toISOString()},{onConflict:'learner_id'});
      if (migrated.error) throw migrated.error;
      setMessage('✓ Signed in. Your existing progress on this device has been added to your cloud account.');
    } else setMessage('✓ Signed in as '+session.user.email+'. Your saved progress has been loaded.');
  };

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({data,error}) => {
      if (!alive) return;
      if (error) setMessage(error.message);
      try { await connectSession(data?.session); } catch(e) { if(alive) setMessage('Could not load your learner page: '+e.message); }
      if(alive) setAuthReady(true);
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => {
      if (!session) { setUser(null);setLearner(null);setCloudReady(false);setScreen('welcome'); }
      else if (authReady) void connectSession(session).catch(e=>setMessage(e.message));
    });
    return () => { alive=false;subscription.unsubscribe(); };
  }, []);

  const login = async () => {
    if (!email || !password) {setMessage('Enter your email address and password.');return;}
    setMessage('Signing in…');
    const {data,error} = await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error){setMessage(error.message);return;}
    try { await connectSession(data.session); } catch(e) {setMessage('Could not load your learner page: '+e.message);}
  };
  const signup = async () => {
    if (!email || password.length < 8) {setMessage('Enter a valid email and a password of at least 8 characters.');return;}
    setMessage('Creating your parent account…');
    const {data,error} = await supabase.auth.signUp({email:email.trim(),password,options:{data:{learner_name:learnerName.trim()||'My learner'},emailRedirectTo:APP_REDIRECT_URL}});
    if(error){setMessage(error.message);return;}
    if(data.session){try{await connectSession(data.session);}catch(e){setMessage(e.message);}}
    else setMessage('Account created. Please check your email and confirm your address. The link will bring you back here; then log in if needed.');
  };
  const logout = async () => {
    await supabase.auth.signOut();setUser(null);setLearner(null);setCloudReady(false);setScreen('welcome');setMessage('You have signed out.');
  };

  const openDay = index => {
    setActiveDay(index);setAnswers({});setRetestQuestions([]);setRetestAnswers({});setRetestSaved(false);setTestMessage('');setActiveTab('week');
  };
  const saveAttempt = (mode, questions, chosen) => {
    const items = questions.map((q,i)=>({question:q[0],topic:days[activeDay].subject,selected:chosen[i]===undefined?null:q[1][chosen[i]],correctAnswer:q[1][q[2]],correct:chosen[i]===q[2],explanation:q[3]}));
    const attempted=items.filter(x=>x.selected!==null);
    const score=attempted.filter(x=>x.correct).length;
    const record={id:Date.now()+'-'+mode,day:days[activeDay].day,mode,date:new Date().toISOString(),score,total:attempted.length,items};
    const next={...state,attempts:[record,...state.attempts].slice(0,500),weak:{...state.weak}};
    items.filter(x=>x.selected!==null&&!x.correct).forEach(x=>{const k=days[activeDay].subject+': '+x.question;next.weak[k]=(next.weak[k]||0)+1;});
    return {record,next};
  };
  const makeRetest = q => {
    const question=q[0];
    if(question.includes('1/2 or 1/4'))return ['Which is larger: 1/3 or 1/6?',['1/6','1/3','They are equal','1/9'],1,'For the same whole, one third is a larger share than one sixth.'];
    if(question.includes('7 × 8'))return ['What is 6 × 8?',['42','46','48','54'],2,'Six groups of eight make 48.'];
    if(question.includes('alphabet')||question.includes('letter comes next'))return ['What letter comes next: D, F, H, J, …?',['K','L','M','N'],1,'Move forward two letters each time: D, F, H, J, L.'];
    if(question.includes('sentence')||question.includes('punctuated'))return ['Which is a correctly punctuated question?',['what is your name.','What is your name?','What is your name.','what is your name?'],1,'Begin with a capital letter and finish a question with a question mark.'];
    if(question.includes('90°')||question.includes('turn'))return ['How many degrees are in a quarter-turn?',['45°','90°','180°','360°'],1,'A quarter of a full 360° turn is 90°.'];
    if(question.includes('hexagon'))return ['How many sides does a pentagon have?',['4','5','6','7'],1,'A pentagon has five sides.'];
    if(question.includes('£')||question.includes('boxes')||question.includes('pencils'))return ['Four packs contain 5 cards each. How many cards are there?',['9','15','20','25'],2,'Four equal groups of five: 4 × 5 = 20.'];
    if(question.includes('numerator')||question.includes('fraction'))return ['In 5/8, what is the denominator?',['5','8','13','3'],1,'The denominator is the bottom number. It tells how many equal parts make the whole.'];
    return ['A pattern goes 5, 10, 15, 20, … What comes next?',['22','24','25','30'],2,'The sequence adds 5 each time, so 20 + 5 = 25.'];
  };
  const finishTest = () => {
    if(!Object.keys(answers).length){setTestMessage('Choose at least one answer before finishing.');return;}
    const {record,next}=saveAttempt('Practice test',days[activeDay].qs,answers);
    updateState({...next,completedDays:{...next.completedDays,[days[activeDay].day]:Object.keys(answers).length===days[activeDay].qs.length}});
    const wrong=days[activeDay].qs.filter((q,i)=>answers[i]!==undefined&&answers[i]!==q[2]);
    setTestMessage('Saved! You scored '+record.score+'/'+record.total+'. '+(record.score===record.total?'Excellent work!':'Read the explanations, then try the quick retest.'));
    setRetestQuestions(wrong.map(makeRetest));setRetestAnswers({});setRetestSaved(false);
  };
  const finishRetest = () => {
    if(!retestQuestions.length||retestSaved)return;
    const {record,next}=saveAttempt('Quick retest',retestQuestions,retestAnswers);
    updateState(next);setRetestSaved(true);setTestMessage('Retest saved: '+record.score+'/'+record.total+' correct.');
  };
  const latestTest = state.attempts
    .filter(r => r.mode === 'Practice test' && r.total > 0)
    .sort((a,b) => new Date(b.date) - new Date(a.date))[0] || null;
  const total=state.attempts.reduce((n,r)=>n+r.total,0);
  const correct=state.attempts.reduce((n,r)=>n+r.score,0);
  const stats=days.map((d,i)=>topicStats(state,i));
  const accountCreated = user?.created_at ? new Date(user.created_at) : new Date();
  const accountStartDate = new Date(accountCreated.getFullYear(),accountCreated.getMonth(),accountCreated.getDate());
  const accountStartInput = new Date(accountStartDate.getTime()-accountStartDate.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const selectedDate = new Date(selectedWeekDate+'T12:00:00');
  const selectedWeekStart = mondayOf(selectedDate);
  const selectedWeekEnd = new Date(selectedWeekStart); selectedWeekEnd.setDate(selectedWeekEnd.getDate()+7);
  const weekStats=days.map((d,i)=>topicStats(state,i,selectedWeekStart,selectedWeekEnd));
  const done=weekStats.filter(x=>x.completed).length;
  const scored=weekStats.filter(x=>x.hasScore).length;

  const recommendations=days.map((d,i)=>({d,i,p:stats[i]})).filter(x=>x.p.hasScore&&x.p.accuracy<80).sort((a,b)=>a.p.accuracy-b.p.accuracy);

  const chooseAnswer=(index,value,mode='main')=>{
    if(mode==='main')setAnswers(a=>({...a,[index]:value}));
    else setRetestAnswers(a=>({...a,[index]:value}));
  };
  const QuestionList=({questions,chosen,mode})=><div>{questions.map((q,i)=><div className="question" key={i}><b>{i+1}. {q[0]}</b><div className="answers">{q[1].map((option,j)=><button key={j} className={chosen[i]===j?'chosen':''} onClick={()=>chooseAnswer(i,j,mode)}>{String.fromCharCode(65+j)}. {option}</button>)}</div>{chosen[i]!==undefined&&<div className={'feedback '+(chosen[i]===q[2]?'':'wrong')}><strong>{chosen[i]===q[2]?'✓ That’s right!':'Let’s learn from this one.'}</strong>{q[3]}</div>}</div>)}</div>;

  const download=(filename,content,type)=>{const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);};
  const backup=()=>download('11-plus-learning-quest-backup.json',JSON.stringify(state,null,2),'application/json');
  const exportCsv=()=>{const rows=['date,day,mode,score,total,question,selected,correct,explanation'];state.attempts.forEach(r=>r.items.forEach(x=>rows.push([r.date,r.day,r.mode,r.score,r.total,x.question,x.selected,x.correctAnswer,x.explanation].map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(','))));download('11-plus-results.csv',rows.join('\n'),'text/csv');};
  const restore=async e=>{const file=e.target.files?.[0];if(!file)return;try{const value=JSON.parse(await file.text());if(!Array.isArray(value.attempts)||!value.weak)throw Error();updateState(value);setMessage('Backup restored successfully.');}catch{setMessage('This backup file could not be read.');}};

  const weeks=useMemo(()=>{
    const grouped={};
    state.attempts.filter(r=>r.mode==='Practice test').forEach(r=>{const key=mondayOf(new Date(r.date)).toISOString().slice(0,10);if(!grouped[key])grouped[key]={date:new Date(r.date),days:{}};if(!grouped[key].days[r.day])grouped[key].days[r.day]=r;});
    return Object.values(grouped).sort((a,b)=>b.date-a.date);
  },[state.attempts]);

  if(screen==='welcome') return <><header className="hero"><div className="container"><div className="brand">🚀 11+ Learning Quest</div><p>Small steps make strong foundations.</p></div></header><main className="container welcome"><section className="intro panel"><span className="pill">A simple, steady path to 11+ success</span><h1>Build confidence, one small step at a time.</h1><p className="lead">Learn a topic, see clear examples, practise five questions and understand every answer.</p><div className="feature-grid"><article><h3>📘 Learn clearly</h3><p>Short lessons and worked examples for Maths, English, verbal and non-verbal reasoning.</p></article><article><h3>🧠 Practise weekly</h3><p>A simple weekly plan with short sessions that build skills gradually.</p></article><article><h3>📈 See progress</h3><p>Track topic scores, review mistakes and get suggestions for what to learn next.</p></article></div></section><section className="panel auth"><h2>{authMode==='signup'?'Create your parent account':'Log in to your learning space'}</h2><p className="muted">{authMode==='signup'?'Create one parent account to save your child’s learning and results across devices.':'Sign in to continue where you left off and open your child’s learning dashboard.'}</p><div className="auth-switch"><button className={authMode==='login'?'active':''} onClick={()=>setAuthMode('login')}>Log in</button><button className={authMode==='signup'?'active':''} onClick={()=>setAuthMode('signup')}>Create account</button></div><form onSubmit={e=>{e.preventDefault();void (authMode==='signup'?signup():login());}}>{authMode==='signup'&&<label>Child’s name<input value={learnerName} onChange={e=>setLearnerName(e.target.value)} placeholder="e.g. Alex" maxLength="60"/></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required placeholder="you@example.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={authMode==='signup'?'new-password':'current-password'} minLength={authMode==='signup'?8:1} required placeholder="At least 8 characters"/></label><button className="primary wide" type="submit">{authMode==='signup'?'Create account':'Log in'}</button></form><p className="status" aria-live="polite">{message}</p></section><p className="muted centered">For parents and learners · Your progress is private to your account</p></main></>;

  return <><header className="hero"><div className="container hero-row"><div><div className="brand">🚀 11+ Learning Quest</div><p>Learn step by step. Practise. Grow in confidence.</p></div><div className="account">Signed in as {user?.email}<button onClick={logout}>Sign out</button></div></div></header><main className="container app"><nav className="tabs">{[['home','Home'],['week','Weekly learning'],['bank','11+ pathway'],['deepdive','Topic deep dive'],['progress','My results'],['parent','Parent corner']].map(([id,label])=><button key={id} className={activeTab===id?'active':''} onClick={()=>setActiveTab(id)}>{label}</button>)}</nav>
  {activeTab==='home'&&<><section className="panel"><h1>Welcome, {learner?.display_name||'learner'}! 🌟</h1><p className="muted">Pick a day below to see what to learn, examples to try and a short test.</p><div className="stats-grid"><Stat label="Latest test score" value={latestTest?latestTest.score+'/'+latestTest.total+' ('+Math.round(latestTest.score/latestTest.total*100)+'%)':'Not yet'}/><Stat label="Questions attempted" value={total}/><Stat label="Overall accuracy" value={total?Math.round(correct/total*100)+'%':'—'}/><Stat label="Learning sessions" value={state.sessions.length+Object.keys(state.completedDays).length}/></div>{latestTest&&<p className="muted small latest-score-note">Latest practice test: {latestTest.day} · {new Date(latestTest.date).toLocaleDateString()}</p>}</section><section className="panel"><h2>Choose your learning day</h2><DayGrid stats={stats} activeDay={activeDay} openDay={openDay}/></section><section className="panel"><h2>How each session works</h2><div className="feature-grid four"><article><b>1. Learn</b><p>Read a short explanation and worked examples.</p></article><article><b>2. Practise</b><p>Answer the questions without rushing.</p></article><article><b>3. Improve</b><p>Read feedback and try a new question on any missed skill.</p></article><article><b>4. Remember</b><p>Your attempts and scores are saved to your account.</p></article></div></section></>}
  {activeTab==='week'&&<><section className="panel"><h2>Weekly learning plan</h2><p className="muted">Your learning plan starts from the date your parent account was created. You can return to any earlier week and finish lessons you missed.</p><label className="week-picker">Choose a date<input type="date" min={accountStartInput} value={selectedWeekDate<accountStartInput?accountStartInput:selectedWeekDate} onChange={e=>setSelectedWeekDate(e.target.value)}/></label><p className="muted small">Showing week: {weekLabel(selectedDate)} · Account started {accountStartDate.toLocaleDateString()}</p><div className="week-navigation"><button onClick={()=>{const d=new Date(selectedWeekStart);d.setDate(d.getDate()-7);const min=mondayOf(accountStartDate);const target=d<min?min:d;setSelectedWeekDate(new Date(target.getTime()-target.getTimezoneOffset()*60000).toISOString().slice(0,10));}} disabled={selectedWeekStart<=mondayOf(accountStartDate)}>← Previous week</button><button onClick={()=>{const d=new Date(selectedWeekStart);d.setDate(d.getDate()+7);setSelectedWeekDate(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10));}}>Next week →</button></div><p className="muted">Tap any topic to continue its lesson or complete an unfinished test. Aim for around 20–25 minutes.</p><DayGrid stats={weekStats} activeDay={activeDay} openDay={openDay}/></section><Lesson day={days[activeDay]} answers={answers} choose={chooseAnswer} finishTest={finishTest} testMessage={testMessage} retestQuestions={retestQuestions} retestAnswers={retestAnswers} finishRetest={finishRetest} retestSaved={retestSaved}/></>}
  {activeTab==='bank'&&<YearPathway/>}\n  {activeTab==='deepdive'&&<TopicLibrary/>}
  {activeTab==='progress'&&<><section className="panel"><h2>My results and revision</h2><div className="stats-grid"><Stat label="Questions attempted" value={total}/><Stat label="Correct answers" value={correct}/><Stat label="Accuracy" value={total?Math.round(correct/total*100)+'%':'—'}/></div><h2 className="subheading">📅 Review a learning week</h2><p className="muted">Choose any date to see the Monday–Sunday learning week that contains it. Choosing tomorrow will still show this week if tomorrow falls in the same week.</p><label className="week-picker">Choose a date<input type="date" value={selectedWeekDate} onChange={e=>setSelectedWeekDate(e.target.value)}/></label><p className="muted small">Showing week: {weekLabel(selectedDate)}</p><h3>Topic scores and learning progress</h3><p className="muted">A topic is completed when all five practice questions have been answered. The score is from the latest practice test in the selected week.</p><div className="stats-grid"><Stat label="Topics completed" value={done+' / '+days.length}/><Stat label="Topics attempted" value={scored+' / '+days.length}/><Stat label="Weekly completion" value={Math.round(done/days.length*100)+'%'}/></div><ProgressBar value={done/days.length*100}/><div className="topic-list">{days.map((d,i)=>{const p=weekStats[i];return <div className="topic-row" key={d.day}><div className="split"><b>{d.day} · {d.title}</b><b>{p.hasScore?p.accuracy+'%':'—'}</b></div><ProgressBar value={p.accuracy}/><small>{!p.hasScore?'Not attempted this week':p.accuracy>=80?'Strong':p.accuracy>=60?'Developing':'Needs practice'} · {p.completed?'Practice test completed':'Practice test not completed'}</small>{p.latest&&<small className="week-score">Score: {p.latest.score}/{p.latest.total} · {new Date(p.latest.date).toLocaleDateString()}</small>}</div>})}</div><h2 className="subheading">📈 Previous weeks</h2>{weeks.length?weeks.map(w=>{const n=days.filter(d=>w.days[d.day]&&w.days[d.day].total===d.qs.length).length;return <div className="topic-row" key={w.date.toISOString()}><b>{weekLabel(w.date)}</b> · {n}/{days.length} topics completed ({Math.round(n/days.length*100)}%)<ProgressBar value={n/days.length*100}/></div>}):<p className="muted">No weekly results yet.</p>}<h2 className="subheading">💡 Your next learning steps</h2>{recommendations.length?recommendations.map(x=><div className="recommendation" key={x.d.day}><b>{x.d.day} · {x.d.title} — {x.p.accuracy}%</b><p><span className="pill">{x.p.accuracy<60?'Extra learning recommended':'Consolidate this topic'}</span></p><p><b>Learn again:</b> {topicHelp[x.i].learn}</p><p><b>Real-world example:</b> {topicHelp[x.i].real}</p><p><b>Next test:</b> {topicHelp[x.i].test}</p><button className="primary" onClick={()=>openDay(x.i)}>Open this lesson and practise</button></div>):<p className="muted">Complete a practice test to receive recommendations. Topics scoring 80% or above are not flagged for extra practice.</p>}<h2 className="subheading">Topics to practise again</h2>{Object.entries(state.weak).sort((a,b)=>b[1]-a[1]).map(([key,n])=><p key={key}>• <b>{key}</b> — missed {n} time{n===1?'':'s'}</p>)}<h2 className="subheading">All saved test results</h2>{state.attempts.length?state.attempts.map(r=><details className="history" key={r.id}><summary><b>{r.day} · {r.mode}</b> — {new Date(r.date).toLocaleString()} · {r.score}/{r.total} correct</summary>{r.items.map((x,i)=><p key={i}><b>{i+1}. {x.question}</b><br/>Your answer: {x.selected??'Not answered'} · Correct answer: {x.correctAnswer}<br/><small>{x.correct?'Correct. ':'Review: '}{x.explanation}</small></p>)}</details>):<p className="muted">No tests completed yet.</p>}<div className="export-row"><button onClick={backup}>Download full backup (JSON)</button><button onClick={exportCsv}>Download results (CSV)</button></div></section></>}
  {activeTab==='parent'&&<section className="panel"><h2>Parent corner</h2><p>Encourage careful thinking rather than speed. After a mistake, ask your child to explain the corrected method in their own words.</p><div className="callout"><h3>☁️ Your account</h3><p>{cloudBusy?'Syncing progress…':message}</p><p className="small muted">Signed in as {user?.email}. Progress is linked to this parent account.</p></div><h3>Saving and backups</h3><p>Progress is saved on this device and synchronised to your private Supabase account while signed in. Download a JSON backup regularly as an extra copy.</p><h3>Restore a backup</h3><input type="file" accept="application/json" onChange={restore}/><p className="muted small">Restoring replaces the progress currently saved in this account.</p><h3>Study further</h3><ul><li><a href="https://www.kent.gov.uk/education-and-children/schools/school-places/kent-test" target="_blank" rel="noreferrer">Kent Test – official information</a></li><li><a href="https://www.sutton.gov.uk/schools-and-learning/school-admissions/apply-start-secondary-school/secondary-school-tests-assessments-and-supplementary-forms" target="_blank" rel="noreferrer">Sutton secondary school tests</a></li><li><a href="https://11plus.gl-assessment.co.uk/free-materials/" target="_blank" rel="noreferrer">GL Assessment – free familiarisation materials</a></li><li><a href="https://www.cgpbooks.co.uk/info/preparing-for-the-11-plus-with-cgp/free-11-plus-practice-tests" target="_blank" rel="noreferrer">CGP – free 11+ practice tests</a></li></ul></section>}
  <footer className="app-footer">{cloudBusy?'Saving progress…':'Progress syncs to your account'} · 11+ Learning Quest</footer></main></>;
}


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
function ExamBadge({tag}){return <span className={'exam-badge '+(tag==='K'?'kent':'sutton')} title={tag==='K'?'Kent Test · Quest Assessments from 2027':'Sutton SET'}>{tag}</span>}

function Stat({label,value}){return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>}
function ProgressBar({value}){return <div className="progress"><span style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div>}
function DayGrid({stats,activeDay,openDay}){return <div className="day-grid">{days.map((d,i)=><button key={d.day} className={'day-card '+(activeDay===i?'selected':'')} onClick={()=>openDay(i)}><b>{d.day}</b><span>{d.subject}</span><small>{stats[i].completed?'✓ Completed · ':''}{stats[i].hasScore?stats[i].accuracy+'% accuracy':'Not tested'}</small></button>)}</div>}
function Lesson({day,answers,choose,finishTest,testMessage,retestQuestions,retestAnswers,finishRetest,retestSaved}) {
  const [showTest,setShowTest]=useState(false);
  useEffect(()=>setShowTest(false),[day]);
  const renderQuestion=(q,i,chosen,mode)=><div className="question" key={i}><b>{i+1}. {q[0]}</b><div className="answers">{q[1].map((a,j)=><button key={j} className={chosen[i]===j?'chosen':''} onClick={()=>choose(i,j,mode)}>{String.fromCharCode(65+j)}. {a}</button>)}</div>{chosen[i]!==undefined&&<div className={'feedback '+(chosen[i]===q[2]?'':'wrong')}><b>{chosen[i]===q[2]?'✓ That’s right!':'Let’s learn from this one.'}</b>{q[3]}</div>}</div>;
  return <><section className="panel"><span className="pill">{day.day} · {day.subject} · {day.time}</span><h2 className="lesson-title">{day.title}</h2><p><b>Today’s goal:</b> {day.goal}</p><div className="callout"><h3>📘 Learn this</h3><p>{day.learn}</p></div><h3>Worked examples</h3>{day.examples.map((x,i)=><div className="example" key={i}><b>Example {i+1}</b><br/>{x}</div>)}<div className="callout"><b>✏️ Your turn</b><p>{day.tryit}</p></div><button className="primary" onClick={()=>setShowTest(true)}>I’m ready – start the test</button></section>{showTest&&<section className="panel"><h2>🧠 {day.day} practice test</h2><p className="muted">Five questions. Choose an answer to see an explanation. Finish the test to save your score.</p>{day.qs.map((q,i)=>renderQuestion(q,i,answers,'main'))}<button className="primary" onClick={finishTest}>Finish and save my result</button>{testMessage&&<p className="status">{testMessage}</p>}</section>}{retestQuestions.length>0&&<section className="panel"><h2>🔁 Quick retest</h2><p className="muted">Try a fresh question on each skill you missed.</p>{retestQuestions.map((q,i)=>renderQuestion(q,i,retestAnswers,'retest'))}<button className="primary" onClick={finishRetest} disabled={retestSaved}>Save retest result</button>{retestSaved&&<p className="status">Retest saved.</p>}</section>}</>;
}

createRoot(document.getElementById('root')).render(<App/>);
