const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults = {name:'Aarav Sharma',degree:'B.Tech Computer Science',year:'3',cgpa:8.2,interest:'Software development',skills:'JavaScript, HTML, CSS, Python, Git',hours:6};
const blankState = () => ({profile:{...defaults},tasks:[],saved:[],resume:'',answers:{},target:'',city:''});
// Accounts saved by older versions have no target or city.
const normaliseState = s => ({...blankState(),...s,profile:{...defaults,...s?.profile}});
let state = blankState();

function save(){ if (typeof queueBackendSave === 'function') queueBackendSave(); }
function toast(text){ const el=$('#toast'); el.textContent=text; el.style.display='block'; clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>el.style.display='none',3500); }
const signedIn = () => typeof backendUser !== 'undefined' && !!backendUser;

/* Skills and matching */
const skillList = () => state.profile.skills.split(',').map(s=>s.trim()).filter(Boolean);
const has = skill => skillList().some(s=>s.toLowerCase()===skill.toLowerCase());
const roles = ROLES.map(r=>({...r,...ROLE_INFO[r.name]}));
const measure = r => { const known=r.skills.filter(has); return {...r,known,missing:r.skills.filter(s=>!has(s)),score:Math.round(known.length/r.skills.length*100)}; };
const matches = () => roles.map(measure).sort((a,b)=>(b.score+(b.domain===state.profile.interest?12:0))-(a.score+(a.domain===state.profile.interest?12:0)));
const target = () => state.target ? measure(roles.find(r=>r.name===state.target)) : matches()[0];
const weeks = r => Math.max(4,Math.ceil((r.missing.length*12+24)/state.profile.hours));
const isSample = () => state.profile.name === defaults.name;
function toggleSkill(skill){
  state.profile.skills = (has(skill) ? skillList().filter(s=>s.toLowerCase()!==skill.toLowerCase()) : [...skillList(),skill]).join(', ');
  save();
}

/* Line diagrams */
const strip = (r,big) => {
  const next=r.missing[0];
  return big
    ? `<ol class="line line-big ${r.key}">${r.skills.map(s=>`<li class="${has(s)?'known':s===next?'next':''}"><span class="stop" aria-hidden="true"></span><span class="stop-name">${s}</span><span class="stop-note">${has(s)?'You know this':s===next?'Next stop':'Later'}</span></li>`).join('')}</ol>`
    : `<span class="line line-mini ${r.key}" role="img" aria-label="${r.known.length} of ${r.skills.length} skills">${r.skills.map(s=>`<i class="${has(s)?'known':''}"></i>`).join('')}</span>`;
};
const linePath = points => points.map(([x,y],i)=>{
  if(!i) return `M${x} ${y}`;
  const after=points[i+1]; if(!after) return `L${x} ${y}`;
  const [px,py]=points[i-1], cut=(ax,ay)=>{const d=Math.hypot(ax-x,ay-y),k=Math.min(18,d/2)/d;return `${(x+(ax-x)*k).toFixed(1)} ${(y+(ay-y)*k).toFixed(1)}`;};
  return `L${cut(px,py)} Q${x} ${y} ${cut(...after)}`;
}).join(' ');
function careerMap(draw){
  const line=target().key;
  return `<p class="swipe-hint">Swipe the map sideways to see every line.</p><div class="map-scroll" tabindex="-1"><svg class="career-map ${draw?'draw':''}" viewBox="-72 -86 1452 766" role="group" aria-label="Career map. Each line is a career and each stop is a skill.">
    ${roles.map((r,i)=>{const end=LINES[r.key].at(-1);return `<g class="map-line ${r.key}" data-line="${r.key}"><path pathLength="1" style="--i:${i}" d="${linePath(LINES[r.key])}"/><circle class="map-end" cx="${end[0]}" cy="${end[1]}" r="11"/><text class="map-role" x="${end[0]+24}" y="${end[1]+7}">${r.name}</text></g>`}).join('')}
    <g class="map-start"><circle cx="54" cy="260" r="20"/><text x="26" y="267" text-anchor="end">You</text></g>
    ${Object.entries(STOPS).map(([name,s])=>{const h=s.h||26,lx=s.lx??s.x,ly=s.ly??(s.below?s.y+h/2+26:s.y-h/2-13);return `<g class="map-stop" role="checkbox" tabindex="0" data-stop="${name}" aria-label="${name}" aria-checked="${has(name)}"><rect class="hit" x="${s.x-48}" y="${s.y-44}" width="96" height="88"/><rect class="dot" x="${s.x-13}" y="${s.y-h/2}" width="26" height="${h}" rx="13"/><path class="tick" d="M${s.x-6} ${s.y}l4 5 8-10"/><text x="${lx}" y="${ly}" text-anchor="${s.anchor||'middle'}">${name}</text></g>`}).join('')}
  </svg></div>`;
}
function illustrativeMap(draw){
  return `<p class="swipe-hint">Swipe the map sideways to see every line.</p><div class="map-scroll" tabindex="-1"><svg class="career-map static ${draw?'draw':''}" viewBox="-72 -86 1452 766" role="img" aria-label="Six careers drawn as metro lines, each skill a stop.">
    ${roles.map((r,i)=>{const end=LINES[r.key].at(-1);return `<g class="map-line ${r.key}" data-line="${r.key}"><path pathLength="1" style="--i:${i}" d="${linePath(LINES[r.key])}"/><circle class="map-end" cx="${end[0]}" cy="${end[1]}" r="11"/><text class="map-role" x="${end[0]+24}" y="${end[1]+7}">${r.name}</text></g>`}).join('')}
    <g class="map-start"><circle cx="54" cy="260" r="20"/><text x="26" y="267" text-anchor="end">Start</text></g>
    ${Object.entries(STOPS).map(([name,s])=>{const h=s.h||26,lx=s.lx??s.x,ly=s.ly??(s.below?s.y+h/2+26:s.y-h/2-13);return `<g class="map-stop-static"><rect class="dot" x="${s.x-13}" y="${s.y-h/2}" width="26" height="${h}" rx="13"/><text x="${lx}" y="${ly}" text-anchor="${s.anchor||'middle'}">${name}</text></g>`}).join('')}
  </svg></div>`;
}
const lineList = () => `<ul class="line-list">${matches().map(r=>`<li data-hover-line="${r.key}" class="${r.name===target().name?'current':''}"><div class="line-name"><strong>${r.name}</strong><span>${r.missing.length?`Next stop: ${r.missing[0]}`:'Every stop covered'}</span></div>${strip(r)}<span class="line-count">${r.known.length} of ${r.skills.length}</span><button class="quiet" data-target="${r.name}" aria-label="Plan the ${r.name} route">Plan this route</button></li>`).join('')}</ul>`;
function refreshMap(){
  $$('[data-stop]').forEach(el=>el.setAttribute('aria-checked',has(el.dataset.stop)));
  const list=$('#line-results'); if(list) list.innerHTML=lineList();
}
function highlight(key){ const map=$('.career-map'); if(!map) return; map.classList.toggle('focused',!!key); $$('.map-line').forEach(l=>l.classList.toggle('on',l.dataset.line===key)); }

