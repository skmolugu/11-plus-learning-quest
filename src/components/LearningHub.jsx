import { useState } from 'react';
import YearPathway from './YearPathway.jsx';
import TopicLibrary from './TopicLibrary.jsx';
import StudyStudio from './StudyStudio.jsx';

export default function LearningHub({ attempts = [], learnerYear = 4 }) {
  const [view, setView] = useState('year');
  return <section className="learning-hub">
    <section className="panel"><h2>📚 Learning</h2><p className="muted">Follow your school-year pathway or explore any subject topic in more detail. Everything you learn is kept together here.</p>
      <div className="learning-view-switch" role="tablist" aria-label="Learning views">
        <button role="tab" aria-selected={view==='year'} className={view==='year'?'active':''} onClick={()=>setView('year')}>By school year</button>
        <button role="tab" aria-selected={view==='topics'} className={view==='topics'?'active':''} onClick={()=>setView('topics')}>Explore topics</button>
        <button role="tab" aria-selected={view==='studio'} className={view==='studio'?'active':''} onClick={()=>setView('studio')}>Reading &amp; reasoning</button>
      </div>
    </section>
    {view==='year' ? <YearPathway/> : view==='topics' ? <TopicLibrary/> : <StudyStudio attempts={attempts} learnerYear={learnerYear}/>}
  </section>;
}
