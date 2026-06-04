const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

// ── Pure JS Database (lowdb) ───────────────────────────────────────────────────
// No C++ compilation — works on any Windows machine instantly
let db = null;
let dbPath = null;

function initDB() {
  try {
    dbPath = path.join(app.getPath('userData'), 'cafirmos.json');

    // Load or create database
    if (fs.existsSync(dbPath)) {
      db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } else {
      db = { clients:[], documents:[], users:[], tasks:[], task_comments:[], deadlines:[], gst_entries:[], notices:[], invoices:[], audit_items:[], backup_log:[], _nextId:{} };
    }

    // Ensure all collections exist
    const collections = ['clients','documents','users','tasks','task_comments','deadlines','gst_entries','notices','invoices','audit_items','backup_log'];
    collections.forEach(c => { if (!db[c]) db[c] = []; });
    if (!db._nextId) db._nextId = {};

    // Seed users
    if (!db.users.length) {
      db.users.push({ id:1, username:'admin', password:'admin123', role:'principal', created_at: new Date().toISOString() });
      db.users.push({ id:2, username:'article1', password:'pass123', role:'article', created_at: new Date().toISOString() });
      db._nextId.users = 3;
    }

    // Seed clients
    if (!db.clients.length) {
      [['Mehta Traders','ABCME1234F','27ABCME1234F1Z5'],['Shah & Sons Pvt Ltd','FGHSH5678K','27FGHSH5678K1Z3'],['Patel Industries','KLMPA9012L','24KLMPA9012L1Z1'],['Gupta Enterprises','PQRGU3456M','09PQRGU3456M1Z7']].forEach(([n,p,g],i) => {
        db.clients.push({ id:i+1, name:n, pan:p, gstin:g, created_at: new Date().toISOString() });
      });
      db._nextId.clients = 5;
    }

    saveDB();
    console.log('DB ready at', dbPath);
    return true;
  } catch (err) {
    console.error('DB init error:', err.message);
    return false;
  }
}

function saveDB() {
  try { fs.writeFileSync(dbPath, JSON.stringify(db, null, 2)); } catch(e) { console.error('Save error:', e.message); }
}

function nextId(collection) {
  if (!db._nextId[collection]) db._nextId[collection] = 1;
  return db._nextId[collection]++;
}

// ── Licence ────────────────────────────────────────────────────────────────────
function getLicenceKeyPath() { return path.join(app.getPath('userData'), 'licence.key'); }
function saveLicenceKey(key) { fs.writeFileSync(getLicenceKeyPath(), key.trim()); }
function getSavedLicenceKey() { const p=getLicenceKeyPath(); return fs.existsSync(p)?fs.readFileSync(p,'utf8').trim():null; }
function cacheValidation(r) { fs.writeFileSync(path.join(app.getPath('userData'),'licence.cache'), JSON.stringify({...r,cached_at:new Date().toISOString()})); }
function getCachedValidation() {
  const p=path.join(app.getPath('userData'),'licence.cache');
  if(!fs.existsSync(p)) return null;
  try { const d=JSON.parse(fs.readFileSync(p,'utf8')); return (Date.now()-new Date(d.cached_at))/(86400000)<=7?d:null; } catch{return null;}
}

// Simple local licence validation — no server needed for pilot
function validateLicence(key) {
  // Demo/pilot keys that work offline
  const VALID_KEYS = {
    'CAFOS-DEMO-LOCAL': { firm_name:'Demo CA Firm', plan:'starter', days_remaining:30 },
    'CAFOS-PILOT-0001': { firm_name:'Pilot Firm', plan:'professional', days_remaining:365 },
    'CAFOS-TRIAL-0001': { firm_name:'Trial Firm', plan:'starter', days_remaining:30 },
  };
  if (VALID_KEYS[key.toUpperCase()]) {
    return { valid:true, ...VALID_KEYS[key.toUpperCase()] };
  }
  // Try cached validation for previously validated keys
  const cached = getCachedValidation();
  if (cached && cached.valid) return { ...cached, offline:true };
  return { valid:false, reason:'Invalid licence key. Contact support.' };
}

