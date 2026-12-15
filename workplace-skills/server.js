const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const PORT = process.env.PORT || 8080;

let users = [
  {id:1, name:"Thandi Mokoena", email:"learner@webmax.co.za", password:"123456", role:"learner", course:"Workplace Skills NQF 4", progress:68},
  {id:2, name:"Sipho Dlamini", email:"admin@webmax.co.za", password:"123456", role:"admin", course:"Admin", progress:100},
  {id:3, name:"Naledi Kgosi", email:"facility@webmax.co.za", password:"123456", role:"facility", course:"Facility", progress:100},
  {id:4, name:"Kabelo Motaung", email:"coordinator@webmax.co.za", password:"123456", role:"coordinator", course:"Coordination", progress:100},
  {id:5, name:"Precious Ndlovu", email:"manager@webmax.co.za", password:"123456", role:"manager", course:"Management", progress:100},
  {id:6, name:"Johan van Wyk", email:"assessor@webmax.co.za", password:"123456", role:"assessor", course:"Assessment", progress:100},
];
let courses = [
  {id:1, title:"SOFTWARE DEVELOPMENT", code:"STW 101", learners:124, facilitator:"Naledi Kgosi", status:"Active"},
  {id:2, title:"INFORMATION TECHNOLOGY", code:"IT 102", learners:98, facilitator:"Naledi Kgosi", status:"Active"},
  {id:3, title:"Computer Skills & Digital Literacy", code:"WSD 103", learners:156, facilitator:"Kabelo Motaung", status:"Active"},
  {id:4, title:"TECHNICAL SUPPORT SYSTEMS", code:"TSS 104", learners:87, facilitator:"Naledi Kgosi", status:"Starting Soon"},
];

function send(res, code, obj){ res.writeHead(code, {'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); res.end(JSON.stringify(obj)); }

const server = http.createServer((req,res)=>{
  if(req.method==='OPTIONS'){ res.writeHead(200,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}); return res.end(); }
  let p = url.parse(req.url).pathname;
  if(p==='/api/health') return send(res,200,{status:'OK', message:'WSD Backend running'});
  if(p==='/api/courses') return send(res,200,courses);
  if(p==='/api/users') return send(res,200, users.map(u=>({id:u.id,name:u.name,email:u.email,role:u.role,course:u.course,progress:u.progress})));
  if(p==='/api/login' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}'); let u=users.find(x=>x.email===d.email && x.password===d.password && x.role===d.role);
      if(!u) return send(res,401,{error:'Invalid email, password or role'});
      return send(res,200,{id:u.id,name:u.name,email:u.email,role:u.role,course:u.course,progress:u.progress});
    }); return;
  }
  if(p==='/api/register' && req.method==='POST'){
    let body=''; req.on('data',c=>body+=c); req.on('end',()=>{
      let d=JSON.parse(body||'{}');
      let nu={id:users.length+1,name:d.name,email:d.email,password:d.password,role:d.role||'learner',course:'Workplace Skills NQF 4',progress:0};
      users.push(nu); return send(res,201,{message:'Account created'});
    }); return;
  }
  // Serve frontend
  if(p==='/') p='/index.html';
  let file = path.join(__dirname,'public',p);
  if(!fs.existsSync(file)){ res.writeHead(404); return res.end('Not found'); }
  let ext = path.extname(file);
  let type = {'.html':'text/html','.css':'text/css','.js':'application/javascript'}[ext]||'text/plain';
  res.writeHead(200,{'Content-Type':type}); fs.createReadStream(file).pipe(res);
});
server.listen(PORT, ()=> console.log('WSD running on http://localhost:'+PORT));