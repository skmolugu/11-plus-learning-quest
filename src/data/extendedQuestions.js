const YEAR_LEVEL = { year4: 1, year5: 2, year6: 3 };
const makeQ = (id, subject, topicTitle, question, options, correctIndex, explanation, simpleExample) => ({
  id, subject, topicId: id.split('-').slice(0,2).join('-'), topicTitle, question, options, correctIndex, explanation, simpleExample
});
const mathsFor = year => {
  const level = YEAR_LEVEL[year], out = [];
  for (let i=1;i<=60;i++) {
    const base=year==='year4'?8:year==='year5'?18:28, a=base+i*level, b=2+((i*7)%(year==='year4'?5:year==='year5'?8:11)), mode=i%5;
    let question,answer,topic;
    if(mode===0){answer=a+b;question=`A library has ${a} storybooks and ${b} reference books. How many books are there altogether?`;topic='Addition and word problems';}
    else if(mode===1){const larger=a+b+10;answer=larger-b;question=`A school has ${larger} pencils and gives ${b} away. How many pencils remain?`;topic='Subtraction and word problems';}
    else if(mode===2){answer=a*b;question=`There are ${a} tables with ${b} chairs at each table. How many chairs are there?`;topic='Multiplication';}
    else if(mode===3){const divisor=2+((i+level)%5),quotient=5+i;answer=quotient;question=`${quotient*divisor} stickers are shared equally between ${divisor} children. How many does each child get?`;topic='Division';}
    else {const n=10+i;answer=n*10;question=`What is ${n} multiplied by 10?`;topic='Place value';}
    out.push(makeQ(`${year}-maths-${i}`,'Maths',topic,question,[answer+2,answer-1,answer,answer+5].map(String),2,`Work it out carefully: the correct calculation gives ${answer}.`,mode===2?`Draw ${a} groups with ${b} counters in each group, then count the total.`:'Write the calculation first, then check it using the inverse operation where possible.'));
  }
  return out;
};
const wordPairs=[
['ancient','very old'],['cautious','careful'],['enormous','huge'],['reluctant','unwilling'],['fragile','easily broken'],['rapid','quick'],['silent','quiet'],['assist','help'],['fortunate','lucky'],['purchase','buy'],['diminish','decrease'],['observe','notice'],['scarce','rare'],['commence','begin'],['conclude','finish'],['generous','giving'],['weary','tired'],['brilliant','excellent'],['vacant','empty'],['conceal','hide'],['predict','forecast'],['select','choose'],['expand','grow'],['reply','answer'],['accurate','correct'],['miserable','unhappy'],['vivid','bright'],['permit','allow'],['swift','fast'],['obtain','get'],['beneath','under'],['ordinary','usual'],['complex','complicated'],['genuine','real'],['drowsy','sleepy'],['timid','shy'],['abundant','plentiful'],['brief','short'],['delighted','pleased'],['remote','distant'],['essential','necessary'],['hesitate','pause'],['frequent','common'],['mend','repair'],['depart','leave'],['eager','keen'],['visible','able to be seen'],['improve','make better'],['discover','find'],['wander','roam'],['diligent','hardworking'],['sturdy','strong'],['abandon','leave behind'],['courageous','brave'],['swiftly','quickly'],['compassion','kindness'],['evidence','proof'],['imitate','copy'],['fierce','ferocious'],['vanish','disappear']];
const englishFor=year=>wordPairs.map(([word,meaning],i)=>{
 const distractors=['tiny','noisy','late','careless'],base=[meaning,distractors[i%4],distractors[(i+1)%4],distractors[(i+2)%4]],shift=(i+YEAR_LEVEL[year])%4;
 const options=base.map((_,j)=>base[(j+shift)%4]);
 return makeQ(`${year}-english-${i+1}`,'English','Vocabulary and word meaning',`Which word is closest in meaning to “${word}”?`,options,options.indexOf(meaning),`“${word}” means ${meaning}. Read the whole sentence to check that the meaning fits.`,`Try replacing “${word}” with “${meaning}”. If the sentence still makes sense, they are close in meaning.`);
});
const verbalFor=year=>Array.from({length:25},(_,i)=>{
 const step=2+(i%4),start=1+i,letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
 const seq=Array.from({length:4},(_,j)=>letters[(start-1+j*step)%26]),answer=letters[(start-1+4*step)%26];
 const options=[letters[(letters.indexOf(answer)+1)%26],answer,letters[(letters.indexOf(answer)+2)%26],letters[(letters.indexOf(answer)+25)%26]];
 return makeQ(`${year}-verbal-${i+1}`,'Verbal reasoning','Letter sequences',`Which letter comes next: ${seq.join(', ')}, …?`,options,1,`Move forward ${step} letters each time. The next letter is ${answer}.`,`Write the alphabet with positions. Count forward ${step} places from ${seq[3]}.`);
});
const nonverbalFor=year=>Array.from({length:25},(_,i)=>{
 const kind=i%5,variant=Math.floor(i/5);
 let question,options,correctIndex,explanation,example;
 if(kind===0){
  const shapes=['circle','triangle','square','pentagon','hexagon','star'],step=1+(variant%2),start=variant;
  const seq=Array.from({length:4},(_,j)=>shapes[(start+j*step)%shapes.length]),answer=shapes[(start+4*step)%shapes.length];
  question=`Which shape comes next: ${seq.join(', ')}, …?`;options=[shapes[(shapes.indexOf(answer)+1)%6],answer,shapes[(shapes.indexOf(answer)+2)%6],shapes[(shapes.indexOf(answer)+5)%6]];correctIndex=1;
  explanation=`Move forward ${step} place(s) through the shape pattern. The next shape is ${answer}.`;example='Write the shapes in a repeating list and follow the same jump each time.';
 } else if(kind===1){
  const dirs=['up','right','down','left'],step=1+(variant%3),start=variant%4,seq=Array.from({length:4},(_,j)=>dirs[(start+j*step)%4]),answer=dirs[(start+4*step)%4];
  question=`An arrow points ${seq.join(', then ')} in a sequence. Which way does it point next?`;options=[dirs[(dirs.indexOf(answer)+1)%4],answer,dirs[(dirs.indexOf(answer)+2)%4],dirs[(dirs.indexOf(answer)+3)%4]];correctIndex=1;
  explanation=`The arrow turns ${step} quarter-turn(s) clockwise each time. It points ${answer} next.`;example='Draw an arrow and turn it by the same amount at every step.';
 } else if(kind===2){
  const patterns=[['dark','light'],['dark','dark','light'],['light','dark','dark'],['light','light','dark'],['dark','light','light']],pattern=patterns[variant],seq=Array.from({length:5},(_,j)=>pattern[j%pattern.length]),answer=pattern[5%pattern.length];
  question=`A row of shapes is shaded ${seq.join(', ')}. What shading comes next?`;options=['dark','light','half-shaded','unshaded'];correctIndex=options.indexOf(answer);
  explanation=`The shading repeats in a group of ${pattern.length}: ${pattern.join(', ')}. The next one is ${answer}.`;example='Mark the repeating group with a bracket, then start the pattern again.';
 } else if(kind===3){
  const start=1+variant,step=variant+1,seq=[start,start+step,start+2*step],answer=start+3*step;
  question=`A pattern of dots shows ${seq.join(', ')} dots in successive boxes. How many dots are in the next box?`;options=[answer-step,answer,answer+step,answer+2*step].map(String);correctIndex=1;
  explanation=`The number of dots increases by ${step} each time, so the next box has ${answer} dots.`;example='Count the difference between boxes and add that number again.';
 } else {
  const pairs=[['right','left'],['up','down'],['left','right'],['down','up'],['upper-left','upper-right']],pair=pairs[variant];
  question=`A shape is reflected in a vertical mirror line. A feature on the ${pair[0]} moves to which side?`;options=[pair[0],pair[1],'top','bottom'];correctIndex=1;
  explanation='A vertical mirror line reverses left and right but does not move a feature from top to bottom.';example='Hold a mirror beside a drawing and notice how left and right swap.';
 }
 return makeQ(`${year}-nonverbal-${i+1}`,'Non-verbal reasoning','Visual patterns and transformations',question,options,correctIndex,explanation,example);
});
export const extendedQuestionBank=Object.fromEntries(Object.keys(YEAR_LEVEL).map(year=>[year,[...mathsFor(year),...englishFor(year),...verbalFor(year),...nonverbalFor(year)]]));
