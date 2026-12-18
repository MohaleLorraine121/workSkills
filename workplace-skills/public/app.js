function showDashboard(u){
  if(u.role === 'learner'){
    return showLearnerDashboard(u);
  }
  // --- STAFF DASHBOARD (stays as before) ---
  document.getElementById('dashboard').classList.add('open');
  let c=document.getElementById('dashContent');
  let menu={admin:["Dashboard","Programmes","Learners","Enrolments","Reports","Chat","Settings"],facility:["Dashboard","Learners","Attendance","Lessons","My Tasks","Chat"],coordinator:["Dashboard","Enrolments","Timetable","Learners","Attendance","Chat"],manager:["Dashboard","Reports","Programmes","Learners","Budget","Chat"],assessor:["Dashboard","Assessments","Learners","Feedback","Chat"]}[u.role]||["Dashboard"];
  let pending=LEARNER_APPS.filter(x=>x.status==='Pending').length;
  c.innerHTML=`<div class="dash-layout"><aside class="sidebar">
    <div style="font-size:22px;margin-bottom:16px">🎓 <b>webmax</b><br><small style="color:#94a3b8;font-size:10px;letter-spacing:2px">SKILLS DEVELOPMENT</small></div>
    <div style="background:#16224a;padding:12px;border-radius:12px;margin-bottom:14px"><b>${u.name}</b><br><small style="color:#94a3b8">${u.role.toUpperCase()} • @${u.username}</small></div>
    <p style="color:#64748b;font-size:11px;letter-spacing:2px;font-weight:800">WORKSPACE</p>
    <div>${menu.map((m,i)=>`<button class="side-btn ${i===0?'active':''}" onclick="switchTab('${u.role}','${m}',this)">${m} ${m==='Enrolments'?`<span class="count">${pending}</span>`:''}</button>`).join('')}</div>
    <div style="background:linear-gradient(135deg,#2563eb,#7c3aed);padding:16px;border-radius:14px;margin-top:auto"><b>Need help?</b><p style="font-size:12px;color:#e0e7ff">Contact support anytime.</p><button class="btn-white" onclick="alert('info@webmax.co.za')">Get Help</button></div>
  </aside><main class="dash-main" id="dashMain"></main></div>`;
  switchTab(u.role,menu[0],null,u);
}

// ===== LEARNER DASHBOARD - UNIQUE DESIGN =====
function showLearnerDashboard(u){
  document.getElementById('dashboard').classList.add('open');
  let c=document.getElementById('dashContent');
  let myProg = DB.programmes.find(p=>p.title===u.course) || DB.programmes[0];
  let myLessons = DB.lessons.filter(l=>l.course===u.course);
  let myAssess = DB.assessments.filter(a=>a.learner===u.name);
  let pts = u.progress * 10 + 120;

  c.innerHTML = `
  <div class="learner-app">
    <div class="learner-top">
      <div>
        <span class="learner-hello">👋 Hello, ${u.name.split(' ')[0]}!</span>
        <h1>Let's keep learning today</h1>
        <p>${u.course} • Level ${u.progress < 30 ? 'Beginner' : u.progress < 70 ? 'Intermediate' : 'Advanced'}</p>
      </div>
      <div class="learner-actions">
        <button class="learner-pill">🔥 5 Day Streak</button>
        <button class="btn-ghost" onclick="logout()">Sign out</button>
      </div>
    </div>

    <div class="learner-nav">
      <button class="l-nav active" onclick="learnerTab('home',this)">🏠 Home</button>
      <button class="l-nav" onclick="learnerTab('courses',this)">📚 My Course</button>
      <button class="l-nav" onclick="learnerTab('tasks',this)">✅ My Tasks</button>
      <button class="l-nav" onclick="learnerTab('results',this)">📝 My Results</button>
      <button class="l-nav" onclick="learnerTab('certificate',this)">🏆 Certificate</button>
      <button class="l-nav" onclick="learnerTab('chat',this)">💬 Chat</button>
      <button class="l-nav" onclick="learnerTab('profile',this)">👤 Profile</button>
    </div>

    <div id="learnerMain"></div>
  </div>`;
  learnerTab('home', document.querySelector('.l-nav'));
  // store for other functions
  window._learner = u;
}

