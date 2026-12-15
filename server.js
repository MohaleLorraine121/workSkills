const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const PORT = process.env.PORT || 8080;

// ===== STAFF - OWN USERNAME + PASSWORD =====
let users = [
  {id:1, name:"Sipho Dlamini", username:"admin", email:"admin@webmax.co.za", password:"admin123", role:"admin", course:"Admin", progress:100},
  {id:2, name:"Naledi Kgosi", username:"naledi", email:"facility@webmax.co.za", password:"naledi123", role:"facility", course:"Facility", progress:100},
  {id:3, name:"Kabelo Motaung", username:"kabelo", email:"coordinator@webmax.co.za", password:"kabelo123", role:"coordinator", course:"Coordination", progress:100},
  {id:4, name:"Precious Ndlovu", username:"manager1", email:"manager@webmax.co.za", password:"manager123", role:"manager", course:"Management", progress:100},
  {id:5, name:"Johan van Wyk", username:"johan", email:"assessor@webmax.co.za", password:"johan123", role:"assessor", course:"Assessment", progress:100},
];

// ===== LEARNER APPLICATIONS =====
let learnerApps = [
  {id:101, name:"Thandi Mokoena", username:"thandi_m", email:"thandi@email.com", course:"SOFTWARE DEVELOPMENT", status:"Accepted", password:"thandi123", progress:68},
  {id:102, name:"Lerato Molefe", username:"lerato_m", email:"lerato@email.com", course:"Computer Skills", status:"Pending", password:"", progress:0},
];

let courses = [
  {id:1, title:"SOFTWARE DEVELOPMENT", code:"SD 101", learners:124, facilitator:"Naledi Kgosi", status:"Active"},
  {id:2, title:"TECHNICAL SUPPORT", code:"TSD 102", learners:98, facilitator:"Naledi Kgosi", status:"Active"},
  {id:3, title:"Computer Skills", code:"WSD 103", learners:156, facilitator:"Kabelo Motaung", status:"Active"},
  {id:4, title:"Customer Service Excellence", code:"WSD 104", learners:87, facilitator:"Naledi Kgosi", status:"Starting Soon"},
];

