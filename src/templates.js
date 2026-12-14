/* Project plan templates: carried over from Quest Deck v1 */
const COLORS=['c1','c2','c3','c4','c5','c6'];
const sizeFromEst=h=>h<=0.5?'S':h<=2?'M':'L';
const fmtH=h=>h?(h<1?Math.round(h*60)+'m':(+(+h).toFixed(2))+'h'):'';
// Entry: [title, startDay, days, hours, subTasks?, startsAfterPrevious?]  ·  'M:Name' = milestone that lands when its phase finishes.
const TPLS=[
 {id:'ministry',name:'Ministry project or event',blurb:'Outreach, camp, youth night or kids programme with a team',cat:'Ministry',phases:[
  ['Vision and prayer',[['Pray and seek direction with the core team',0,3,1],['Write the purpose and who it is for',3,3,1.5,0,1],['Set goals and how we will measure fruit',6,4,1.5,['Attendance and new-contact target','Volunteer target','Budget limit'],1],'M:Vision approved']],
  ['Team and roles',[['Recruit core team and volunteers',10,10,3,['List the roles needed','Invite people one by one','Hold the first team meeting']],['Agree child safety and permissions',10,6,2],['Assign a leader for each area',20,3,1,0,1],'M:Team confirmed']],
  ['Plan and prepare',[['Book the venue and date',14,7,2],['Plan the programme and run sheet',23,10,4,['Draft the run sheet','Worship and teaching plan','Activities and games'],1],['Budget and purchases',23,12,3,['Cost list','Get approval','Buy supplies']],['Promotion and invitations',30,14,3,['Design the poster or post','Share in church and groups','Invite people personally']],'M:Ready to go']],
  ['Run it',[['Final briefing and set-up',45,2,3],['Event day',47,1,6,0,1],'M:Event done']],
  ['Follow-up and review',[['Thank volunteers and guests',48,3,1.5],['Follow up with every new person',48,8,4,['Message each person within 48 hours','Invite them to a next step','Hand over to small group leaders']],['Review: what worked and what to change',54,2,1.5],'M:Project closed']]]},
 {id:'teaching',name:'Teaching or sermon series',blurb:'Plan, write and deliver a series of talks',cat:'Ministry',phases:[
  ['Plan the series',[['Pray and choose the theme and passages',0,4,2],['Outline each session in one line',4,4,2,0,1],['Set the dates and format',6,3,1],'M:Series outlined']],
  ['Prepare sessions',[['Write session 1',8,6,5,['Study the passage','Outline and stories','Slides or handout','Practise out loud']],['Write session 2',14,6,5,['Study the passage','Outline and stories','Slides or handout','Practise out loud']],['Write session 3',20,6,5,['Study the passage','Outline and stories','Slides or handout','Practise out loud']],['Write session 4',26,6,5,['Study the passage','Outline and stories','Slides or handout','Practise out loud']],'M:All sessions ready']],
  ['Deliver and follow up',[['Share the promo and discussion questions',10,20,2],['Teach session 1',14,1,2],['Teach session 2',20,1,2],['Teach session 3',26,1,2],['Teach session 4',32,1,2],['Collect feedback after each session',15,24,2],['Review the series and capture lessons',36,3,1.5],'M:Series complete']]]},
 {id:'digital',name:'Digital solution project',blurb:'App, website, automation or software delivery',cat:'Work',phases:[
  ['Discover',[['Define the problem and who it is for',0,4,3],['Gather requirements',3,8,6,['Interview users','List must-haves and nice-to-haves','Define success measures']],['Check data, systems and access',6,6,3],['Write the scope and plan',11,4,3,0,1],'M:Scope signed off']],
  ['Design',[['Map user flows and wireframes',16,10,10,['Main user journey','Screens and wireframes','Review with users']],['Design data model and architecture',16,8,6],['Plan security and access',22,5,3],['Prototype review with users',27,4,3,0,1],'M:Design approved']],
  ['Build',[['Set up environment and repository',32,3,3],['Build the core workflow',35,20,30,['Data entry and storage','Main logic and rules','Reports and dashboards','Integrations']],['Unit tests and code review',45,12,8],'M:First working version']],
  ['Test and fix',[['Write test cases',56,5,4],['User acceptance testing',61,8,10,['Prepare test users and data','Run test sessions','Log issues'],1],['Fix defects',65,10,12],['Performance and security check',70,5,5],'M:Ready for go-live']],
  ['Launch and adopt',[['Train users and write the guide',76,6,6],['Go-live',82,1,3,0,1],['Close support for two weeks (hypercare)',83,14,8],['Hand over documentation and ownership',90,5,4],['Review benefits against the success measures',95,3,3],'M:Project closed']]]},
 {id:'npt',name:'New product transfer',blurb:'Move a product or package to a new line or site',cat:'Work',phases:[
  ['Initiate and scope',[['Define scope, products and transfer team',0,5,4],['Agree roles and responsibilities (RACI)',3,4,2],['Set targets: volume, quality, cost, date',3,6,4],['Risk assessment (FMEA) and plan',8,7,6],'M:Charter approved']],
  ['Gap analysis',[['Compare source and receiving process and equipment',14,10,12,['Process steps and parameters','Equipment and tooling','Materials and packaging specs']],['Check supplier and material readiness',14,12,6],['Check capacity and line availability',18,8,4],['Check quality and regulatory requirements',20,8,5],['Agree the gap closure plan',30,4,4,0,1],'M:Gap plan agreed']],
  ['Prepare the receiving site',[['Order equipment, parts and tooling',34,10,5],['Install and commission',44,20,40,['Install and connect','Commissioning checks','Settings and parameters recorded']],['Write SOPs and work instructions',38,16,12],['Train operators and maintenance',54,12,16,['Prepare training material','Train operators','Train maintenance and quality']],['Set up the quality plan and control points',44,10,8],'M:Site ready']],
  ['Trials and validation',[['Plan the trial runs',66,5,4],['Trial run 1 and review',71,5,10,0,1],['Fix issues from trial 1',76,7,10,0,1],['Trial run 2 and capability study',83,5,12,0,1],['Quality and customer approval',88,8,6,0,1],'M:Validation passed']],
  ['Ramp-up and handover',[['Pilot production',96,10,20],['Ramp up to target volume',106,14,20,0,1],['Stabilise: OEE, defects and waste',110,14,10],['Hand over to operations',124,4,4,0,1],['Lessons learned and close-out',128,4,4,0,1],'M:Transfer complete']]]},
 {id:'dmaic',name:'Improvement project (DMAIC)',blurb:'Six Sigma: Define, Measure, Analyse, Improve, Control',cat:'Work',phases:[
  ['Define',[['Write the problem statement and goal',0,5,3],['Map the process (SIPOC)',3,6,4],['Capture the voice of the customer and write the charter',6,6,4],'M:Charter approved']],
  ['Measure',[['Plan data collection',12,5,4],['Check the measurement system',16,6,5],['Collect baseline data',20,14,12],['Calculate baseline performance and capability',33,5,5,0,1],'M:Baseline confirmed']],
  ['Analyse',[['Find where and when the problem happens',40,8,8],['Root cause analysis (5 Whys, fishbone)',44,10,10],['Test and confirm root causes with data',53,10,10,0,1],'M:Root causes confirmed']],
  ['Improve',[['Generate and select solutions',64,8,8],['Pilot the best solution',72,14,16,['Plan the pilot','Run the pilot','Collect pilot data']],['Check the pilot against the goal',86,5,5,0,1],['Roll out the solution',90,10,12],'M:Improvement proven']],
  ['Control',[['Update SOPs and train the team',100,8,8],['Set up control charts and a response plan',103,8,6],['Hand over to the process owner',110,3,3,0,1],['Calculate savings and close the project',112,4,4],'M:Project closed']]]},
 {id:'kaizen',name:'Quick improvement (PDCA)',blurb:'A small kaizen in about four weeks',cat:'Work',phases:[
  ['Plan',[['Describe the problem and the target',0,3,2],['Go and see: observe the process',1,3,3],['Find the root cause (5 Whys)',4,3,2,0,1],['Decide the countermeasure',7,2,1,0,1],'M:Plan agreed']],
  ['Do',[['Try the countermeasure on a small scale',9,7,6],['Record what happens each day',9,7,3]]],
  ['Check',[['Compare results with the target',17,3,2],'M:Result checked']],
  ['Act',[['Standardise what worked (update the SOP)',21,4,3],['Share the learning with other teams',24,3,2],'M:Improvement closed']]]},
 {id:'launch',name:'Product or service launch',blurb:'From idea to first customers',cat:'Work',phases:[
  ['Research and offer',[['Research the market and customers',0,10,10],['Define the offer and pricing',8,7,6],['Write the positioning and message',12,5,4],'M:Offer defined']],
  ['Build',[['Get the product or service ready',18,25,30,['Finish the product','Quality check','Prepare support material']],['Build the website or landing page',20,15,12],['Create sales and marketing material',25,12,10],'M:Ready to launch']],
  ['Pre-launch',[['Build a waiting list and reach out',38,14,8],['Test with the first customers',40,10,8],['Write the launch plan and day schedule',50,5,4],'M:Launch plan ready']],
  ['Launch',[['Launch day',56,1,6],['Promote across channels',56,14,10],['Support customers and collect feedback',56,14,10],'M:Launched']],
  ['Review',[['Measure results against targets',71,4,4],['Decide what to change next',74,3,2],'M:Launch closed']]]},
 {id:'content',name:'Content series (podcast or videos)',blurb:'Plan, produce and publish a short series',cat:'Personal',phases:[
  ['Plan the series',[['Define the audience and message',0,3,2],['List the episodes with working titles',3,4,3,0,1],['Check equipment, tools and location',3,4,2],'M:Series planned']],
  ['Produce',[['Script episode 1',7,5,4],['Record and edit episode 1',12,5,6,['Record','Edit','Review and fix']],['Script, record and edit episode 2',17,8,10],['Script, record and edit episode 3',25,8,10],'M:Episodes ready']],
  ['Publish and promote',[['Titles, thumbnails and descriptions',33,4,4],['Schedule the releases',37,2,1],['Promote on social media',37,14,4],'M:Series live']],
  ['Review',[['Check numbers and feedback',51,3,2],['Decide what to change for the next series',54,2,1.5],'M:Series closed']]]},
 {id:'blank',name:'Blank plan',blurb:'Start empty and add your own phases and tasks',cat:'Work',phases:[]}
];
const tplNominal=t=>Math.max(14,...t.phases.flatMap(([,es])=>es.filter(Array.isArray).map(e=>e[1]+e[2])));
const tplCount=t=>t.phases.reduce((n,[,es])=>n+es.reduce((m,e)=>m+(Array.isArray(e)?1+(e[4]?e[4].length:0):1),0),0);

