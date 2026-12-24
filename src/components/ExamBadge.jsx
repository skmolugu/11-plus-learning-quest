export default function ExamBadge({ tag }) {
  const label = tag === 'K' ? 'Kent Test · Quest Assessments from 2027' : 'Sutton SET';
  return <span className={'exam-badge ' + (tag === 'K' ? 'kent' : 'sutton')} title={label}>{tag}</span>;
}