function send(res, code, obj){ res.writeHead(code, {'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); res.end(JSON.stringify(obj)); }

const server = http.createServer((req,res)=>{
  if(req.method==='OPTIONS'){ res.writeHead(200,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); return res.end(); }

  // THIS LINE WAS MISSING - THIS FIXES THE ERROR
  let p = url.parse(req.url).pathname;

  if(p==='/api/health') return send(res,200,{status:'OK', message:'WebMax Backend running'});
  if(p==='/api/courses') return send(res,200,courses);
  if(p==='/api/users') return send(res,200, users.map(u=>({id:u.id,name:u.name,username:u.username,email:u.email,role:u.role,course:u.course,progress:u.progress})));
  if(p==='/api/learners') return send(res,200, learnerApps.map(l=>({id:l.id,name:l.name,username:l.username,email:l.email,course:l.course,status:l.status,progress:l.progress})));

  // ===== LOGIN - EMAIL + PASSWORD =====
  if (p === '/api/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      let d;
      try { d = JSON.parse(body || '{}'); } catch { return send(res, 400, { error: 'Invalid login request.' }); }

      const email = String(d.email || d.username || '').trim().toLowerCase();
      const password = String(d.password || '');
      const requestedRole = String(d.role || '').trim().toLowerCase();
      const normalizeRole = role => {
        const value = String(role || '').trim().toLowerCase();
        return value === 'facilitator' ? 'facility' : value;
      };

      if (!email || !password || !requestedRole) {
        return send(res, 400, { error: 'Enter your email, password, and role.' });
      }

      // Staff login
      const user = users.find(u =>
        String(u.email || '').trim().toLowerCase() === email &&
        u.password === password &&
        normalizeRole(u.role) === normalizeRole(requestedRole)
      );
      if (user) {
        return send(res, 200, { id: user.id, name: user.name, username: user.username, email: user.email, role: user.role, course: user.course, progress: user.progress });
      }

      // Learner login
      if (normalizeRole(requestedRole) === 'learner') {
        const learner = learnerApps.find(l => String(l.email || '').trim().toLowerCase() === email);
        if (!learner) return send(res, 401, { error: 'No learner account found with that email. Please apply first.' });
        if (learner.status === 'Pending') return send(res, 401, { error: 'Your application is still pending. Wait for Admin to accept you.' });
        if (learner.status === 'Rejected') return send(res, 401, { error: 'Your application was rejected. Contact Admin.' });
        if (!learner.password) return send(res, 401, { error: 'Your application is accepted. Create your password first.' });
        if (learner.password !== password) return send(res, 401, { error: 'Incorrect email or password.' });
        return send(res, 200, { id: learner.id, name: learner.name, username: learner.username, email: learner.email, role: 'learner', course: learner.course, progress: learner.progress });
      }
      return send(res, 401, { error: 'Incorrect email, password, or role.' });
    });
    return;
  }

  // ===== REGISTER / APPLY =====
  if(p==='/api/register' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}');
      let username = (d.username||'').trim().toLowerCase();
      let email = (d.email||'').trim().toLowerCase();
      if(!d.name || !username || !email) return send(res,400,{error:'Fill name, username and email'});
      if(users.find(x=>x.username===username) || learnerApps.find(x=>x.username===username)) return send(res,400,{error:'Username already taken'});
      if(users.find(x=>x.email===email) || learnerApps.find(x=>x.email===email)) return send(res,400,{error:'Email already used'});
      if(d.role==='learner'){
        learnerApps.push({id:Date.now(), name:d.name, username, email, course:d.course||'SOFTWARE DEVELOPMENT', status:'Pending', password:'', progress:0});
        return send(res,201,{message:'Application sent - Pending. Wait for Admin to Accept you.'});
      }
      if(!d.password || d.password.length < 6) return send(res,400,{error:'Staff password must be 6+ characters'});
      users.push({id:users.length+1, name:d.name, username, email, password:d.password, role:d.role, course:'WebMax', progress:100});
      return send(res,201,{message:'Account created. Now Sign In.'});
    }); return;
  }

  // ===== LEARNER CREATE PASSWORD AFTER ACCEPTED =====
  if(p==='/api/create-learner-password' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}');
      let email = (d.email||d.username||'').trim().toLowerCase();
      let l = learnerApps.find(x=> String(x.email).toLowerCase()===email || x.username===email);
      if(!l) return send(res,404,{error:'No application found for that email'});
      if(l.status!=='Accepted') return send(res,400,{error:'You are not accepted yet. Status: '+l.status});
      if(l.password) return send(res,400,{error:'You already have a password. Just Sign In.'});
      if(!d.password || d.password.length < 6) return send(res,400,{error:'Password must be 6+ characters'});
      l.password = d.password;
      return send(res,200,{message:'Password created. Now Sign In.'});
    }); return;
  }

  // ===== ACCEPT / REJECT =====
  if(p==='/api/accept-learner' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}');
      let l = learnerApps.find(x=>x.id==d.id);
      if(!l) return send(res,404,{error:'Learner not found'});
      l.status='Accepted';
      return send(res,200,{message:l.name+' accepted. Tell them to create their password.'});
    }); return;
  }
  if(p==='/api/reject-learner' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}');
      let l = learnerApps.find(x=>x.id==d.id);
      if(!l) return send(res,404,{error:'Learner not found'});
      l.status='Rejected';
      return send(res,200,{message:l.name+' rejected.'});
    }); return;
  }

  // Serve frontend
  if(p==='/') p='/index.html';
  let file = path.join(__dirname,'public',p);
  if(!fs.existsSync(file)){ let alt = path.join(__dirname, p); if(fs.existsSync(alt)) file = alt; }
  if(!fs.existsSync(file)){ res.writeHead(404); return res.end('Not found'); }
  let ext = path.extname(file);
  let type = {'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg'}[ext]||'text/plain';
  res.writeHead(200,{'Content-Type':type}); fs.createReadStream(file).pipe(res);
});
server.listen(PORT, ()=> console.log('WebMax running on http://localhost:'+PORT));