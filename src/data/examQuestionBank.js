const LEVEL = { year4: 1, year5: 2, year6: 3 };
const make = (id, subject, topicTitle, question, answer, distractors, explanation, simpleExample, extra={}) => {
  const options=[String(answer),...distractors.map(String)].filter((v,i,a)=>a.indexOf(v)===i).slice(0,5);
  const fallbacks=['None of these options','All of these options'];
  while(options.length<5)options.push(fallbacks.find(value=>!options.includes(value)));
  return {id,subject,topicId:topicTitle.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),topicTitle,question,options,correctIndex:0,explanation,simpleExample,...extra};
};
const makeMulti = (id, question, options, correctIndices, explanation, passage) => ({
  id, subject:'English', topicId:'text-comparison', topicTitle:'Reading and comparing texts',
  question, options, correctIndices, type:'select-two', explanation,
  simpleExample:'Read both texts, underline the evidence for each choice, and check that exactly two options fit.', passage
});
const maths = year => {
  const level=LEVEL[year], out=[];
  for(let i=0;i<100;i++){
    const n=Math.floor(i/10)+1, mode=i%10, id=i+1;
    let q,a,ds,topic,ex,example;
    if(mode===0){const x=27+n*7+level*3,y=14+n*4;a=x+y;q=`A school library has ${x} fiction books and ${y} non-fiction books. How many books are there altogether?`;topic='Addition';ex=`Add the two amounts: ${x} + ${y} = ${a}.`;example='Split each number into tens and ones, add them, then combine.';}
    else if(mode===1){const x=130+n*13+level*5,y=23+n*4;a=x-y;q=`A coach has ${x} seats. ${y} seats are empty. How many seats are occupied?`;topic='Subtraction';ex=`Subtract the empty seats: ${x} − ${y} = ${a}.`;example='Count up from the smaller number or use column subtraction.';}
    else if(mode===2){const x=4+n+level,y=3+(n%4);a=x*y;q=`There are ${x} boxes with ${y} pencils in each box. How many pencils are there?`;topic='Multiplication';ex=`Multiply the number of groups by the amount in each group: ${x} × ${y} = ${a}.`;example='Draw equal groups or use repeated addition.';}
    else if(mode===3){const divisor=3+((n+level)%7), quotient=7+n*2, total=divisor*quotient;a=quotient;q=`${total} cards are shared equally between ${divisor} children. How many cards does each child receive?`;topic='Division';ex=`Divide the total by the number of children: ${total} ÷ ${divisor} = ${a}.`;example='Use the inverse multiplication to check your answer.';}
    else if(mode===4){const whole=(8+n*2+level)*4;a=whole/4;q=`What is one quarter of ${whole}?`;topic='Fractions';ex=`One quarter means divide by four: ${whole} ÷ 4 = ${a}.`;example='Share the whole amount into four equal groups.';}
    else if(mode===5){const d1=2+n%3,d2=d1+1+level;a=`1/${d1}`;q='Which of these unit fractions is largest?';ds=[`1/${d2}`,`1/${d2+1}`,`1/${d2+2}`,`1/${d2+3}`];topic='Fractions';ex=`When the numerator is 1, the smaller denominator gives the larger fraction. So 1/${d1} is largest.`;example='Imagine the same pizza cut into fewer or more equal slices.';}
    else if(mode===6){const x=(n*7+level*3)/100,y=(n*4+level*2)/10;a=(x+y).toFixed(2);q=`Work out ${x.toFixed(2)} + ${y.toFixed(2)}.`;ds=[(Number(a)+.1).toFixed(2),(Number(a)-.1).toFixed(2),(Number(a)+.2).toFixed(2),(Number(a)-.2).toFixed(2)];topic='Decimals';ex=`Line up the decimal points and add: ${x.toFixed(2)} + ${y.toFixed(2)} = ${a}.`;example='Treat pounds and pence in the same way: keep the decimal points aligned.';}
    else if(mode===7){const percent=[10,20,25,50][n%4],whole=(20+n*4+level*4)*(percent===25?4:percent===50?2:10);a=whole*percent/100;q=`What is ${percent}% of ${whole}?`;topic='Percentages';ex=`${percent}% means ${percent} out of 100. ${percent}% of ${whole} = ${a}.`;example='Find 10% by dividing by 10; use it to build 20%, 25% or 50%.';}
    else if(mode===8){const l=5+n*2+level,w=3+n;a=2*(l+w);q=`A rectangular garden is ${l} metres long and ${w} metres wide. What is its perimeter?`;topic='Perimeter';ex=`Perimeter is the distance around the edge: 2 × (${l} + ${w}) = ${a} metres.`;example='Add all four sides of the rectangle.';}
    else {const l=4+n+level,w=3+n*2;a=l*w;q=`A rectangular floor is ${l} metres long and ${w} metres wide. What is its area?`;topic='Area';ex=`Area of a rectangle = length × width = ${l} × ${w} = ${a} square metres.`;example='Count the squares in rows: number of rows × squares in each row.';}
    const numeric=typeof a==='number'?a:Number(a);
    const fallback=[numeric+3,numeric-2,numeric+5,numeric+1].map(String);
    out.push(make(`${year}-maths-${id}`,'Maths',topic,q,a,ds||fallback,ex,example));
  }
  return out;
};
const words=[
['abundant','plentiful'],['accurate','correct'],['ancient','very old'],['assist','help'],['cautious','careful'],['commence','begin'],['conceal','hide'],['conclude','finish'],['diminish','decrease'],['eager','keen'],['enormous','huge'],['essential','necessary'],['fragile','easily broken'],['generous','giving'],['genuine','real'],['hesitate','pause'],['improve','make better'],['miserable','unhappy'],['obtain','get'],['observe','notice'],['purchase','buy'],['rapid','quick'],['reluctant','unwilling'],['remote','distant'],['scarce','rare'],['select','choose'],['silent','quiet'],['sturdy','strong'],['timid','shy'],['vivid','bright'],['weary','tired'],['wander','roam'],['vanish','disappear'],['courageous','brave'],['diligent','hardworking'],['predict','forecast'],['expand','grow'],['reply','answer'],['permit','allow'],['swift','fast'],['beneath','under'],['ordinary','usual'],['complex','complicated'],['drowsy','sleepy'],['brief','short'],['delighted','pleased'],['frequent','common'],['mend','repair'],['depart','leave'],['visible','able to be seen']];
const spelling=[
['necessary','neccessary','necesary','necessery','necessarry'],['separate','seperate','seperete','separrate','seprate'],['occasion','ocassion','ocaision','occasionn','ocasion'],['environment','enviroment','environmant','enviornment','envirnoment'],['definitely','definately','definatly','definitly','definetely'],['library','libary','librery','librarry','librairy'],[' February','Febuary','Februrary','Febraury','Febuaryy'],['beginning','begining','beggining','begininng','begginning'],['different','diffrent','differant','differunt','diferent'],['calendar','calender','calandar','callendar','calandar'],['knowledge','knowlege','knowladge','knowledg','knolwedge'],['surprise','suprise','surprize','surpriese','surprize'],['believe','beleive','belive','beleeve','believ'],['grammar','grammer','gramar','grammer','gramar'],['straight','strait','straght','straigt','stright'],['strength','strengh','strenth','strenght','strenth'],['beginning','begining','beggining','begininng','begginning'],['medicine','medecine','medicin','medisine','medecin'],['ordinary','ordinery','ordnary','ordinery','ordianary'],['temperature','temprature','tempereture','temparature','temprerature']];
const grammar=[
['Which sentence is punctuated correctly?',['we went to the park.','We went to the park.','We went to the park','we went to the park!'],1,'A sentence begins with a capital letter and ends with suitable punctuation.'],
['Which word completes the sentence: “The children ___ playing outside.”',['is','was','are','be'],2,'“Children” is plural, so the verb “are” agrees.'],
['Which is the correct plural of “mouse”?',['mouses','mice','mices','mouse'],1,'The plural of mouse is mice.'],
['Which sentence uses an apostrophe correctly?',['The dogs bowl is blue.','The dog’s bowl is blue.','The dogs’ bowl is blue.','The dog bowl’s is blue.'],1,'The bowl belongs to one dog, so the apostrophe goes before s.'],
['Choose the conjunction: “I wanted to play, ___ it was raining.”',['because','but','under','quickly'],1,'“But” joins two contrasting ideas.'],
['Which word is an adjective in “The enormous tree swayed”?',['tree','swayed','enormous','the'],2,'“Enormous” describes the tree.'],
['Which word is an adverb in “She walked carefully”?',['She','walked','carefully','none'],2,'“Carefully” tells us how she walked.'],
['Which sentence is a question?',['Where are you going.','Where are you going?','where are you going!','Where are you going,'],1,'A direct question ends with a question mark.'],
['Which is the past tense of “teach”?',['teached','taught','teaching','teaches'],1,'The past tense of teach is taught.'],
['Which word is a pronoun?',['garden','they','bright','jump'],1,'“They” can replace the names of people or things.'],
['Choose the correct word: “___ going to the match.”',['Their','There','They’re','Theirs'],2,'“They’re” means “they are”.'],
['Which sentence uses a comma in a list correctly?',['We bought apples pears and plums.','We bought apples, pears and plums.','We bought, apples pears and plums.','We bought apples pears, and plums'],1,'Commas separate items in a list.'],
['Which is a compound sentence?',['The small, fluffy cat.','I ran home and I shut the door.','Running quickly.','Because it was late.'],1,'A compound sentence joins two main clauses.'],
['Which word is a preposition?',['under','quickly','happy','sing'],0,'“Under” shows the relationship between objects or places.'],
['Which sentence is in the present tense?',['She walked to school.','She walks to school.','She will walk to school.','She had walked to school.'],1,'“Walks” describes an action happening regularly now.'],
['Choose the correct homophone: “The ___ is shining.”',['son','sun','soon','sone'],1,'The sun is the star that gives us daylight.'],
['Which word is a noun?',['happily','jump','happiness','blue'],2,'“Happiness” names a feeling, so it is a noun.'],
['Which sentence uses speech marks correctly?',['“Come here!” called Mum.','Come “here!” called Mum.','“Come here! called Mum.','Come here!” called Mum.'],0,'Speech marks go around the exact words spoken.'],
['Choose the correct comparative adjective.',['more tall','taller','tallest','most tall'],1,'The comparative form of tall is taller.'],
['Which word means the opposite of “generous”?',['kind','selfish','helpful','giving'],1,'A selfish person is not generous.']];
const english=year=>{
 const level=LEVEL[year],out=[];
 words.forEach(([word,meaning],i)=>{const distract=words.filter((_,j)=>j!==i).map(x=>x[1]).slice((i*3)%40,(i*3)%40+4);out.push(make(`${year}-english-${i+1}`,'English','Vocabulary',`Which word is closest in meaning to “${word}”?`,meaning,distract.length===4?distract:['small','loud','late','careless'],`“${word}” means ${meaning}. Use the whole sentence to check the meaning.`,`Replace “${word}” with “${meaning}”. Does the sentence still make sense?`));});
 spelling.forEach((set,i)=>out.push(make(`${year}-english-${51+i}`,'English','Spelling',`Which is the correct spelling?`,set[0].trim(),set.slice(1),`The correct spelling is “${set[0].trim()}”. Look carefully at the letter pattern.`,`Say the word slowly, then break it into syllables and check each part.`)));
 grammar.forEach((item,i)=>out.push(make(`${year}-english-${71+i}`,'English','Grammar and punctuation',item[0],item[1][item[2]],item[1].filter((_,j)=>j!==item[2]),item[3],'Read the whole sentence aloud and check that it sounds correct.')));
 const passage='At the edge of the village stood an old clock tower. Every evening, its bell rang seven times. One Tuesday, the bell remained silent. Amira noticed a ladder leaning against the door and called the caretaker. He discovered that a small branch had become trapped in the clock mechanism.';
 const comprehension=[
  ['What happened every evening?','The bell rang seven times',['The lights came on','The tower door opened','The bell rang twelve times','The caretaker climbed the ladder'],'The passage says the bell rang seven times each evening.'],
  ['What first made Amira think something was wrong?','The bell did not ring',['The tower fell down','The ladder disappeared','The caretaker was missing','The clock showed noon'],'The bell remained silent on Tuesday.'],
  ['What was leaning against the door?','A ladder',['A branch','A bicycle','A sign','A bench'],'The passage directly says a ladder was leaning against the door.'],
  ['What caused the problem?','A branch was trapped in the mechanism',['The bell was stolen','The ladder broke','The tower door was locked','The clock had no hands'],'The caretaker found a branch caught in the clock mechanism.'],
  ['Which word best describes Amira?','Observant',['Careless','Sleepy','Impatient','Unkind'],'She noticed that the usual sound was missing and acted on it.'],
  ['What does “mechanism” mean in this passage?','The working parts of the clock',['The outside wall','The village square','The bell sound','The ladder'],'A mechanism is a set of parts that work together.'],
  ['Why did Amira call the caretaker?','To ask for help with the silent bell',['To borrow a ladder','To visit the tower','To ask the time','To report a missing branch'],'She noticed the unusual silence and contacted the person responsible.'],
  ['When did the bell fail to ring?','Tuesday',['Every evening','Monday','Wednesday','Sunday'],'The passage identifies Tuesday as the unusual evening.'],
  ['Which statement is supported by the passage?','The tower had a bell',['The tower was newly built','Amira owned the tower','The caretaker broke the clock','The village had no other clocks'],'The passage tells us the tower bell rang each evening.'],
  ['What is the best title?','The Silent Bell',['A New Village','Amira’s Ladder','The Missing Caretaker','Seven Branches'],'The central event is the bell failing to ring.']];
 comprehension.forEach((item,i)=>out.push(make(\`\${year}-english-\${91+i}\`,'English','Reading comprehension',item[0],item[1],item[2],item[3],\`Go back to the passage and underline the sentence that supports your answer.\`,{passage})));
 const comparisonPassage=`TEXT A — THE COMMUNITY GARDEN\nThe community garden opens at eight each morning. Volunteers grow vegetables in raised beds and use compost made from food scraps. A small shelter gives visitors somewhere quiet to sit. On Saturdays, families can help water the plants.\n\nTEXT B — THE RIVERSIDE TRAIL\nThe riverside trail opens at seven each morning. Walkers and cyclists share the wide path. Small signs help visitors identify birds near the water. There are benches along the route, and a volunteer group collects litter every Sunday.`;
 const comparisonQuestions=[
  ['Which TWO details describe the community garden?',['It opens at eight.','It opens at seven.','Volunteers grow vegetables.','Cyclists share the path.','Signs identify birds.'],[0,2],'Text A says it opens at eight and volunteers grow vegetables.'],
  ['Which TWO details describe the riverside trail?',['Families water plants on Saturdays.','It opens at seven.','A shelter gives visitors a quiet place.','Walkers and cyclists share the path.','Vegetables grow in raised beds.'],[1,3],'Text B says it opens at seven and walkers and cyclists share the path.'],
  ['Which TWO activities are carried out by volunteers?',['Growing vegetables in the garden.','Identifying birds with signs.','Collecting litter by the river.','Building the riverside path.','Opening the garden shelter.'],[0,2],'The garden volunteers grow vegetables and the riverside group collects litter.'],
  ['Which TWO statements are true of both places?',['Both open in the morning.','Both have a volunteer activity.','Both have a swimming pool.','Both grow vegetables.','Both have cycle tracks.'],[0,1],'Both places open in the morning and both descriptions mention volunteers.'],
  ['Which TWO statements are correct about opening times?',['The garden opens later than the trail.','The trail opens later than the garden.','The garden opens at eight.','Both open at seven.','The trail opens at eight.'],[0,2],'The trail opens at seven and the garden at eight.'],
  ['Which TWO details are specific to the riverside setting?',['Raised beds.','Birds near the water.','A river path.','Food-scrap compost.','Vegetable growing.'],[1,2],'Birds near the water and the riverside path are specific to Text B.'],
  ['Which TWO details are specific to the garden?',['Cyclists share the path.','Compost is made from food scraps.','Raised beds grow vegetables.','A volunteer group collects litter on Sundays.','Signs identify birds.'],[1,2],'Text A describes compost and raised beds for vegetables.'],
  ['Which TWO statements show that visitors can help care for the places?',['Families can water plants.','Visitors can identify birds from signs.','Volunteers collect litter.','Visitors can sit in the shelter.','Cyclists use the path.'],[0,2],'Watering plants and collecting litter are direct ways to care for the places.'],
  ['Which TWO details are about facilities for visitors?',['A quiet shelter.','Vegetable compost.','Benches along the trail.','Bird migration.','Food scraps.'],[0,2],'The shelter and benches are facilities visitors can use.'],
  ['Which TWO statements compare the places accurately?',['Both are outdoor community spaces.','Only the garden has volunteers.','Both mention volunteers.','Only the trail has places to sit.','Neither welcomes families.'],[0,2],'Both are outdoor places and both descriptions mention volunteers.']
 ];
 comparisonQuestions.forEach((item,i)=>out.push(makeMulti(\`\${year}-english-\${101+i}\`,item[0],item[1],item[2],item[3],comparisonPassage)));
 comparisonQuestions.forEach((item,i)=>out.push(makeMulti(\`\${year}-english-\${111+i}\`,item[0]+' Choose the TWO best-supported answers.',item[1],item[2],item[3],comparisonPassage)));
 return out;
};
const verbal=year=>{
 const level=LEVEL[year],out=[];
 for(let i=0;i<50;i++){
  const n=i%10,block=Math.floor(i/10),id=i+1;let q,a,ds,topic,ex,example;
  if(block===0){const step=2+n%4,start=1+n+level,letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ',seq=Array.from({length:4},(_,j)=>letters[(start-1+j*step)%26]);a=letters[(start-1+4*step)%26];q=`Which letter comes next: ${seq.join(', ')}, …?`;ds=[letters[(letters.indexOf(a)+1)%26],letters[(letters.indexOf(a)+2)%26],letters[(letters.indexOf(a)+3)%26],letters[(letters.indexOf(a)+25)%26]];topic='Letter sequences';ex=`Move forward ${step} letters each time. The next letter is ${a}.`;example='Write the alphabet in a row and count the same number of places each time.';}
  else if(block===1){const step=2+n+level,start=3+n;a=start+4*step;const seq=Array.from({length:4},(_,j)=>start+j*step);q=`Find the next number: ${seq.join(', ')}, …?`;ds=[a-step,a+step,a+2*step,a-2*step];topic='Number sequences';ex=`The sequence increases by ${step} each time, so the next number is ${a}.`;example='Subtract neighbouring numbers to discover the rule.';}
  else if(block===2){const shift=1+(n%4),word=['COLD','FISH','LAMP','GOLD','WIND','STAR','MOON','TREE','BOOK','SHIP'][n],coded=word.split('').map(ch=>String.fromCharCode((ch.charCodeAt(0)-65+shift)%26+65)).join('');a=coded;q=`A code moves every letter forward ${shift} place(s) in the alphabet. How is “${word}” written in the code?`;ds=[word,word.split('').reverse().join(''),coded.slice(1)+coded[0],coded.replace(/A/g,'B')];topic='Letter codes';ex=`Move each letter forward ${shift} place(s): ${word} becomes ${coded}.`;example='Use a strip of the alphabet and move each letter by the same number.';}
  else if(block===3){const pairs=[['puppy','dog','kitten','cat'],['bird','nest','bee','hive'],['author','book','composer','music'],['painter','brush','writer','pen'],['winter','cold','summer','warm'],['finger','hand','toe','foot'],['calf','cow','foal','horse'],['key','lock','password','account'],['thermometer','temperature','clock','time'],['seed','plant','egg','bird']];const p=pairs[n];a=p[3];q=`${p[0]} is to ${p[1]} as ${p[2]} is to what?`;ds=[p[1],p[0],p[2],'tree'];topic='Word relationships';ex=`The relationship is ${p[0]} to ${p[1]}; ${p[2]} matches with ${a} in the same way.`;example='Say the relationship in a sentence, then apply the same sentence to the second pair.';}
  else {const groups=[['oak','rose','daisy','tulip','lily'],['square','triangle','circle','rectangle','pentagon'],['January','Monday','March','April','May'],['violin','flute','trumpet','carrot','cello'],['copper','iron','silver','wood','gold'],['eagle','sparrow','shark','robin','blackbird'],['inch','metre','kilogram','centimetre','millimetre'],['novel','poem','chapter','sonnet','haiku'],['red','blue','green','quick','yellow'],['whisper','shout','murmur','speak','silent']];const g=groups[n],odd=['oak','circle','Monday','carrot','wood','shark','kilogram','chapter','quick','silent'];a=odd[n];q=`Which word does not belong with the others: ${g.join(', ')}?`;ds=g.filter(x=>x!==a).slice(0,4);topic='Word classification';ex=`“${a}” is the odd one out because the other four share a category.`;example='Name the group that most of the words belong to, then find the one that does not fit.';}
  out.push(make(`${year}-verbal-${id}`,'Verbal reasoning',topic,q,a,ds,ex,example));
 }
 return out;
};
const nonverbal=year=>{
 const out=[],shapes=['▲','●','■','◆','★','⬟','⬢','○','□','△'];
 for(let i=0;i<50;i++){
  const n=i%10,block=Math.floor(i/10),id=i+1;let q,a,ds,topic,ex,example;
  if(block===0){const step=1+n%3,start=n%shapes.length,seq=Array.from({length:4},(_,j)=>shapes[(start+j*step)%shapes.length]);a=shapes[(start+4*step)%shapes.length];q=`Which symbol comes next: ${seq.join('  ')}  …?`;ds=[shapes[(shapes.indexOf(a)+1)%shapes.length],shapes[(shapes.indexOf(a)+2)%shapes.length],shapes[(shapes.indexOf(a)+3)%shapes.length],shapes[(shapes.indexOf(a)+4)%shapes.length]];topic='Shape sequences';ex=`Move forward ${step} position(s) in the repeating symbol order. The next symbol is ${a}.`;example='Point to each symbol and check how far the pattern jumps.';}
  else if(block===1){const dirs=['↑','→','↓','←'],step=1+n%3,start=n%4,seq=Array.from({length:4},(_,j)=>dirs[(start+j*step)%4]);a=dirs[(start+4*step)%4];q=`An arrow turns in a regular pattern: ${seq.join('  ')}  … Which arrow comes next?`;ds=dirs.filter(x=>x!==a);topic='Rotation';ex=`The arrow turns ${step} quarter-turn(s) clockwise each time. The next direction is ${a}.`;example='Turn a paper arrow by the same angle each time.';}
  else if(block===2){const pairs=[['left','right'],['upper-left','upper-right'],['lower-left','lower-right'],['right','left'],['top-left','top-right'],['bottom-left','bottom-right'],['upper-right','upper-left'],['lower-right','lower-left'],['left edge','right edge'],['right corner','left corner']];const p=pairs[n];a=p[1];q=`A vertical mirror line is placed beside a shape. A small mark on the ${p[0]} will appear on which side in the mirror image?`;ds=['top','bottom','centre',p[0]];topic='Mirror images';ex='A vertical mirror reverses left and right while keeping top and bottom in the same positions.';example='Draw a vertical line and imagine folding the page along it.';}
  else if(block===3){const patterns=[['●','○'],['■','■','□'],['▲','△','△'],['◆','◇','◆','◇'],['★','★','☆'],['○','○','●'],['□','■','■'],['△','▲'],['◇','◆','◇'],['☆','☆','★']];const p=patterns[n];a=p[5%p.length];q=`A sequence of symbols is shaded like this: ${Array.from({length:5},(_,j)=>p[j%p.length]).join('  ')}  … What is the next symbol?`;ds=shapes.filter(x=>x!==a).slice(0,4);topic='Shading patterns';ex=`The shading repeats in a group of ${p.length}. The next symbol is ${a}.`;example='Put a bracket around the smallest group that repeats.';}
  else {const start=2+n,step=1+(n%3),seq=[start,start+step,start+2*step,start+3*step];a=String(start+4*step);q=`The number of dots in four boxes is ${seq.join(', ')}. How many dots will the fifth box contain?`;ds=[String(Number(a)-step),String(Number(a)+step),String(Number(a)+2*step),String(Number(a)-2*step)];topic='Counting patterns';ex=`The number of dots increases by ${step} each time, so the fifth box contains ${a} dots.`;example='Find the difference between two neighbouring boxes and repeat it.';}
  out.push(make(`${year}-nonverbal-${id}`,'Non-verbal reasoning',topic,q,a,ds,ex,example));
 }
 return out;
};
export const examQuestionBank=Object.fromEntries(Object.keys(LEVEL).map(year=>[year,[...maths(year),...english(year),...verbal(year),...nonverbal(year)]]));
