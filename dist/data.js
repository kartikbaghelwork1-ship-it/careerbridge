// Career checklists. The ROLES value is strict JSON: tests compare it with ROLES in backend/core.py.
const ROLES = [
  {"name":"Frontend Developer","domain":"Software development","skills":["HTML","CSS","JavaScript","React","Git","Testing"]},
  {"name":"Data Analyst","domain":"Data & analytics","skills":["Python","SQL","Excel","Statistics","Visualization","Communication"]},
  {"name":"UX Designer","domain":"Design","skills":["Figma","Research","Prototyping","Accessibility","Communication","Testing"]},
  {"name":"Backend Developer","domain":"Software development","skills":["Python","SQL","APIs","Databases","Git","Testing"]},
  {"name":"Embedded Engineer","domain":"Electronics & hardware","skills":["C++","Circuits","Arduino","PCB design","Git","Testing"]},
  {"name":"Mechanical Engineer","domain":"Mechanical & manufacturing","skills":["CAD","Mechanics","Materials","Manufacturing","Simulation","Communication"]}
];
const ROLE_INFO = {
  'Frontend Developer': {key:'fe', desc:'Build the screens people see and use on the web.', project:'a small web app, deployed live, with a README and a few tests', questions:['How does a browser turn HTML, CSS and JavaScript into the page you see?','A page works on your laptop but breaks on a phone. How do you find out why?','How would you make a form usable for someone who only uses a keyboard?']},
  'Data Analyst': {key:'da', desc:'Turn raw data into answers a team can act on.', project:'an analysis of a public dataset, with a dashboard and written findings', questions:['A dataset has missing and duplicate rows. What do you do before analysing it?','Explain the difference between correlation and causation with an example.','How would you present a result to someone who does not read charts often?']},
  'UX Designer': {key:'ux', desc:'Work out what people need, then design it with them.', project:'a redesign of one app flow, backed by five user interviews and a clickable prototype', questions:['How would you research a problem when you only have one week?','A tester says your design is confusing. What do you ask next?','Tell me about an app you think is badly designed. What would you change first?']},
  'Backend Developer': {key:'be', desc:'Build the services and data behind an app.', project:'an API with a database, login, tests and setup steps in the README', questions:['What happens between a client sending a request and getting a response?','How would you store passwords safely, and why that way?','An API has become slow. How do you find the cause?']},
  'Embedded Engineer': {key:'em', desc:'Write the code that runs inside real devices.', project:'a working sensor device with a circuit diagram, code and a short demo video', questions:['When would you use an interrupt instead of polling?','Your circuit works on a breadboard but not on the PCB. What do you check?','How do you write code for a device with very little memory?']},
  'Mechanical Engineer': {key:'me', desc:'Design parts and machines that can actually be made.', project:'a CAD model of a working part, with a simulation and a note on how to manufacture it', questions:['How do you choose a material for a part that takes repeated load?','Explain the difference between stress and strain with an example.','Your design is strong enough but too expensive to make. What do you change?']}
};
const DOMAINS = [...new Set(ROLES.map(r => r.domain))];
const ALL_SKILLS = [...new Set(ROLES.flatMap(r => r.skills))];

// Metro map geometry: one stop per skill. Skills used by more than one career are interchanges.
const STOPS = {
  'C++':{x:170,y:-40},'Circuits':{x:290,y:-40},'Arduino':{x:410,y:-40},'PCB design':{x:530,y:-40},
  'HTML':{x:270,y:80},'CSS':{x:385,y:80},'JavaScript':{x:500,y:80},'React':{x:612,y:80},
  'Python':{x:255,y:260,h:40},'SQL':{x:380,y:260,h:40},'APIs':{x:530,y:196},'Databases':{x:655,y:196},
  'Git':{x:790,y:184,h:52,below:true},'Testing':{x:930,y:190,h:64,lx:944,anchor:'end'},
  'Excel':{x:530,y:340},'Statistics':{x:645,y:340},'Visualization':{x:762,y:340},
  'Communication':{x:870,y:410,h:30,lx:842,ly:416,anchor:'end'},
  'Figma':{x:350,y:510},'Research':{x:470,y:510},'Prototyping':{x:595,y:510},'Accessibility':{x:722,y:510},
  'CAD':{x:170,y:630},'Mechanics':{x:290,y:630},'Materials':{x:415,y:630},'Manufacturing':{x:553,y:630},'Simulation':{x:692,y:630}
};
const LINES = {
  em:[[48,260],[48,20],[108,-40],[568,-40],[780,172],[934,172],[1096,10],[1150,10]],
  fe:[[60,260],[240,80],[674,80],[778,184],[940,184],[1034,90],[1150,90]],
  be:[[60,254],[430,254],[488,196],[1150,196]],
  da:[[60,266],[420,266],[494,340],[800,340],[960,500],[1150,500]],
  ux:[[60,260],[310,510],[770,510],[930,350],[930,208],[960,208],[1052,300],[1150,300]],
  me:[[48,260],[48,570],[108,630],[810,630],[870,570],[870,410],[1150,410]]
};