// ── Auto Backup ────────────────────────────────────────────────────────────────
function performBackup(type='auto') {
  if (!dbPath || !fs.existsSync(dbPath)) return { success:false };
  const date = new Date().toISOString().slice(0,10);
  const time = new Date().toTimeString().slice(0,5).replace(':','-');
  const fname = `cafirmos_${date}_${time}.json`;
  const results = [];

  try {
    const localDir = path.join(app.getPath('userData'), 'backups');
    fs.mkdirSync(localDir, { recursive:true });
    fs.copyFileSync(dbPath, path.join(localDir, fname));
    const files = fs.readdirSync(localDir).filter(f=>f.startsWith('cafirmos_')).sort();
    if (files.length>30) files.slice(0,files.length-30).forEach(f=>{try{fs.unlinkSync(path.join(localDir,f));}catch(_){}});
    results.push({ type:'local', success:true, path:path.join(localDir,fname) });
    if (db) { db.backup_log.push({ id:nextId('backup_log'), backup_path:path.join(localDir,fname), backup_type:type, status:'success', backed_up_at:new Date().toISOString() }); saveDB(); }
  } catch(e) { results.push({ type:'local', success:false, error:e.message }); }

  // Google Drive
  const gdrive = [path.join(os.homedir(),'Google Drive'),path.join(os.homedir(),'GoogleDrive'),'G:\\My Drive'].find(p=>{try{return fs.existsSync(p);}catch{return false;}});
  if (gdrive) {
    try {
      const gdir = path.join(gdrive, 'CA Firm OS Backups');
      fs.mkdirSync(gdir, { recursive:true });
      fs.copyFileSync(dbPath, path.join(gdir, fname));
      results.push({ type:'gdrive', success:true });
    } catch(e) { results.push({ type:'gdrive', success:false, error:e.message }); }
  } else { results.push({ type:'gdrive', success:false, error:'Google Drive not found' }); }

  return { success:true, results, fileName:fname };
}

// ── Window ─────────────────────────────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width:1280, height:800, minWidth:960, minHeight:600,
    backgroundColor:'#0f1117',
    webPreferences:{ nodeIntegration:false, contextIsolation:true, preload:path.join(__dirname,'preload.js') }
  });
  win.loadFile(path.join(__dirname,'../renderer/index.html'));
}

app.whenReady().then(() => { initDB(); performBackup(); createWindow(); });
app.on('window-all-closed', () => { if(process.platform!=='darwin') app.quit(); });

// ── IPC: Licence ───────────────────────────────────────────────────────────────
ipcMain.handle('licence:validate', (_, key) => {
  const r = validateLicence(key);
  if (r.valid) { saveLicenceKey(key); cacheValidation(r); }
  return r;
});
ipcMain.handle('licence:checkOnStartup', () => {
  const key = getSavedLicenceKey();
  if (!key) return { valid:false, reason:'No licence key' };
  return validateLicence(key);
});
ipcMain.handle('licence:clear', () => { const p=getLicenceKeyPath(); if(fs.existsSync(p))fs.unlinkSync(p); return{success:true}; });

// ── IPC: Auth ──────────────────────────────────────────────────────────────────
ipcMain.handle('auth:login', (_, {username,password}) => {
  const u = db.users.find(x=>x.username===username&&x.password===password);
  return u ? {success:true,user:{id:u.id,username:u.username,role:u.role}} : {success:false,error:'Invalid credentials'};
});