function learnerTab(tab, btn){
  document.querySelectorAll('.l-nav').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  let u = window._learner || JSON.parse(localStorage.getItem('wsd_user')||'{}');
  let main = document.getElementById('learnerMain');
  let myLessons = DB.lessons.filter(l=>l.course===u.course);
  let myAssess = DB.assessments.filter(a=>a.learner===u.name);
  let pts = u.progress * 10 + 120;

  if(tab==='home'){
    main.innerHTML = `
    <div class="learner-grid">
      <div class="learner-card big-card">
        <div class="big-left">
          <span class="badge-green">● Continue Learning</span>
          <h2>${u.course}</h2>
          <p class="muted">Module 1: Communication Basics • Next lesson ready</p>
          <div class="progress big-progress"><i style="width:${u.progress}%"></i></div>
          <p><b>${u.progress}% Complete</b> • ${100-u.progress}% to go</p>
          <button class="btn-primary" onclick="learnerTab('courses')">Continue Learning →</button>
        </div>
        <div class="ring-wrap"><div class="ring" style="--p:${u.progress}"><span>${u.progress}%</span></div><small>Your Progress</small></div>
      </div>

      <div class="learner-card">
        <h3>⭐ Your Stats</h3>
        <div class="stat-row"><span>🎯 Points</span><b>${pts} XP</b></div>
        <div class="stat-row"><span>🔥 Streak</span><b>5 Days</b></div>
        <div class="stat-row"><span>📝 Assessments</span><b>${myAssess.length} Done</b></div>
        <div class="stat-row"><span>📄 Lessons</span><b>${myLessons.length} Available</b></div>
      </div>
    </div>

    <div class="learner-grid2">
      <div class="learner-card"><h3>📅 Today’s Class</h3>
        ${DB.timetable.slice(0,2).map(t=>`<div class="class-row"><div><b>${t.course}</b><br><small>${t.day} • ${t.time}</small></div><span class="badge">${t.venue}</span></div>`).join('') || '<p>No class today</p>'}
      </div>
      <div class="learner-card"><h3>🏅 Achievements</h3>
        <div class="badges"><span>🎉 Joined WebMax</span><span>📚 First Lesson</span><span>${u.progress>=50?'✅ Halfway!':'🔒 Halfway'}</span><span>${u.progress>=80?'🏆 Almost Done':'🔒 Certificate'}</span></div>
      </div>
      <div class="learner-card"><h3>📢 Announcements</h3>${DB.announcements.map(a=>`<p>${a.title}</p>`).join('')}</div>
    </div>`;
  }
  else if(tab==='courses'){
    main.innerHTML = `<div class="learner-card"><h2>📚 ${u.course}</h2><div class="progress big-progress"><i style="width:${u.progress}%"></i></div><p>${u.progress}% Complete</p><button class="btn-primary" onclick="submitPOE()">Submit POE (+50 pts)</button></div>
    <div class="learner-card"><h3>📄 Lessons</h3>${DB.lessons.map(l=>`<div class="class-row"><div><b>${l.title}</b><br><small>${l.course} • ${l.file}</small></div><button class="btn-ghost" onclick="alert('Downloading...')">Download</button></div>`).join('')}</div>`;
  }
  else if(tab==='tasks'){
    main.innerHTML = `<div class="learner-card"><h2>✅ My Tasks</h2>${DB.kanban.map(k=>`<div class="class-row"><span>${k.col==='done'?'✅':'⬜'} <b>${k.title}</b></span><span class="badge">${k.col}</span></div>`).join('')}</div>
    <div class="learner-card"><h3>Add Task</h3><div style="display:flex;gap:8px"><input id="newKanban" placeholder="New task..."><button class="btn-primary" onclick="addKanbanLearner()">+ Add</button></div></div>`;
  }
  else if(tab==='results'){
    main.innerHTML = `<div class="learner-card"><h2>📝 My Results</h2>${myAssess.length?myAssess.map(a=>`<div class="class-row"><div><b>${a.course}</b><br><small>${a.feedback}</small></div><b>${a.score}% • ${a.status}</b></div>`).join(''):'<p>No results yet. Your facilitator will grade you soon.</p>'}</div>`;
  }
  else if(tab==='certificate'){
    main.innerHTML = `<div class="learner-card" style="text-align:center"><h1>🏆</h1><h2>Certificate of Completion</h2><p><b>${u.name}</b> • <b>${u.course}</b> at WebMax</p><p>Progress: ${u.progress}% ${u.progress>=80?'<span class="badge">Ready</span>':'<span class="badge warn">Complete 80% to unlock</span>'}</p><button class="btn-primary" onclick="alert('Certificate downloaded!')">Download Certificate ↓</button></div>`;
  }
  else if(tab==='chat'){
    main.innerHTML = `<div class="learner-card"><h2>💬 WebMax Chat</h2><div class="chat-box">${DB.messages.map(m=>`<div class="chat-msg"><b>${m.from}:</b> ${m.text} <small>${m.time}</small></div>`).join('')}</div><div style="display:flex;gap:8px"><input id="chatInput" placeholder="Type message..."><button class="btn-primary" onclick="sendChatLearner()">Send →</button></div></div>`;
  }
  else if(tab==='profile'){
    main.innerHTML = `<div class="learner-card"><h2>👤 My Profile</h2><label>Name</label><input id="editName" value="${u.name}"><label>Email</label><input id="editEmail" value="${u.email}"><label>Course</label><input id="editCourse" value="${u.course}"><label>New Password</label><input id="editPass" type="password" placeholder="Leave blank to keep"><button class="btn-primary" onclick="saveProfile()">Save Changes ✓</button></div>`;
  }
}
function addKanbanLearner(){ let v=document.getElementById('newKanban').value; if(!v) return; DB.kanban.push({id:Date.now(),title:v,col:'todo'}); saveDB(); learnerTab('tasks'); }
function sendChatLearner(){ let v=document.getElementById('chatInput').value; if(!v) return; let u=window._learner; DB.messages.push({from:u.name,text:v,time:new Date().toLocaleTimeString().slice(0,5)}); saveDB(); learnerTab('chat'); }