const COURSES = [
  ['HTML, CSS and JavaScript','MDN Web Docs','https://developer.mozilla.org/en-US/docs/Learn_web_development',['HTML','CSS','JavaScript','Accessibility']],
  ['React from the start','React documentation','https://react.dev/learn',['React']],
  ['Python tutorial','Python documentation','https://docs.python.org/3/tutorial/',['Python','APIs']],
  ['SQL in your browser','SQLBolt','https://sqlbolt.com/',['SQL','Databases']],
  ['Pro Git','Git documentation','https://git-scm.com/book/en/v2',['Git']],
  ['Testing web apps','MDN Web Docs','https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing',['Testing']],
  ['Excel and Power BI','Microsoft Learn','https://learn.microsoft.com/training/',['Excel','Visualization']],
  ['Statistics and probability','Khan Academy','https://www.khanacademy.org/math/statistics-probability',['Statistics']],
  ['Design and prototyping','Figma resource library','https://www.figma.com/resource-library/',['Figma','Research','Prototyping']],
  ['Speaking and writing','OpenLearn','https://www.open.edu/openlearn/',['Communication']],
  ['Modern C++','LearnCpp','https://www.learncpp.com/',['C++']],
  ['Electrical engineering basics','Khan Academy','https://www.khanacademy.org/science/electrical-engineering',['Circuits']],
  ['Arduino guides','Arduino documentation','https://docs.arduino.cc/learn/',['Arduino']],
  ['PCB design with KiCad','KiCad documentation','https://docs.kicad.org/',['PCB design']],
  ['CAD with FreeCAD','FreeCAD tutorials','https://wiki.freecad.org/Tutorials',['CAD']],
  ['Mechanics and materials','MIT OpenCourseWare','https://ocw.mit.edu/search/?q=mechanics+of+materials',['Mechanics','Materials','Manufacturing']],
  ['Engineering simulation','SimScale documentation','https://www.simscale.com/docs/',['Simulation']]
];
const q = encodeURIComponent;
const CERTIFICATES = [
  ['NPTEL','Courses from IITs and IISc, with an optional certificate exam.',()=>'https://nptel.ac.in/courses'],
  ['SWAYAM','The Government of India course platform.',()=>'https://swayam.gov.in/'],
  ['Coursera','University and company courses.',skill=>'https://www.coursera.org/search?query='+q(skill)],
  ['Google Career Certificates','Job-focused certificates from Google.',()=>'https://grow.google/certificates/']
];
const JOB_SITES = [
  ['LinkedIn',(role,city)=>`https://www.linkedin.com/jobs/search/?keywords=${q(role)}&location=${q(city||'India')}`],
  ['Naukri',(role,city)=>`https://www.naukri.com/${slug(role)}-jobs${city?'-in-'+slug(city):''}`],
  ['Internshala',role=>`https://internshala.com/internships/keywords-${q(role)}/`],
  ['Indeed',(role,city)=>`https://in.indeed.com/jobs?q=${q(role)}&l=${q(city||'India')}`]
];
const slug = text => text.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const EVENT_SITES = [
  ['Unstop','Hackathons, case competitions and student challenges.',()=>'https://unstop.com/hackathons','Find hackathons'],
  ['Unstop workshops','Workshops and webinars open to students.',()=>'https://unstop.com/workshops-webinars','Find workshops'],
  ['Devfolio','Hackathons run by colleges and developer groups across India.',()=>'https://devfolio.co/hackathons','Find hackathons'],
  ['Eventbrite','Talks, meetups and fairs near you.',(city,topic)=>`https://www.eventbrite.com/d/india--${slug(city)||'india'}/${slug(topic)}/`,'See events'],
  ['Google Maps','Places that host events, such as maker spaces and tech parks.',(city,topic)=>`https://www.google.com/maps/search/${q(topic+' events in '+(city||'India'))}`,'Open the map']
];
const GOVERNMENT = [
  ['National Career Service','Jobs, apprenticeships and career counselling across sectors.','https://www.ncs.gov.in/','Central'],
  ['UPSC','Civil services, engineering services and other central exams.','https://upsc.gov.in/','Central'],
  ['Staff Selection Commission','Recruitment exams for central government posts, including Junior Engineer.','https://ssc.gov.in/','Central'],
  ['Employment News','The weekly government list of vacancies.','https://employmentnews.gov.in/','Central'],
  ['ISRO careers','Scientist, engineer and technical posts.','https://www.isro.gov.in/Careers.html','Central'],
  ['Apprenticeship India','Paid apprenticeships with employers.','https://www.apprenticeshipindia.gov.in/','Central'],
  ['Uttar Pradesh PSC','State recruitment notices.','https://uppsc.up.nic.in/','State'],
  ['Maharashtra PSC','State recruitment notices.','https://mpsc.gov.in/','State'],
  ['Bihar PSC','State recruitment notices.','https://bpsc.bihar.gov.in/','State'],
  ['Karnataka PSC','State recruitment notices.','https://kpsc.kar.nic.in/','State'],
  ['Tamil Nadu PSC','State recruitment notices.','https://www.tnpsc.gov.in/','State']
];
// Sample listings for practice. They are not open vacancies.
const JOBS = [
  {id:1,title:'Frontend Developer Intern',company:'Studio North',type:'Internship',location:'Remote',skills:['JavaScript','React','Git']},
  {id:2,title:'Junior Data Analyst',company:'Insight Labs',type:'Full-time',location:'Bengaluru',skills:['Python','SQL','Excel']},
  {id:3,title:'Product Design Intern',company:'Form Studio',type:'Internship',location:'Hybrid',skills:['Figma','Research','Prototyping']},
  {id:4,title:'Backend Engineering Intern',company:'BuildWorks',type:'Internship',location:'Remote',skills:['Python','APIs','Git']},
  {id:5,title:'Embedded Systems Trainee',company:'Voltline Devices',type:'Full-time',location:'Pune',skills:['C++','Arduino','Circuits']},
  {id:6,title:'Mechanical Design Intern',company:'Torque Works',type:'Internship',location:'Chennai',skills:['CAD','Materials','Simulation']}
];
const COMMON_QUESTIONS = ['Tell me about a project you are proud of. What did you personally do?','Describe a hard problem you solved. How did you decide what to try?','Tell me about a time your team disagreed. What did you do?','How would you learn a tool you have never used for a new project?'];

