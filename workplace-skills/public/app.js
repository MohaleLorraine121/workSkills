// WebMax - Full Working Dashboards V2
const API_BASE = '';
let DB = JSON.parse(localStorage.getItem('webmax_db') || 'null') || {
  learners: [
    {id:1, name:"Thandi Mokoena", email:"learner@wsd.co.za", course:"Workplace Communication", progress:68, status:"Active"},
    {id:2, name:"Lerato Molefe", email:"lerato@email.com", course:"Computer Skills", progress:42, status:"Active"},
  ],
  programmes: [
    {id:1, title:"SOFTWARE DEVELOPMENT", code:"SD 101", learners:124, facilitator:"Naledi Kgosi", status:"Active"},
    {id:2, title:"TECHNICAL SUPPORT", code:"TSD 102", learners:98, facilitator:"Naledi Kgosi", status:"Active"},
    {id:3, title:"Computer Skills", code:"WSD 103", learners:156, facilitator:"Kabelo Motaung", status:"Active"},
  ],
  enrolments: [
    {id:1, learner:"Thandi Mokoena", course:"SOFTWARE DEVELOPMENT", date:"2026-12-10", status:"Approved"},
    {id:2, learner:"Lerato Molefe", course:"Computer Skills", date:"2026-12-12", status:"Pending"},
  ],
  attendance: [],
  assessments: [
    {id:1, learner:"Thandi Mokoena", course:"Workplace Communication", score:82, feedback:"Great work!", status:"Competent"},
    {id:2, learner:"Lerato Molefe", course:"Computer Skills", score:null, feedback:"", status:"Pending"},
  ],
  lessons: [
    {id:1, title:"Module 1: Communication Basics", course:"Workplace Communication", file:"PDF • 2.4 MB"},
  ],
  timetable: [
    {id:1, day:"Monday", time:"09:00 - 11:00", course:"Workplace Communication", venue:"Room A - Pretoria"},
    {id:2, day:"Tuesday", time:"10:00 - 12:00", course:"Computer Skills", venue:"Lab 2"},
  ]
};
function saveDB(){ localStorage.setItem('webmax_db', JSON.stringify(DB)); }

function openLogin(){document.getElementById('loginModal').classList.add('open')}
function openRegister(){document.getElementById('registerModal').classList.add('open')}
function closeModal(id){document.getElementById(id).classList.remove('open')}

async function loadCourses(){
  document.getElementById('courseList').innerHTML = DB.programmes.map(c=>`
    <div class="course-card"><span class="tag">${c.code}</span><h3>${c.title}</h3>
    <p>👥 ${c.learners} learners • ${c.facilitator}</p>
    <p><span class="badge">${c.status}</span></p>
    <button class="btn btn-primary" onclick="openRegister()">Enroll Now →</button></div>`).join('');
}

async function doLogin(){
  let email=document.getElementById('loginEmail').value.trim(), password=document.getElementById('loginPass').value, role=document.getElementById('loginRole').value;
  // Demo: any email works if password is 123456, role must match dropdown
  if(password!=="123456") return document.getElementById('loginError').textContent="Wrong password. Demo password is 123456";
  let name = email.split('@')[0].replace('.',' ').replace(/\b\w/g,l=>l.toUpperCase());
  let u = {name: name || "User", email, role, course:"Workplace Communication", progress:68};
  if(email.includes('learner')) u.name="Thandi Mokoena";
  if(email.includes('admin')) u.name="Sipho Dlamini";
  if(email.includes('facility')) u.name="Naledi Kgosi";
  if(email.includes('coordinator')) u.name="Kabelo Motaung";
  if(email.includes('manager')) u.name="Precious Ndlovu";
  if(email.includes('assessor')) u.name="Johan van Wyk";
  localStorage.setItem('wsd_user',JSON.stringify(u)); closeModal('loginModal'); showDashboard(u);
}
async function doRegister(){
  let name=document.getElementById('regName').value, email=document.getElementById('regEmail').value, role=document.getElementById('regRole').value;
  if(!name||!email) return document.getElementById('regError').textContent="Fill name and email";
  DB.learners.push({id:Date.now(), name, email, course:"Workplace Communication", progress:0, status:"Active"}); saveDB();
  alert('Account created for '+name+' as '+role+'! Now sign in.'); closeModal('registerModal'); openLogin();
}

