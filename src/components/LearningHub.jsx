import { useState } from 'react';
import YearPathway from './YearPathway.jsx';
import TopicLibrary from './TopicLibrary.jsx';

export default function LearningHub() {
  const [view, setView] = useState('year');
  return <section className="learning-hub">
    <section className="panel"><h2>📚 Learning</h2><p className="muted">Follow your school-year pathway or explore any subject topic in more detail. Everything you learn is kept together here.</p>
      <div className="learning-view-switch" role="tablist" aria-label="Learning views">
        <button role="tab" aria-selected={view==='year'} className={view==='year'?'active':''} onClick={()=>setView('year')}>By school year</button>
        <button role="tab" aria-selected={view==='topics'} className={view==='topics'?'active':''} onClick={()=>setView('topics')}>Explore topics</button>
      </div>
    </section>
    {view==='year' ? <YearPathway/> : <TopicLibrary/>}
  </section>;
}