// Career quiz: each option adds one point to the careers listed with it.
const QUIZ = [
  {q:'You have a free Saturday and a laptop. What sounds most fun?',a:[['Making a web page for a friend’s band',['fe','ux']],['Finding patterns in cricket or film data',['da']],['Writing a bot that does a boring task for you',['be']],['Getting a sensor or motor to respond to code',['em']],['Modelling a part you could 3D print',['me']]]},
  {q:'Which class would you not skip?',a:[['Web or app development',['fe','be']],['Statistics or maths',['da']],['Design or psychology',['ux']],['Digital electronics',['em']],['Machines, materials or thermodynamics',['me']]]},
  {q:'Something at home stops working. What do you do first?',a:[['Open it up and look at the moving parts',['me']],['Test the wiring and the board',['em']],['List what changed and test one cause at a time',['be','da']],['Ask who uses it, and how it usually goes wrong',['ux']],['Check the app or the screen that controls it',['fe']]]},
  {q:'Which job in a group project do you end up with?',a:[['Making it look right and work on every phone',['fe']],['Making the numbers make sense',['da']],['Talking to users and sketching ideas',['ux']],['Making sure the system does not break',['be']],['Building the physical model',['em','me']]]},
  {q:'What would make you proudest?',a:[['Thousands of people using a screen I built',['fe','ux']],['A decision changed because of my analysis',['da']],['A system that runs for a year without failing',['be','em']],['A machine on a factory floor that I designed',['me']],['Someone saying “that was so easy to use”',['ux']]]}
];
