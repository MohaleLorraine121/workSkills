const API_BASE = '';
function openLogin(){document.getElementById('loginModal').classList.add('open')}
function openRegister(){document.getElementById('registerModal').classList.add('open')}
function closeModal(id){document.getElementById(id).classList.remove('open')}
async function loadCourses(){
  try{ let r=await fetch(API_BASE+'/api/courses'); let data=await r.json();
    document.getElementById('courseList').innerHTML=data.map(c=>`<div class="course-card"><span class="tag">${c.code}</span><h3>${c.title}</h3><p>👥 ${c.learners} learners • ${c.facilitator}</p><p><span class="badge">${c.status}</span></p><button class="btn btn-primary" onclick="openRegister()">Enroll Now →</button></div>`).join('');
  }catch(e){ document.getElementById('courseList').innerHTML='<p>Backend not running. Run: node server.js</p>' }
}
async function doLogin(){
  let email=document.getElementById('loginEmail').value.trim(), password=document.getElementById('loginPass').value, role=document.getElementById('loginRole').value;
  try{ let r=await fetch(API_BASE+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,role})});
    let d=await r.json(); if(!r.ok) throw new Error(d.error||'Login failed');
    localStorage.setItem('wsd_user',JSON.stringify(d)); closeModal('loginModal'); showDashboard(d);
  }catch(e){ document.getElementById('loginError').textContent=e.message }
}
async function doRegister(){
  let name=document.getElementById('regName').value, email=document.getElementById('regEmail').value, password=document.getElementById('regPass').value, role=document.getElementById('regRole').value;
  try{ let r=await fetch(API_BASE+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,password,role})});
    let d=await r.json(); if(!r.ok) throw new Error(d.error||'Failed');
    alert('Account created! Now sign in.'); closeModal('registerModal'); openLogin();
  }catch(e){ document.getElementById('regError').textContent=e.message }
}
function showDashboard(u){
  document.getElementById('dashboard').classList.add('open');
  document.getElementById('dashWelcome').textContent='Welcome, '+u.name+' 👋';
  document.getElementById('dashRole').textContent=u.role.toUpperCase()+' • '+u.course+' • '+u.email;
  let c=document.getElementById('dashContent');
  let common=`<div class="kpis"><div class="kpi"><b>${u.role==='learner'?u.progress+'%':'2,400+'}</b><span>${u.role==='learner'?'Your Progress':'Total Learners'}</span></div><div class="kpi"><b>18</b><span>Courses</span></div><div class="kpi"><b>96%</b><span>Pass Rate</span></div><div class="kpi"><b>12</b><span>Notices</span></div></div>`;
  if(u.role==='learner'){ c.innerHTML=common+`<div class="panel"><h3>📚 My Learning Journey</h3><p>Course: <b>${u.course}</b></p><div class="progress"><i style="width:${u.progress}%"></i></div><p>${u.progress}% Complete</p><button class="btn btn-primary" onclick="alert('Opening Module 3: Workplace Communication...')">Continue Learning →</button></div><div class="panel"><h3>📝 My Assessments</h3><table><tr><th>Course</th><th>Score</th><th>Status</th></tr><tr><td>Workplace Communication</td><td>82%</td><td><span class="badge">Passed</span></td></tr><tr><td>Health & Safety</td><td>—</td><td><span class="badge warn">Pending</span></td></tr></table></div>`; }
  else if(u.role==='admin'){ c.innerHTML=common+`<div class="panel"><h3>👥 Manage Users</h3><button class="btn btn-primary" onclick="loadUsers()">View All Users</button><div id="userTable"></div></div><div class="panel"><h3>⚙️ System Settings</h3><button class="btn btn-ghost" onclick="alert('Settings saved!')">Save Settings</button></div>`; }
  else if(u.role==='facility'){ c.innerHTML=common+`<div class="panel"><h3>🎓 Facilitator Workspace</h3><p>Your Classes: Communication (124), Health & Safety (98)</p><button class="btn btn-primary" onclick="alert('Attendance marked!')">Mark Attendance ✓</button> <button class="btn btn-ghost" onclick="alert('Lesson uploaded!')">Upload Lesson</button></div><div class="panel"><h3>📋 Learner Progress</h3><p>Thandi Mokoena — 68% — <button class="btn btn-ghost" onclick="alert('Message sent')">Message</button></p></div>`; }
  else if(u.role==='coordinator'){ c.innerHTML=common+`<div class="panel"><h3>🗓️ Coordinator Dashboard</h3><button class="btn btn-primary" onclick="alert('Timetable published!')">Publish Timetable</button> <button class="btn btn-ghost" onclick="alert('Reminder sent to 124 learners')">Send Reminder</button></div><div class="panel"><h3>📅 This Week</h3><p>Mon: Communication • Tue: Computer Skills • Wed: Health & Safety • Thu: Assessment • Fri: POE Submission</p></div>`; }
  else if(u.role==='manager'){ c.innerHTML=common+`<div class="panel"><h3>📊 Manager Reports</h3><p>Pass Rate: 96% • Completion: 87% • Placement: 87%</p><div class="progress"><i style="width:87%"></i></div><button class="btn btn-primary" onclick="alert('Report downloaded!')">Download Monthly Report ↓</button></div><div class="panel"><h3>💰 Budget</h3><p>Budget Used: R 184,000 / R 250,000 • Facilitators: 12 • Assessors: 6</p></div>`; }
  else if(u.role==='assessor'){ c.innerHTML=common+`<div class="panel"><h3>✅ Assessor Workspace</h3><p>Pending: 3 • Completed: 142</p><table><tr><th>Learner</th><th>Course</th><th>Action</th></tr><tr><td>Lerato Molefe</td><td>Computer Skills</td><td><button class="btn btn-primary" onclick="alert('Assessment opened')">Assess Now</button></td></tr><tr><td>Thandi Mokoena</td><td>Communication</td><td><span class="badge">Assessed 82%</span></td></tr></table></div><div class="panel"><h3>📝 Feedback</h3><textarea placeholder="Write feedback..."></textarea><button class="btn btn-primary" onclick="alert('Feedback saved!')">Save Feedback</button></div>`; }
}
async function loadUsers(){ let r=await fetch(API_BASE+'/api/users'); let d=await r.json(); document.getElementById('userTable').innerHTML='<table><tr><th>Name</th><th>Role</th><th>Course</th></tr>'+d.map(u=>`<tr><td>${u.name}</td><td>${u.role}</td><td>${u.course}</td></tr>`).join('')+'</table>'; }
function logout(){ localStorage.removeItem('wsd_user'); document.getElementById('dashboard').classList.remove('open'); }
loadCourses();