function buildPlan(tpl,name,cat,start,end){
  const nominal=tplNominal(tpl);const span=Math.max(7,diffDays(end,start));const f=span/nominal;const now=new Date().toISOString();
  const p={id:'p_'+uid(),name,area:cat,color:COLORS[projects().length%6],createdAt:now,start,deadline:end,tpl:tpl.id,phases:[]};
  const out=[];let gate=null;
  const clamp=d=>d>end?end:d<start?start:d;
  tpl.phases.forEach(([pn,es])=>{
    const ph={id:'ph_'+uid(),name:pn};p.phases.push(ph);
    const mk=o=>({id:'t_'+uid(),createdAt:now,status:'next',priority:3,size:'M',projectId:p.id,phaseId:ph.id,...o});
    let prev=null,latest=null,first=true;
    es.forEach(e=>{
      if(typeof e==='string'){const d=latest?latest.due:start;
        const m=mk({title:e.slice(2),milestone:true,kind:'event',priority:2,start:d,due:d,est:0,dep:latest?[latest.id]:[]});out.push(m);gate=m;prev=null;return}
      const [title,s,d,h,subs,after]=e;
      const st=clamp(addDays(start,Math.round(s*f)));const du=clamp(addDays(st,Math.max(0,Math.round(d*f)-1)));
      const dep=[];if(after&&prev&&du>=prev.due&&st>=prev.due)dep.push(prev.id);
      if(first&&gate&&st>=gate.due)dep.push(gate.id);first=false;
      const t=mk({title,start:st,due:du,dep});
      if(subs&&subs.length){out.push(t);const n=subs.length,len=diffDays(du,st)+1;
        subs.forEach((sn,i)=>{const a=addDays(st,Math.floor(i*len/n));let b=addDays(st,Math.max(0,Math.round((i+1)*len/n)-1));if(b<a)b=a;const est=Math.max(.25,Math.round(h/n*4)/4);
          out.push(mk({title:sn,parentId:t.id,start:a,due:b,est,size:sizeFromEst(est),dep:[]}))})}
      else{t.est=h;t.size=sizeFromEst(h);out.push(t)}
      prev=t;if(!latest||du>latest.due)latest=t});
  });
  return{p,tasks:out}}