/* Navigation */
const nav = [['dashboard','Overview'],['quiz','Career quiz'],['careers','Career map'],['roadmap','My roadmap'],['courses','Courses'],['jobs','Jobs & internships'],['government','Government jobs'],['events','Events'],['resume','Resume check'],['interview','Mock interview'],['profile','My profile']];
$('#nav').innerHTML = nav.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('');
const head = (title,sub) => `<div class="page-head"><h1>${title}</h1><p>${sub}</p></div>`;
const out = (url,text,cls='') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${text}<span class="sr"> (opens in a new tab)</span></a>`;

/* Overview */
function tasks(){ const r=target(); return [
  {id:'profile',title:'Fill in your own profile',detail:'Your skills and hours shape everything else here.',page:'profile'},
  {id:'learn-'+r.name,title:r.missing.length?`Spend one session on ${r.missing[0]}`:'Start a portfolio project',detail:r.missing.length?'One course chapter is enough to begin.':'You have covered every skill on this line.',page:r.missing.length?'courses':'roadmap'},
  {id:'event',title:'Pick one event to attend',detail:'A hackathon, a workshop or a local meetup.',page:'events'},
  {id:'interview',title:'Answer one interview question',detail:'Write it down first, then say it aloud.',page:'interview'}]; }
function dashboard(){
  const r=target(),first=(state.profile.name||'there').split(' ')[0],answered=Object.values(state.answers).filter(a=>a.trim()).length,todo=tasks(),done=todo.filter(t=>state.tasks.includes(t.id)).length;
  return `${isSample()?`<div class="notice"><p>You are looking at a sample student. Take the two-minute quiz to make this yours.</p><a class="button" href="#quiz">Take the quiz</a></div>`:''}
  ${head(`Hi ${esc(first)}. ${r.missing.length?`Next stop: ${r.missing[0]}.`:'You have reached every stop.'}`,`You are on the ${r.name} line with ${r.known.length} of ${r.skills.length} skills covered.`)}
  <section class="panel route-panel">${strip(r,true)}<div class="actions"><a class="button" href="#roadmap">Open my roadmap</a><a class="button quiet" href="#careers">Change line</a></div></section>
  <div class="split"><section class="panel"><div class="panel-head"><h2>This week</h2><span>${done} of ${todo.length} done</span></div><ul class="checklist">${todo.map(t=>`<li class="${state.tasks.includes(t.id)?'done':''}"><input type="checkbox" id="task-${t.page}-${t.id.length}" data-task="${t.id}" ${state.tasks.includes(t.id)?'checked':''}><label for="task-${t.page}-${t.id.length}"><strong>${t.title}</strong><span>${t.detail}</span></label><a href="#${t.page}" aria-label="Open: ${t.title}">Open</a></li>`).join('')}</ul></section>
  <section><h2>Your other lines</h2><ul class="other-lines">${matches().filter(m=>m.name!==r.name).slice(0,3).map(m=>`<li><strong>${m.name}</strong>${strip(m)}<span>${m.known.length} of ${m.skills.length}</span></li>`).join('')}</ul>
  <dl class="facts"><div><dt><a href="#jobs">Saved roles</a></dt><dd>${state.saved.length}</dd></div><div><dt><a href="#interview">Interview answers</a></dt><dd>${answered}</dd></div><div><dt><a href="#roadmap">Plan length</a></dt><dd>${weeks(r)} weeks</dd></div></dl></section></div>`;
}

/* Profile */
function profileFields(p,blankSample){ const v=(key)=>blankSample&&isSample()?'':esc(p[key]); return `
  <div><label for="name">Full name</label><input id="name" name="name" required maxlength="70" autocomplete="name" value="${v('name')}"></div>
  <div><label for="degree">Degree and branch</label><input id="degree" name="degree" required maxlength="100" placeholder="B.Tech Mechanical" value="${v('degree')}"></div>
  <div><label for="year">Year of study</label><select id="year" name="year">${['1','2','3','4','Graduate'].map(y=>`<option ${String(p.year)===y?'selected':''}>${y}</option>`).join('')}</select></div>
  <div><label for="cgpa">CGPA out of 10</label><input type="number" id="cgpa" name="cgpa" min="0" max="10" step="0.01" required value="${v('cgpa')}"></div>
  <div><label for="hours">Hours you can study each week</label><input type="number" id="hours" name="hours" min="1" max="40" required value="${p.hours}"></div>`; }
const skillChips = isOn => `<div class="chips">${ALL_SKILLS.map(s=>`<button type="button" class="chip" data-chip="${s}" aria-pressed="${isOn(s)}">${s}</button>`).join('')}</div>`;
function profile(){ const p=state.profile; return head('My profile','Career matches, your roadmap and course suggestions all come from this page.')+`
  <form id="profile-form" class="panel"><div class="form-grid">${profileFields(p)}<div><label for="interest">Area you are most drawn to</label><select id="interest" name="interest">${DOMAINS.map(i=>`<option ${p.interest===i?'selected':''}>${i}</option>`).join('')}</select></div>
  <div class="full"><label for="skills">Skills you have, separated by commas</label><textarea id="skills" name="skills" rows="3" maxlength="1500">${esc(p.skills)}</textarea><p class="hint">Tap to add or remove a common one.</p>${skillChips(has)}</div></div><button type="submit">Save profile</button></form>
  <p class="hint">CGPA is kept for your own reference. It does not change your matches.</p>
  <div class="actions"><button id="export" class="quiet">Download my data</button><button id="reset" class="quiet">Clear my data and start over</button></div>`; }

/* Quiz */
const freshQuiz = () => ({step:0,picks:[],skills:null});
let quiz = freshQuiz();
const quizScores = () => roles.map(r=>{const why=QUIZ.flatMap((item,i)=>{const pick=item.a[quiz.picks[i]];return pick&&pick[1].includes(r.key)?[pick[0]]:[]});return {...measure(r),points:why.length,why}}).sort((a,b)=>b.points-a.points||b.score-a.score);
function quizPage(){
  const total=QUIZ.length+2,n=quiz.step;
  const progress=`<div class="quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.min(n,total)}">${Array.from({length:total},(_,i)=>`<i class="${i<n?'known':i===n?'next':''}"></i>`).join('')}</div>`;
  const back=n?`<button type="button" class="quiet" data-quiz-back>Back</button>`:'';
  if(n===0) return `<div class="quiz">${progress}<h1>A little about you</h1><form id="quiz-about"><div class="form-grid">${profileFields(state.profile,true)}</div><div class="actions">${back}<button type="submit">Next</button></div></form></div>`;
  if(n<=QUIZ.length){const item=QUIZ[n-1];return `<div class="quiz">${progress}<h1>${item.q}</h1><div class="quiz-options">${item.a.map(([text],i)=>`<button type="button" data-quiz-pick="${i}" aria-pressed="${quiz.picks[n-1]===i}">${text}</button>`).join('')}</div><div class="actions">${back}</div></div>`;}
  if(n===QUIZ.length+1) return `<div class="quiz">${progress}<h1>Which of these have you used?</h1><p>Once is enough. If you are in first year and none apply, leave them all off.</p>${skillChips(s=>quiz.skills.has(s))}<div class="actions">${back}<button type="button" data-quiz-finish>See my line</button></div></div>`;
  const ranked=quizScores(),best=ranked[0],others=ranked.slice(1).filter(r=>r.points).slice(0,2);
  return `<div class="quiz result">${progress}<p>Your answers point to the</p><h1>${best.name} line</h1><p>${best.desc} ${best.points} of your ${QUIZ.length} answers led here:</p><ul class="why">${best.why.map(w=>`<li>${w}</li>`).join('')}</ul><div class="panel">${strip(best,true)}</div><div class="actions"><button type="button" data-quiz-take="${best.name}">Take this line</button>${others.map(o=>`<button type="button" class="quiet" data-quiz-take="${o.name}">${o.name} instead</button>`).join('')}</div><p class="hint">This is a starting point based on five questions, not a test result. You can change lines whenever you like. <button type="button" class="link" data-quiz-restart>Start again</button></p></div>`;
}

/* Career map and roadmap */
function careers(){ return head('Career map','Each line is a career and each stop is a skill. Tap the stops you already know. Where lines meet, one skill counts for both careers.')+`<section class="panel map-panel">${careerMap(false)}</section><div id="line-results">${lineList()}</div><p class="hint">A match counts how many skills on the checklist you have listed. It does not predict hiring.</p>`; }
function roadmap(){ const r=target(); const steps=[
    ['Learn the missing skills',r.missing.length?'Tap a skill once you have used it in practice.':'You have covered this line. Go back over the one you feel least sure about.',r.missing.length?`<div class="chips">${r.missing.map(s=>`<button class="chip" data-learned="${s}">${s}</button>`).join('')}</div><a href="#courses">Find courses for these</a>`:''],
    ['Build one project',`Make ${r.project}.`,''],
    ['Write it into your resume','Say what you built, what you used and what came of it.','<a href="#resume">Check my resume</a>'],
    ['Practise and apply',`Answer the ${r.name} questions, then apply to a few roles each week.`,'<a href="#interview">Practise questions</a> <a href="#jobs">Find openings</a>']];
  const done=steps.filter((_,i)=>state.tasks.includes(`${r.name}-${i}`)).length;
  return head(`${r.name} roadmap`,`About ${weeks(r)} weeks at ${state.profile.hours} hours a week. ${done} of ${steps.length} stages done.`)+`
  <div class="line-pick"><label for="line-select">Line</label><select id="line-select">${roles.map(x=>`<option ${x.name===r.name?'selected':''}>${x.name}</option>`).join('')}</select><label for="pace">Hours a week</label><input type="number" id="pace" min="1" max="40" value="${state.profile.hours}"></div>
  <section class="panel route-panel">${strip(r,true)}</section>
  <ol class="stages ${r.key}">${steps.map(([title,text,extra],i)=>{const id=`${r.name}-${i}`,on=state.tasks.includes(id);return `<li class="${on?'known':''}"><input type="checkbox" id="stage-${i}" data-step="${id}" ${on?'checked':''}><div><label for="stage-${i}">${title}</label><p>${text}</p>${extra}</div></li>`}).join('')}</ol>
  <p class="hint">The estimate allows 12 hours for each missing skill and 24 hours for a project. Treat it as a guide.</p>`; }

/* Courses, jobs, government, events */
function courses(){ const r=target(),first=c=>Math.min(...c[3].map(s=>r.missing.indexOf(s)).filter(i=>i>=0)),now=COURSES.filter(c=>first(c)<Infinity).sort((a,b)=>first(a)-first(b)),later=COURSES.filter(c=>first(c)===Infinity);
  const rowsOf=items=>`<ul class="rows">${items.map(([name,by,url,skills])=>`<li><div><h3>${name}</h3><p>${by}. Covers ${skills.join(', ')}.</p></div>${out(url,'Open course','button quiet')}</li>`).join('')}</ul>`;
  return head('Courses',now.length?`These cover the skills still missing on your ${r.name} line.`:`You have every skill on your ${r.name} line. Here is everything else.`)+(now.length?rowsOf(now):'')+`
  <h2>Courses with certificates</h2><div class="line-pick"><label for="cert-skill">Skill</label><select id="cert-skill">${[...r.missing,...ALL_SKILLS.filter(s=>!r.missing.includes(s))].map(s=>`<option>${s}</option>`).join('')}</select></div><ul class="rows" id="cert-list"></ul>
  <h2>For other careers</h2>${rowsOf(later)}<p class="hint">Check each site for current fees, dates and certificates.</p>`; }
const renderCerts = () => { const skill=$('#cert-skill').value; $('#cert-list').innerHTML=CERTIFICATES.map(([name,text,url])=>`<li><div><h3>${name}</h3><p>${text}</p></div>${out(url(skill),name==='Coursera'?`Search ${skill}`:`Open ${name}`,'button quiet')}</li>`).join(''); };
const cityField = () => `<label for="city">City</label><input id="city" maxlength="60" placeholder="Anywhere in India" autocomplete="address-level2" value="${esc(state.city)}">`;
function jobsPage(){ return head('Jobs and internships','Search live openings on the big job sites, with your role and city already filled in.')+`
  <section class="panel"><div class="line-pick"><label for="job-role">Role</label><select id="job-role">${roles.map(r=>`<option ${r.name===target().name?'selected':''}>${r.name}</option>`).join('')}</select>${cityField()}</div><div class="site-links" id="job-sites"></div></section>
  <h2>Practice listings</h2><p>These six are made up, so you can see how your skills compare with a typical role. Nobody is hiring for them.</p>
  <div class="line-pick"><input id="job-search" aria-label="Search practice listings" placeholder="Search by role, skill or city"><select id="job-type" aria-label="Show"><option>All</option><option>Internship</option><option>Full-time</option><option>Saved</option></select></div><ul id="job-list" class="rows"></ul>`; }
const renderJobSites = () => $('#job-sites').innerHTML=JOB_SITES.map(([name,url])=>out(url($('#job-role').value,state.city),`Search ${name}`,'button')).join('');
function renderJobs(){ const text=$('#job-search').value.trim().toLowerCase(),type=$('#job-type').value;
  const list=JOBS.filter(j=>[j.title,j.company,j.type,j.location,...j.skills].join(' ').toLowerCase().includes(text)&&(type==='All'||type===j.type||(type==='Saved'&&state.saved.includes(j.id))));
  $('#job-list').innerHTML=list.map(j=>{const on=state.saved.includes(j.id);return `<li><div><h3>${j.title}</h3><p>${j.company}, ${j.location}. ${j.type}.</p><p>You have ${j.skills.filter(has).length} of ${j.skills.length}: ${j.skills.map(s=>has(s)?`<b>${s}</b>`:s).join(', ')}</p></div><button class="quiet" data-save="${j.id}" aria-pressed="${on}">${on?'Saved':'Save'}</button></li>`}).join('')||`<li class="empty">${type==='Saved'?'You have not saved any listings yet.':'Nothing matches that search. Try a skill such as Python.'}</li>`; }
function government(){ const group=(title,level)=>`<h2>${title}</h2><ul class="rows">${GOVERNMENT.filter(g=>g[3]===level).map(([name,text,url])=>`<li><div><h3>${name}</h3><p>${text}</p></div>${out(url,'Open site','button quiet')}</li>`).join('')}</ul>`;
  return head('Government jobs','Official sites only. Read each notice for its dates, age limits and degree rules.')+group('Across India','Central')+group('State commissions','State'); }
function events(){ return head('Events','Hackathons, workshops and meetups are the quickest way to see how the work is really done.')+`
  <section class="panel"><div class="line-pick">${cityField()}<label for="topic">Topic</label><select id="topic"><option>Tech</option><option>Design</option><option>Engineering</option><option>Career fair</option><option>Startup</option></select></div></section><ul class="rows" id="event-list"></ul>`; }
const renderEvents = () => $('#event-list').innerHTML=EVENT_SITES.map(([name,text,url,cta])=>`<li><div><h3>${name}</h3><p>${text}</p></div>${out(url(state.city,$('#topic').value),cta,'button quiet')}</li>`).join('');

/* Resume */
function resume(){ return head('Resume check','Paste your resume. You get notes on each line, checked against your career line. The text is not sent to any AI service.')+`
  <div class="split"><section class="panel"><label for="resume-text">Resume text</label><textarea id="resume-text" rows="20" maxlength="30000" placeholder="Paste your education, skills, projects and experience">${esc(state.resume)}</textarea><div class="actions"><button id="review-resume">Check my resume</button><button class="quiet" id="download-resume">Download as text</button></div></section><section id="resume-feedback" aria-live="polite"><p class="hint">Your notes will appear here.</p></section></div>`; }
const ACTION = /\b(built|designed|implemented|analy[sz]ed|developed|led|created|tested|wrote|launched|improved|reduced|automated|organi[sz]ed|taught|assembled|fabricated|simulated)\b/i;
function lineNotes(text){
  return text.split('\n').map(l=>l.trim()).filter(l=>/^[-•*▪–]/.test(l)||l.split(/\s+/).length>=6).map(l=>{
    const line=l.replace(/^[-•*▪–]\s*/,''),notes=[],weak=line.match(/^(responsible for|worked on|helped(?: with| to)?|participated in|involved in|was part of|did)\b/i);
    if(weak) notes.push(`“${weak[0]}” hides what you did. Start with a verb such as built, designed, tested or analysed.`);
    else if(/^(I|my|we)\b/i.test(line)) notes.push('Drop the “I” or “we” and start with the verb.');
    if(ACTION.test(line)&&!/\d/.test(line)) notes.push('Add a number if you have a true one: users, hours, records, marks or size.');
    if(line.split(/\s+/).length>32) notes.push('This is long. Split it into two lines.');
    return {line,notes};
  }).filter(x=>x.notes.length).slice(0,8);
}
function reviewResume(){
  const text=$('#resume-text').value.trim(),box=$('#resume-feedback');
  if(text.length<50){box.innerHTML='<p>Add at least 50 characters first. A name, a degree and one project is enough to start.</p>';return;}
  state.resume=text;save();
  const r=target(),mentions=s=>new RegExp(`(^|[^a-z0-9])${s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}($|[^a-z0-9+])`,'i').test(text);
  const checks=[[/education|degree|b\.?\s?tech|university|college/i,'An education section with your degree and year'],[/project/i,'A projects section'],[/skills|technologies/i,'A skills section'],[ACTION,'Lines that start with a clear verb'],[/\d+\s*(%|\+|users|hours|records|tests|people|members)/i,'At least one real number'],[/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,'An email address']];
  const missing=checks.filter(([re])=>!re.test(text)),unsaid=r.skills.filter(s=>has(s)&&!mentions(s)),found=r.skills.filter(mentions),notes=lineNotes(text);
  box.innerHTML=`<h2>${checks.length-missing.length} of ${checks.length} basics are there</h2>${missing.length?`<p>Still to add:</p><ul>${missing.map(([,t])=>`<li>${t}</li>`).join('')}</ul>`:'<p>All the basics are covered.</p>'}
  <h2>For a ${r.name}</h2><p>${found.length?`You mention ${found.join(', ')}.`:'None of the skills for this career appear yet.'}${unsaid.length?` Your profile also lists ${unsaid.join(', ')}, but the resume does not say so.`:''}</p>
  <h2>Line by line</h2>${notes.length?`<ul class="line-notes">${notes.map(n=>`<li><q>${esc(n.line.length>110?n.line.slice(0,110)+'…':n.line)}</q>${n.notes.map(t=>`<p>${t}</p>`).join('')}</li>`).join('')}</ul>`:'<p>No changes to suggest. Ask a friend to read it for clarity.</p>'}
  <p class="hint">A pattern that works: built [what] with [tools] for [who], which [result]. Only use results you can back up. This is not an ATS score.</p>`;
}

/* Interview */
let qi = 0;
const questionSet = () => [...COMMON_QUESTIONS.map((text,i)=>({key:String(i),text})),...target().questions.map((text,i)=>({key:`${target().name}-${i}`,text}))];
function interview(){ const set=questionSet(),item=set[qi]; return head('Mock interview',`Four common questions, then three for a ${target().name}. Feedback looks at structure only. Nothing is recorded.`)+`
  <div class="question-tabs" role="group" aria-label="Questions">${set.map((x,i)=>`<button data-question="${i}" class="${state.answers[x.key]?.trim()?'answered':''}" aria-pressed="${i===qi}" aria-label="Question ${i+1}${state.answers[x.key]?.trim()?', answered':''}">${i+1}</button>`).join('')}</div>
  <div class="split"><section class="panel"><h2>${item.text}</h2><label for="answer">Your answer</label><textarea id="answer" rows="10" maxlength="10000" placeholder="${qi<4?'What was happening, what was your job, what did you do, what came of it?':'Explain it the way you would to a classmate.'}">${esc(state.answers[item.key]||'')}</textarea><div class="actions"><button id="feedback-answer">Get feedback</button><button class="quiet" id="next-question">${qi===set.length-1?'Back to question 1':'Next question'}</button></div></section><section id="interview-feedback" aria-live="polite"><p class="hint">${qi<4?'A good answer covers the situation, your task, what you did and the result.':'A good answer defines the idea, gives an example and says when you would use it.'}</p></section></div>`; }
function reviewAnswer(){
  const text=$('#answer').value.trim(),count=text.split(/\s+/).filter(Boolean).length,story=qi<4; state.answers[questionSet()[qi].key]=text;save();
  if(count<20){$('#interview-feedback').innerHTML=`<p>That is ${count} ${count===1?'word':'words'}. Write at least 20 to get feedback.</p>`;return;}
  const checks=story?[[/project|team|during|when|situation|semester|internship/i,'You set the scene.','Say where and when this happened.'],[/\bI\b/,'You say what you did yourself.','Use “I” for your own part, so it does not get lost in “we”.'],[/implemented|built|created|analy[sz]ed|designed|tested|decided|wrote|asked|fixed/i,'You describe an action.','Name one thing you actually did.'],[/result|learned|learnt|improved|reduced|delivered|achieved|finally|because of/i,'You say how it ended.','Finish with the result, or what you learned.']]
    :[[/\b(is|are|means|refers)\b/i,'You define the idea.','Start with a one-line definition.'],[/example|for instance|such as|like when|suppose/i,'You give an example.','Add one concrete example.'],[/because|so that|therefore|which means/i,'You give a reason.','Say why, not only what.'],[/\b(if|when|unless|but|however|instead)\b/i,'You mention when it applies.','Say when you would choose something else.']];
  $('#interview-feedback').innerHTML=`<h2>${checks.filter(([re])=>re.test(text)).length} of 4 parts are there</h2><ul class="verdicts">${checks.map(([re,yes,no])=>re.test(text)?`<li class="yes">${yes}</li>`:`<li class="no">${no}</li>`).join('')}</ul><p>${count} words. ${count>220?'That is over a minute and a half aloud. Cut it to one main example.':'Now say it aloud once without reading.'}</p>`;
}

/* Landing */
function landing(){ return `<section class="hero"><div class="hero-text"><h1>Find your career line, and the next stop on it.</h1><div><p>CareerBridge maps six engineering careers as metro lines and your skills as stops, so you always know where you are and what to learn next.</p><div class="actions"><button class="button" data-open-account>Get started — it's free</button></div></div></div>
  <div class="map-panel">${illustrativeMap(true)}</div></section>
  <section class="features" id="platform"><h2>What we provide</h2><div class="feature-grid">${[['Career quiz','Five quick questions about your interests, marks and skills point you to a career to start on.'],['Career map','Six engineering careers drawn as metro lines, with every skill as a stop, so you can see what you know and what is next.'],['Roadmap','The missing skills, one project, a resume pass and interview practice, with a time estimate for your pace.'],['Courses','Free courses matched to your missing skills, plus certificate options from NPTEL, SWAYAM, Coursera and Google.'],['Jobs & internships','Live searches on LinkedIn, Naukri, Internshala and Indeed, opened with your role and city already filled in.'],['Government jobs','Official central and state recruitment sites, gathered in one place.'],['Events','Hackathons, workshops and local meetups from Unstop, Devfolio and Eventbrite.'],['Resume & interview','Line-by-line resume notes, and interview questions specific to your career, with structure feedback.']].map(([t,d])=>`<article><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
  <section class="how" id="how-it-works"><h2>From “what now?” to ready</h2><ol class="journey">${[['Answer the quiz','Interests, marks, skills and the hours you have.'],['Get your line','The career your answers point to, and why.'],['Learn what is missing','Courses from NPTEL, SWAYAM, Coursera and free docs.'],['Get out there','Live openings, government notices and events near you.'],['Practise','Line-by-line resume notes and mock interview questions.']].map(([t,d])=>`<li><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol><p class="loop">Each skill you pick up moves you along the map, and the plan changes with it.</p></section>
  <section class="faq" id="questions"><h2>Before you start</h2><div>${[['Is it only for computer science students?','No. The map covers software, data, design, electronics and mechanical careers. More lines can be added.'],['Does it use AI?','Not yet. Matches, resume notes and interview feedback come from fixed rules, so you can see why you got each suggestion.'],['Are the jobs real?','Search buttons open live results on LinkedIn, Naukri, Internshala and Indeed. Six practice listings inside the workspace are made up and say so.'],['Do I need an account?','Yes. Sign in or create a free account to use the quiz, map, roadmap and every other tool here, and to keep your progress.'],['Will this get me a job?','It can show you what to learn and help you prepare. It cannot promise an interview or an offer.']].map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>
  <section class="board"><p>Ready when you are</p><h2>Sign in to begin</h2><button class="button" data-open-account>Create a free account</button></section>`; }

function initScrollReveal(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!('IntersectionObserver' in window)) return;
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{entry.target.classList.toggle('is-visible',entry.isIntersecting)})},{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
  [$$('.feature-grid article'),$$('.journey li'),$$('.faq details')].forEach(list=>list.forEach((el,i)=>{el.classList.add('scroll-reveal');el.style.setProperty('--reveal-delay',Math.min(i,4)*70+'ms');observer.observe(el)}));
  [$('.features h2'),$('.how h2'),$('.faq h2'),$('.board')].filter(Boolean).forEach(el=>{el.classList.add('scroll-reveal');observer.observe(el)});
}

/* Rendering */
const pages = {dashboard,quiz:quizPage,careers,roadmap,courses,jobs:jobsPage,resume,interview,government,events,profile};
let mapDrawn = false;
function render(){
  let page=location.hash.slice(1)||'home'; if(page!=='home'&&!pages[page]) page='home';
  if(page!=='home'&&!backendReady){ document.body.classList.remove('home-view'); $('#main').innerHTML='<p class="hint">Loading…</p>'; return; }
  if(page!=='home'&&!signedIn()){ if(location.hash!=='#home') history.replaceState(null,'','#home'); page='home'; }
  if(page==='quiz'&&quiz.step>QUIZ.length&&!quiz.skills) quiz=freshQuiz();
  document.body.classList.toggle('home-view',page==='home');
  document.title=page==='home'?'CareerBridge':`${nav.find(n=>n[0]===page)[1]} | CareerBridge`;
  $$('#nav a').forEach(a=>{ if(a.hash==='#'+page) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  if(page==='home'){ $('#main').innerHTML=landing(); const map=$('.career-map'); if(mapDrawn||document.hidden) map.classList.remove('draw'); else setTimeout(()=>map.classList.remove('draw'),1800); mapDrawn=true; initScrollReveal(); return; }
  $('#main').innerHTML=pages[page]();
  if(page==='jobs'){ renderJobs(); renderJobSites(); }
  if(page==='courses') renderCerts();
  if(page==='events') renderEvents();
}
// Redraw the page in place and put keyboard focus back where it was.
function rerender(){
  const el=document.activeElement,attr=el&&[...el.attributes].find(a=>a.name==='id'||a.name.startsWith('data-'));
  render(); if(attr) document.querySelector(`[${attr.name}="${CSS.escape(attr.value)}"]`)?.focus({preventScroll:true});
}
function readAbout(form){
  const d=Object.fromEntries(new FormData(form));
  if(!d.name.trim()||!d.degree.trim()){ toast('Add your name and your degree.'); return null; }
  return {...state.profile,...d,name:d.name.trim(),degree:d.degree.trim(),cgpa:Number(d.cgpa),hours:Number(d.hours)};
}
const go = page => { if(location.hash==='#'+page) render(); else location.hash=page; };

document.addEventListener('submit',e=>{
  if(e.target.id==='profile-form'){ e.preventDefault(); const p=readAbout(e.target); if(!p) return; if(p.interest!==state.profile.interest) state.target=''; state.profile=p; save(); toast(signedIn()?'Profile saved.':'Profile updated. Sign in to keep it.'); go('dashboard'); }
  if(e.target.id==='quiz-about'){ e.preventDefault(); const p=readAbout(e.target); if(!p) return; quiz.skills??=new Set(isSample()?[]:ALL_SKILLS.filter(has)); quiz.about=p; quiz.step++; render(); window.scrollTo(0,0); }
});
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(link){ const dest=link.getAttribute('href').slice(1); if(dest!=='home'&&pages[dest]&&!signedIn()){ e.preventDefault(); showAccount(); return; } }
  const stop=e.target.closest('[data-stop]'); if(stop){ toggleSkill(stop.dataset.stop); refreshMap(); return; }
  const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
  if('openAccount' in d){ showAccount(); return; }
  if(d.scroll) document.getElementById(d.scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  if(d.target){ state.target=d.target; save(); go('roadmap'); }
  if(d.learned){ toggleSkill(d.learned); render(); $('#main h1').focus?.(); toast(`${d.learned} added to your skills.`); }
  if(d.chip){ const on=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed',on);
    if(location.hash==='#quiz') quiz.skills[on?'add':'delete'](d.chip);
    else { const box=$('#skills'),list=box.value.split(',').map(s=>s.trim()).filter(s=>s&&s.toLowerCase()!==d.chip.toLowerCase()); box.value=(on?[...list,d.chip]:list).join(', '); } }
  if(d.quizPick){ quiz.picks[quiz.step-1]=Number(d.quizPick); quiz.step++; render(); window.scrollTo(0,0); $('#main button, #main input')?.focus({preventScroll:true}); }
  if('quizBack' in d){ quiz.step--; render(); }
  if('quizRestart' in d){ quiz=freshQuiz(); render(); window.scrollTo(0,0); }
  if('quizFinish' in d){
    const extra=isSample()?[]:skillList().filter(s=>!ALL_SKILLS.some(a=>a.toLowerCase()===s.toLowerCase()));
    state.profile={...quiz.about,skills:[...quiz.skills,...extra].join(', ')}; quiz.step++;
    const best=quizScores()[0]; state.profile.interest=best.domain; state.target=best.name; if(!state.tasks.includes('profile')) state.tasks=[...state.tasks,'profile']; save(); render(); window.scrollTo(0,0); }
  if(d.quizTake){ state.target=d.quizTake; state.profile.interest=ROLES.find(r=>r.name===d.quizTake).domain; quiz=freshQuiz(); save(); go('roadmap'); }
  if(d.save){ const id=Number(d.save); state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id]; save(); renderJobs(); $(`[data-save="${id}"]`)?.focus(); }
  if(d.question){ qi=Number(d.question); rerender(); }
  if(b.id==='next-question'){ qi=(qi+1)%questionSet().length; rerender(); }
  if(b.id==='feedback-answer') reviewAnswer();
  if(b.id==='review-resume') reviewResume();
  if(b.id==='download-resume'){ const t=$('#resume-text').value.trim(); if(!t){ toast('Add your resume text first.'); return; } download('my-resume.txt',t); }
  if(b.id==='export') download('careerbridge-data.json',JSON.stringify(state,null,2));
  if(b.id==='reset'&&confirm('Delete your profile, answers and progress, and take the quiz again?')){ state={...blankState(),profile:{...defaults,name:'',degree:'',skills:'',interest:'',cgpa:''}}; quiz=freshQuiz(); qi=0; save(); location.hash='quiz'; toast('Your data was cleared.'); }
});
document.addEventListener('keydown',e=>{ const stop=e.target.closest?.('[data-stop]'); if(stop&&(e.key===' '||e.key==='Enter')){ e.preventDefault(); toggleSkill(stop.dataset.stop); refreshMap(); } });
document.addEventListener('change',e=>{
  const t=e.target,id=t.dataset.task||t.dataset.step;
  if(id){ state.tasks=t.checked?[...new Set([...state.tasks,id])]:state.tasks.filter(x=>x!==id); save(); rerender(); }
  if(t.id==='line-select'){ state.target=t.value; qi=0; save(); rerender(); }
  if(t.id==='pace'){ const h=Number(t.value); if(!Number.isInteger(h)||h<1||h>40){ toast('Choose between 1 and 40 whole hours.'); t.value=state.profile.hours; return; } state.profile.hours=h; save(); rerender(); }
  if(t.id==='job-role') renderJobSites();
  if(t.id==='job-type') renderJobs();
  if(t.id==='cert-skill') renderCerts();
  if(t.id==='topic') renderEvents();
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='answer'){ state.answers[questionSet()[qi].key]=t.value; save(); }
  if(t.id==='resume-text'){ state.resume=t.value; save(); }
  if(t.id==='city'){ state.city=t.value; save(); if($('#job-sites')) renderJobSites(); if($('#event-list')) renderEvents(); }
  if(t.id==='job-search') renderJobs();
  if(t.id==='skills') $$('[data-chip]').forEach(c=>c.setAttribute('aria-pressed',t.value.split(',').some(s=>s.trim().toLowerCase()===c.dataset.chip.toLowerCase())));
});
for(const [on,key] of [['mouseover',true],['mouseout',false],['focusin',true],['focusout',false]]) document.addEventListener(on,e=>{ const row=e.target.closest?.('[data-hover-line]'); if(row) highlight(key?row.dataset.hoverLine:null); });
window.addEventListener('hashchange',()=>{ render(); window.scrollTo(0,0); $('#nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'}); });
function download(name,text){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); }
render();