// ===== DASHBOARD WITH SIDEBAR LIKE YOUR SCREENSHOT =====
function showDashboard(u){
  document.getElementById('dashboard').classList.add('open');
  document.getElementById('dashWelcome').textContent = u.name;
  document.getElementById('dashRole').textContent = u.role.toUpperCase() + " • WebMax Organisation";
  let c = document.getElementById('dashContent');
  let menu = {
    learner: ["Dashboard","My Courses","My Assessments","My Certificate","My Profile"],
    admin: ["Dashboard","Learners","Programmes","Enrolments","Reports","Settings"],
    facility: ["Dashboard","Learners","Attendance","Lessons","Messages"],
    coordinator: ["Dashboard","Enrolments","Timetable","Learners","Attendance"],
    manager: ["Dashboard","Reports","Programmes","Learners","Approvals"],
    assessor: ["Dashboard","Assessments","Learners","Feedback"]
  }[u.role] || ["Dashboard"];

  c.innerHTML = `
  <div class="dash-layout">
    <aside class="sidebar">
      <div class="org-card"><span>🏢</span><div><b>WebMax Organisation</b><small>Training workspace</small></div><span>›</span></div>
      <p class="side-label">WORKSPACE</p>
      <div id="sideMenu">${menu.map((m,i)=>`<button class="side-btn ${i===0?'active':''}" onclick="switchTab('${u.role}','${m}',this)">${getIcon(m)} ${m}</button>`).join('')}</div>
      <div class="help-card"><b>Need a hand?</b><p>Contact support for help with your workspace.</p><button class="btn btn-primary" onclick="alert('Support: info@webmax.co.za')">Get Help</button></div>
    </aside>
    <main class="dash-main" id="dashMain"></main>
  </div>`;
  switchTab(u.role, menu[0], null, u);
}
function getIcon(m){
  if(m.includes('Dashboard')) return '▦'; if(m.includes('Learner')) return '👥'; if(m.includes('Programme')) return '📖';
  if(m.includes('Enrol')) return '📝'; if(m.includes('Attend')) return '🗓️'; if(m.includes('Assess')) return '🎓';
  if(m.includes('Report')) return '📊'; if(m.includes('Course')) return '📚'; if(m.includes('Certificate')) return '🏆';
  if(m.includes('Profile')) return '👤'; if(m.includes('Lesson')) return '📁'; if(m.includes('Message')) return '💬';
  if(m.includes('Timetable')) return '🕐'; if(m.includes('Approval')) return '✅'; if(m.includes('Feedback')) return '💬'; if(m.includes('Setting')) return '⚙️'; return '•';
}
function switchTab(role, tab, btn, user){
  document.querySelectorAll('.side-btn').forEach(b=>b.classList.remove('active')); if(btn) btn.classList.add('active');
  let u = user || JSON.parse(localStorage.getItem('wsd_user')||'{}');
  let main = document.getElementById('dashMain');
  let h = `<h2>${tab}</h2><p class="muted">Welcome back, ${u.name} — ${role} workspace</p>`;

  // --- SHARED: LEARNERS TABLE WITH ADD / EDIT / DELETE ---
  if(tab==='Learners'){
    main.innerHTML = h + `
    <div class="panel"><h3>Add New Learner</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="newLearnerName" placeholder="Full name"><input id="newLearnerEmail" placeholder="Email"><input id="newLearnerCourse" placeholder="Course"><button class="btn btn-primary" onclick="addLearner()">+ Add Learner</button></div></div>
    <div class="panel"><h3>All Learners (${DB.learners.length})</h3><table><tr><th>Name</th><th>Course</th><th>Progress</th><th>Action</th></tr>
    ${DB.learners.map(l=>`<tr><td><b>${l.name}</b><br><small>${l.email}</small></td><td>${l.course}</td><td><div class="progress"><i style="width:${l.progress}%"></i></div> ${l.progress}%</td><td><button class="btn btn-ghost" onclick="editLearner(${l.id})">Edit</button> <button class="btn btn-ghost" onclick="deleteLearner(${l.id})">🗑️ Delete</button></td></tr>`).join('')}</table></div>`;
  }
  else if(tab==='Dashboard'){
    let total = DB.learners.length, pending = DB.enrolments.filter(e=>e.status==='Pending').length, toMark = DB.assessments.filter(a=>a.status==='Pending').length;
    main.innerHTML = h + `<div class="kpis"><div class="kpi"><b>${total}</b><span>Learners</span></div><div class="kpi"><b>${DB.programmes.length}</b><span>Programmes</span></div><div class="kpi"><b>${pending}</b><span>Pending Enrolments</span></div><div class="kpi"><b>${toMark}</b><span>To Assess</span></div></div>
    <div class="panel"><h3>📢 What To Do Today</h3><p>• ${role==='learner' ? 'Continue your course and submit your POE' : role==='facility' ? 'Mark attendance for today' : role==='assessor' ? 'Grade '+toMark+' pending assessments' : role==='coordinator' ? 'Approve '+pending+' pending enrolments' : 'Check reports and approve requests'}</p><button class="btn btn-primary" onclick="alert('Good job! Task started.')">Start Today's Task →</button></div>
    <div class="panel"><h3>📅 Timetable</h3>${DB.timetable.map(t=>`<p><b>${t.day}</b> ${t.time} — ${t.course} • ${t.venue}</p>`).join('')}</div>`;
  }
  else if(tab==='Programmes'){
    main.innerHTML = h + `<div class="panel"><h3>Add New Programme</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="newProgTitle" placeholder="Programme title"><input id="newProgCode" placeholder="Code e.g. WSD 105"><button class="btn btn-primary" onclick="addProgramme()">+ Add Programme</button></div></div>
    <div class="panel"><h3>All Programmes</h3>${DB.programmes.map(p=>`<div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee"><div><b>${p.title}</b> <span class="badge">${p.code}</span><br><small>${p.learners} learners • ${p.facilitator}</small></div><button class="btn btn-ghost" onclick="deleteProgramme(${p.id})">Delete</button></div>`).join('')}</div>`;
  }
  else if(tab==='Enrolments'){
    main.innerHTML = h + `<div class="panel"><h3>New Enrolment</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="enrLearner" placeholder="Learner name"><input id="enrCourse" placeholder="Course"><button class="btn btn-primary" onclick="addEnrolment()">+ Enrol Learner</button></div></div>
    <div class="panel"><h3>Enrolments (${DB.enrolments.length})</h3><table><tr><th>Learner</th><th>Course</th><th>Status</th><th>Action</th></tr>${DB.enrolments.map(e=>`<tr><td>${e.learner}</td><td>${e.course}</td><td><span class="badge ${e.status==='Pending'?'warn':''}">${e.status}</span></td><td>${e.status==='Pending'?`<button class="btn btn-primary" onclick="approveEnrol(${e.id})">Approve</button> <button class="btn btn-ghost" onclick="rejectEnrol(${e.id})">Reject</button>`:'✓ Done'}</td></tr>`).join('')}</table></div>`;
  }
  else if(tab==='Attendance'){
    main.innerHTML = h + `<div class="panel"><h3>Mark Attendance — Today</h3><p>Click Present / Absent for each learner. It saves automatically.</p><table><tr><th>Learner</th><th>Status Today</th><th>Mark</th></tr>${DB.learners.map(l=>{let a=DB.attendance.find(x=>x.learnerId===l.id); return `<tr><td>${l.name}</td><td>${a?a.status:'Not marked'}</td><td><button class="btn btn-primary" onclick="markAttend(${l.id},'Present')">Present</button> <button class="btn btn-ghost" onclick="markAttend(${l.id},'Absent')">Absent</button> <button class="btn btn-ghost" onclick="markAttend(${l.id},'Late')">Late</button></td></tr>`}).join('')}</table></div>`;
  }
  else if(tab==='Assessments' || tab==='My Assessments'){
    main.innerHTML = h + `<div class="panel"><h3>Assessments</h3><table><tr><th>Learner</th><th>Course</th><th>Score</th><th>Status</th><th>Action</th></tr>${DB.assessments.map(a=>`<tr><td>${a.learner}</td><td>${a.course}</td><td>${a.score??'—'}</td><td><span class="badge ${a.status==='Pending'?'warn':''}">${a.status}</span></td><td><button class="btn btn-primary" onclick="gradeAssess(${a.id})">Grade / Edit</button></td></tr>`).join('')}</table></div><div class="panel"><h3>💬 Feedback</h3><p>${DB.assessments.map(a=>`<b>${a.learner}:</b> ${a.feedback||'No feedback yet'}<br>`).join('')}</p></div>`;
  }
  else if(tab==='My Courses'){
    main.innerHTML = h + `<div class="panel"><h3>My Course: ${u.course}</h3><div class="progress"><i style="width:${u.progress}%"></i></div><p>${u.progress}% Complete</p><button class="btn btn-primary" onclick="alert('Opening Module 3...')">Continue Learning →</button> <button class="btn btn-ghost" onclick="submitPOE()">Submit POE / Assignment</button></div><div class="panel"><h3>📁 Lessons</h3>${DB.lessons.map(l=>`<p>📄 <b>${l.title}</b> — ${l.course} • ${l.file} <button class="btn btn-ghost" onclick="alert('Downloading ${l.title}...')">Download</button></p>`).join('')}</div>`;
  }
  else if(tab==='Lessons'){
    main.innerHTML = h + `<div class="panel"><h3>Upload New Lesson</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="lessonTitle" placeholder="Lesson title"><input id="lessonCourse" placeholder="Course"><button class="btn btn-primary" onclick="addLesson()">Upload Lesson</button></div></div><div class="panel"><h3>All Lessons</h3>${DB.lessons.map(l=>`<p>📄 <b>${l.title}</b> — ${l.course} • ${l.file} <button class="btn btn-ghost" onclick="deleteLesson(${l.id})">Delete</button></p>`).join('')}</div>`;
  }
  else if(tab==='Timetable'){
    main.innerHTML = h + `<div class="panel"><h3>Add Timetable Entry</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="ttDay" placeholder="Day e.g. Wednesday"><input id="ttTime" placeholder="Time e.g. 09:00-11:00"><input id="ttCourse" placeholder="Course"><input id="ttVenue" placeholder="Venue"><button class="btn btn-primary" onclick="addTimetable()">+ Add</button></div></div><div class="panel"><h3>Weekly Timetable</h3>${DB.timetable.map(t=>`<p><b>${t.day}</b> ${t.time} — ${t.course} • ${t.venue} <button class="btn btn-ghost" onclick="deleteTimetable(${t.id})">Delete</button></p>`).join('')}</div>`;
  }
  else if(tab==='Reports'){
    main.innerHTML = h + `<div class="panel"><h3>📊 Reports</h3><p>Total Learners: <b>${DB.learners.length}</b> • Programmes: <b>${DB.programmes.length}</b> • Approved Enrolments: <b>${DB.enrolments.filter(e=>e.status==='Approved').length}</b> • Competent: <b>${DB.assessments.filter(a=>a.status==='Competent').length}</b></p><div class="progress"><i style="width:87%"></i></div><p>87% Placement Rate</p><button class="btn btn-primary" onclick="downloadReport()">Download Report ↓</button></div><div class="panel"><h3>💰 Approvals</h3><p>Budget Request: R 25,000 for new computers — <button class="btn btn-primary" onclick="alert('Budget Approved!')">Approve</button> <button class="btn btn-ghost" onclick="alert('Budget Rejected')">Reject</button></p></div>`;
  }
  else if(tab==='My Certificate'){
    main.innerHTML = h + `<div class="panel" style="text-align:center"><h3>🏆 Your Certificate</h3><p style="font-size:48px">🏆</p><h2>Certificate of Completion</h2><p>This certifies that <b>${u.name}</b><br>has completed <b>${u.course}</b><br>at WebMax Skills Development</p><p>Progress: ${u.progress}% ${u.progress>=80?'<span class="badge">Ready to Download</span>':'<span class="badge warn">Complete 80% to unlock</span>'}</p><button class="btn btn-primary" onclick="alert('Certificate downloaded! (Demo)')">Download Certificate ↓</button></div>`;
  }
  else if(tab==='My Profile' || tab==='Settings'){
    main.innerHTML = h + `<div class="panel"><h3>Edit My Profile</h3><label>Name</label><input id="editName" value="${u.name}"><label>Email</label><input id="editEmail" value="${u.email}"><label>Course</label><input id="editCourse" value="${u.course}"><button class="btn btn-primary" onclick="saveProfile()">Save Changes ✓</button></div>`;
  }
  else if(tab==='Messages'){
    main.innerHTML = h + `<div class="panel"><h3>Send Message to Learner</h3><input id="msgTo" placeholder="Learner name"><textarea id="msgText" placeholder="Type message..."></textarea><button class="btn btn-primary" onclick="alert('Message sent to '+document.getElementById('msgTo').value)">Send Message →</button></div>`;
  }
  else if(tab==='Feedback'){
    main.innerHTML = h + `<div class="panel"><h3>Give Feedback</h3><input id="fbLearner" placeholder="Learner name"><textarea id="fbText" placeholder="Your feedback..."></textarea><button class="btn btn-primary" onclick="saveFeedback()">Save Feedback</button></div>`;
  }
  else if(tab==='Approvals'){
    main.innerHTML = h + `<div class="panel"><h3>Pending Approvals</h3><p>• New Facilitator: Naledi Kgosi — <button class="btn btn-primary" onclick="alert('Facilitator Approved!')">Approve</button></p><p>• Budget: R 25,000 — <button class="btn btn-primary" onclick="alert('Budget Approved!')">Approve</button></p></div>`;
  }
  else { main.innerHTML = h + `<div class="panel"><p>This section is ready. Use the menu to work.</p></div>`; }
}