// ── IPC: Clients ───────────────────────────────────────────────────────────────
ipcMain.handle('clients:list', () => [...db.clients].sort((a,b)=>a.name.localeCompare(b.name)));
ipcMain.handle('clients:add', (_,{name,pan,gstin}) => {
  const id=nextId('clients');
  db.clients.push({id,name,pan:pan||'',gstin:gstin||'',created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});

// ── IPC: Documents ─────────────────────────────────────────────────────────────
ipcMain.handle('documents:list', () => {
  return db.documents.map(d=>({...d,client_name:db.clients.find(c=>c.id===d.client_id)?.name||'—'})).sort((a,b)=>new Date(b.uploaded_at)-new Date(a.uploaded_at));
});
ipcMain.handle('documents:add', (_,doc) => {
  const id=nextId('documents');
  db.documents.push({id,...doc,uploaded_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('documents:updateStatus', (_,{id,status}) => {
  const d=db.documents.find(x=>x.id===id); if(d)d.status=status; saveDB(); return{success:true};
});
ipcMain.handle('documents:delete', (_,{id}) => {
  db.documents=db.documents.filter(x=>x.id!==id); saveDB(); return{success:true};
});

// ── IPC: Stats ─────────────────────────────────────────────────────────────────
ipcMain.handle('stats:get', () => ({
  total:db.documents.length,
  extracted:db.documents.filter(d=>d.status==='Extracted').length,
  pending:db.documents.filter(d=>d.status==='Pending Review').length,
  filed:db.documents.filter(d=>d.status==='Filed').length,
  clients:db.clients.length,
}));

// ── IPC: File dialog ───────────────────────────────────────────────────────────
ipcMain.handle('dialog:openFile', async () => {
  const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'Documents',extensions:['pdf','jpg','jpeg','png','xlsx','xls']}]});
  return (!r.canceled&&r.filePaths.length)?{filePath:r.filePaths[0],fileName:path.basename(r.filePaths[0])}:null;
});

// ── IPC: Tasks ─────────────────────────────────────────────────────────────────
ipcMain.handle('tasks:list', () => {
  const today=new Date().toISOString().slice(0,10);
  const priorityOrder={urgent:1,high:2,normal:3,low:4};
  return db.tasks.map(t=>({...t,client_name:db.clients.find(c=>c.id===t.client_id)?.name||'—'}))
    .sort((a,b)=>(priorityOrder[a.priority]||3)-(priorityOrder[b.priority]||3));
});
ipcMain.handle('tasks:add', (_,task) => {
  const id=nextId('tasks');
  db.tasks.push({id,...task,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('tasks:updateStatus', (_,{id,status}) => {
  const t=db.tasks.find(x=>x.id===id);
  if(t){t.status=status;if(status==='completed')t.completed_at=new Date().toISOString();}
  saveDB(); return{success:true};
});
ipcMain.handle('tasks:update', (_,task) => {
  const i=db.tasks.findIndex(x=>x.id===task.id);
  if(i>-1)db.tasks[i]={...db.tasks[i],...task};
  saveDB(); return{success:true};
});
ipcMain.handle('tasks:delete', (_,{id}) => {
  db.tasks=db.tasks.filter(x=>x.id!==id);
  db.task_comments=db.task_comments.filter(x=>x.task_id!==id);
  saveDB(); return{success:true};
});
ipcMain.handle('tasks:addComment', (_,{task_id,author,comment}) => {
  const id=nextId('task_comments');
  db.task_comments.push({id,task_id,author,comment,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('tasks:getComments', (_,{task_id}) => db.task_comments.filter(x=>x.task_id===task_id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)));
ipcMain.handle('tasks:stats', () => {
  const today=new Date().toISOString().slice(0,10);
  return {
    total:db.tasks.length,
    pending:db.tasks.filter(t=>t.status==='pending').length,
    in_progress:db.tasks.filter(t=>t.status==='in_progress').length,
    completed:db.tasks.filter(t=>t.status==='completed').length,
    overdue:db.tasks.filter(t=>t.status!=='completed'&&t.due_date&&t.due_date<today).length,
  };
});

// ── IPC: Deadlines ─────────────────────────────────────────────────────────────
ipcMain.handle('deadlines:list', () => {
  return db.deadlines.map(d=>({...d,client_name:db.clients.find(c=>c.id===d.client_id)?.name||'All Clients'})).sort((a,b)=>a.due_date.localeCompare(b.due_date));
});
ipcMain.handle('deadlines:add', (_,d) => {
  const id=nextId('deadlines');
  db.deadlines.push({id,...d,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('deadlines:updateStatus', (_,{id,status}) => {
  const d=db.deadlines.find(x=>x.id===id); if(d)d.status=status; saveDB(); return{success:true};
});
ipcMain.handle('deadlines:delete', (_,{id}) => {
  db.deadlines=db.deadlines.filter(x=>x.id!==id); saveDB(); return{success:true};
});
ipcMain.handle('deadlines:seed', (_,{client_id}) => {
  const today=new Date();
  const y=today.getFullYear(); const m=today.getMonth();
  const nd=(d,mo=1)=>new Date(y,m+mo,d).toISOString().slice(0,10);
  const seeds=[
    {title:'GSTR-3B Filing',compliance_type:'GST',due_date:nd(20),recurring:'monthly'},
    {title:'GSTR-1 Filing',compliance_type:'GST',due_date:nd(11),recurring:'monthly'},
    {title:'TDS Payment',compliance_type:'TDS',due_date:nd(7),recurring:'monthly'},
    {title:'TDS Return 26Q',compliance_type:'TDS',due_date:nd(31,3),recurring:'quarterly'},
    {title:'Advance Tax',compliance_type:'Income Tax',due_date:nd(15,2),recurring:'quarterly'},
    {title:'ITR Filing',compliance_type:'Income Tax',due_date:`${y}-07-31`,recurring:'yearly'},
    {title:'ROC Annual Return MGT-7',compliance_type:'ROC',due_date:`${y}-11-29`,recurring:'yearly'},
    {title:'ROC Financial Statements AOC-4',compliance_type:'ROC',due_date:`${y}-10-29`,recurring:'yearly'},
  ];
  seeds.forEach(s=>{
    const id=nextId('deadlines');
    db.deadlines.push({id,...s,client_id:client_id||null,status:'pending',created_at:new Date().toISOString()});
  });
  saveDB(); return{success:true};
});

// ── IPC: GST ───────────────────────────────────────────────────────────────────
ipcMain.handle('gst:list', (_,{client_id,period}) => {
  let items=db.gst_entries;
  if(client_id) items=items.filter(e=>e.client_id==client_id);
  if(period) items=items.filter(e=>e.period===period);
  return items.sort((a,b)=>(b.invoice_date||'').localeCompare(a.invoice_date||''));
});
ipcMain.handle('gst:add', (_,e) => {
  const id=nextId('gst_entries');
  db.gst_entries.push({id,...e,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('gst:reconcile', (_,{client_id,period}) => {
  const entries=db.gst_entries.filter(e=>e.client_id==client_id&&e.period===period);
  const twoA=entries.filter(e=>e.source==='2a');
  const books=entries.filter(e=>e.source==='books');
  const matched=[],mismatched=[],only_in_2a=[],only_in_books=[];
  twoA.forEach(a=>{
    const b=books.find(x=>x.gstin===a.gstin&&Math.abs((x.total_tax||0)-(a.total_tax||0))<1);
    if(b) matched.push({twoA:a,books:b});
    else { const p=books.find(x=>x.gstin===a.gstin); if(p) mismatched.push({twoA:a,books:p,diff:(a.total_tax||0)-(p.total_tax||0)}); else only_in_2a.push(a); }
  });
  books.forEach(b=>{ if(!twoA.find(a=>a.gstin===b.gstin)) only_in_books.push(b); });
  return{matched,mismatched,only_in_2a,only_in_books};
});

// ── IPC: Notices ───────────────────────────────────────────────────────────────
ipcMain.handle('notices:list', () => {
  return db.notices.map(n=>({...n,client_name:db.clients.find(c=>c.id===n.client_id)?.name||'—'})).sort((a,b)=>(a.due_date||'').localeCompare(b.due_date||''));
});
ipcMain.handle('notices:add', (_,n) => {
  const id=nextId('notices');
  db.notices.push({id,...n,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('notices:updateStatus', (_,{id,status}) => {
  const n=db.notices.find(x=>x.id===id); if(n)n.status=status; saveDB(); return{success:true};
});
ipcMain.handle('notices:saveResponse', (_,{id,response_text}) => {
  const n=db.notices.find(x=>x.id===id); if(n)n.response_text=response_text; saveDB(); return{success:true};
});
ipcMain.handle('notices:delete', (_,{id}) => {
  db.notices=db.notices.filter(x=>x.id!==id); saveDB(); return{success:true};
});

// ── IPC: Billing ───────────────────────────────────────────────────────────────
ipcMain.handle('invoices:list', () => {
  return db.invoices.map(i=>({...i,client_name:db.clients.find(c=>c.id===i.client_id)?.name||'—'})).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
});
ipcMain.handle('invoices:add', (_,inv) => {
  const id=nextId('invoices');
  const invNo='INV-'+new Date().getFullYear()+'-'+String(db.invoices.length+1).padStart(3,'0');
  db.invoices.push({id,...inv,invoice_no:invNo,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id,invoice_no:invNo};
});
ipcMain.handle('invoices:updateStatus', (_,{id,status}) => {
  const i=db.invoices.find(x=>x.id===id); if(i)i.status=status; saveDB(); return{success:true};
});
ipcMain.handle('invoices:delete', (_,{id}) => {
  db.invoices=db.invoices.filter(x=>x.id!==id); saveDB(); return{success:true};
});
ipcMain.handle('invoices:stats', () => {
  const today=new Date().toISOString().slice(0,10);
  return {
    total_billed:db.invoices.filter(i=>i.status!=='draft').reduce((s,i)=>s+(i.total_amount||0),0),
    total_paid:db.invoices.filter(i=>i.status==='paid').reduce((s,i)=>s+(i.total_amount||0),0),
    total_pending:db.invoices.filter(i=>i.status==='sent').reduce((s,i)=>s+(i.total_amount||0),0),
    count_overdue:db.invoices.filter(i=>i.status==='sent'&&i.due_date&&i.due_date<today).length,
  };
});

// ── IPC: Audit ─────────────────────────────────────────────────────────────────
ipcMain.handle('audit:list', (_,{client_id}) => {
  const order={high:1,medium:2,low:3};
  return db.audit_items.filter(a=>a.client_id==client_id).map(a=>({...a,client_name:db.clients.find(c=>c.id===a.client_id)?.name||'—'})).sort((a,b)=>(order[a.risk_level]||3)-(order[b.risk_level]||3));
});
ipcMain.handle('audit:add', (_,a) => {
  const id=nextId('audit_items');
  db.audit_items.push({id,...a,created_at:new Date().toISOString()});
  saveDB(); return{success:true,id};
});
ipcMain.handle('audit:updateStatus', (_,{id,status,observation}) => {
  const a=db.audit_items.find(x=>x.id===id);
  if(a){a.status=status;a.observation=observation||'';}
  saveDB(); return{success:true};
});
ipcMain.handle('audit:delete', (_,{id}) => {
  db.audit_items=db.audit_items.filter(x=>x.id!==id); saveDB(); return{success:true};
});

// ── IPC: Backup ────────────────────────────────────────────────────────────────
ipcMain.handle('backup:run', () => performBackup('manual'));
ipcMain.handle('backup:history', () => [...(db.backup_log||[])].sort((a,b)=>new Date(b.backed_up_at)-new Date(a.backed_up_at)).slice(0,20));
ipcMain.handle('backup:getLocalDir', () => path.join(app.getPath('userData'),'backups'));
ipcMain.handle('backup:getGDriveStatus', () => { const p=[path.join(os.homedir(),'Google Drive'),path.join(os.homedir(),'GoogleDrive'),'G:\\My Drive'].find(x=>{try{return fs.existsSync(x);}catch{return false;}})||null; return{found:!!p,path:p}; });
ipcMain.handle('backup:openFolder', () => { const d=path.join(app.getPath('userData'),'backups'); if(fs.existsSync(d))shell.openPath(d); return{success:true}; });

// ── IPC: Updates ───────────────────────────────────────────────────────────────
ipcMain.handle('update:getVersion', () => ({ version: app.getVersion() }));
ipcMain.handle('update:check', () => ({ success:true }));
ipcMain.handle('update:install', () => ({ success:true }));