// ===== ACTIONS - All save to DB =====
function addLearner(){ let n=document.getElementById('newLearnerName').value, e=document.getElementById('newLearnerEmail').value, c=document.getElementById('newLearnerCourse').value||'Workplace Communication'; if(!n) return alert('Enter name'); DB.learners.push({id:Date.now(), name:n, email:e, course:c, progress:0, status:'Active'}); saveDB(); alert('Learner added!'); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Learners'); }
function editLearner(id){ let l=DB.learners.find(x=>x.id===id); let nn=prompt('Edit name',l.name); if(nn){ l.name=nn; saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Learners'); } }
function deleteLearner(id){ if(!confirm('Delete this learner?')) return; DB.learners=DB.learners.filter(x=>x.id!==id); saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Learners'); }
function addProgramme(){ let t=document.getElementById('newProgTitle').value, code=document.getElementById('newProgCode').value||'WSD 105'; if(!t) return alert('Enter title'); DB.programmes.push({id:Date.now(), title:t, code, learners:0, facilitator:'TBA', status:'Active'}); saveDB(); alert('Programme added!'); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Programmes'); }
function deleteProgramme(id){ DB.programmes=DB.programmes.filter(x=>x.id!==id); saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Programmes'); }
function addEnrolment(){ let l=document.getElementById('enrLearner').value, c=document.getElementById('enrCourse').value; if(!l) return alert('Enter learner'); DB.enrolments.push({id:Date.now(), learner:l, course:c, date:new Date().toISOString().slice(0,10), status:'Pending'}); saveDB(); alert('Enrolment created!'); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Enrolments'); }
function approveEnrol(id){ let e=DB.enrolments.find(x=>x.id===id); e.status='Approved'; saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Enrolments'); }
function rejectEnrol(id){ let e=DB.enrolments.find(x=>x.id===id); e.status='Rejected'; saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Enrolments'); }
function markAttend(id,status){ let ex=DB.attendance.find(x=>x.learnerId===id); if(ex) ex.status=status; else DB.attendance.push({learnerId:id,status}); saveDB(); alert('Attendance saved: '+status); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Attendance'); }
function gradeAssess(id){ let a=DB.assessments.find(x=>x.id===id); let s=prompt('Enter score for '+a.learner+' (0-100)', a.score||''); if(s===null) return; let f=prompt('Feedback', a.feedback||''); a.score=parseInt(s); a.feedback=f; a.status=parseInt(s)>=50?'Competent':'Not Yet Competent'; saveDB(); alert('Assessment saved!'); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Assessments'); }
function addLesson(){ let t=document.getElementById('lessonTitle').value, c=document.getElementById('lessonCourse').value; if(!t) return alert('Enter title'); DB.lessons.push({id:Date.now(), title:t, course:c, file:'PDF • New'}); saveDB(); alert('Lesson uploaded!'); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Lessons'); }
function deleteLesson(id){ DB.lessons=DB.lessons.filter(x=>x.id!==id); saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Lessons'); }
function addTimetable(){ let d=document.getElementById('ttDay').value, t=document.getElementById('ttTime').value, c=document.getElementById('ttCourse').value, v=document.getElementById('ttVenue').value; if(!d) return alert('Enter day'); DB.timetable.push({id:Date.now(), day:d, time:t, course:c, venue:v}); saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Timetable'); }
function deleteTimetable(id){ DB.timetable=DB.timetable.filter(x=>x.id!==id); saveDB(); switchTab(JSON.parse(localStorage.getItem('wsd_user')).role,'Timetable'); }
function saveProfile(){ let u=JSON.parse(localStorage.getItem('wsd_user')); u.name=document.getElementById('editName').value; u.email=document.getElementById('editEmail').value; u.course=document.getElementById('editCourse').value; localStorage.setItem('wsd_user',JSON.stringify(u)); alert('Profile saved!'); showDashboard(u); }
function saveFeedback(){ let l=document.getElementById('fbLearner').value, t=document.getElementById('fbText').value; let a=DB.assessments.find(x=>x.learner.toLowerCase().includes(l.toLowerCase())); if(a){ a.feedback=t; saveDB(); alert('Feedback saved for '+a.learner); } else alert('Feedback saved!'); }
function submitPOE(){ let u=JSON.parse(localStorage.getItem('wsd_user')); u.progress=Math.min(100,u.progress+10); localStorage.setItem('wsd_user',JSON.stringify(u)); alert('POE submitted! Your progress is now '+u.progress+'%'); showDashboard(u); }
function downloadReport(){ alert('Report downloaded! Total learners: '+DB.learners.length+' • Programmes: '+DB.programmes.length); }
function logout(){ localStorage.removeItem('wsd_user'); document.getElementById('dashboard').classList.remove('open'); }
loadCourses();