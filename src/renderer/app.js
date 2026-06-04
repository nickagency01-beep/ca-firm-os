// CA Firm OS v1.0 — Complete Platform

// ── State ──────────────────────────────────────────────────────────────────────
const S = {
  user:null, clients:[], documents:[], stats:{total:0,extracted:0,pending:0,filed:0,clients:0},
  licence:null, activeModule:'intake', selectedDoc:null,
  filterClient:'All', filterStatus:'All',
  uploadState:'idle', newDoc:{fileName:'',filePath:'',clientId:'',type:''}, ocrResult:null,
  sidebarOpen:true, addClientOpen:false,
  backup:{history:[],gdriveStatus:{found:false,path:null},localDir:'',running:false,lastResult:null},
  update:{status:'idle',version:'1.0.0',newVersion:null,percent:0,downloaded:false},
  tasks:[], taskStats:{total:0,pending:0,in_progress:0,completed:0,overdue:0},
  selectedTask:null, taskFilter:'all', taskComments:[], showNewTask:false,
  newTask:{title:'',description:'',clientId:'',assignedTo:'',priority:'normal',dueDate:''},
  deadlines:[], deadlineFilter:'upcoming', showNewDeadline:false,
  newDeadline:{title:'',type:'GST',clientId:'',dueDate:'',recurring:'none'},
  gstEntries:[], gstClient:'', gstPeriod:'', gstRecon:null, showNewGST:false,
  notices:[], selectedNotice:null,
  newNotice:{clientId:'',type:'Income Tax',noticeNo:'',issuedBy:'',issueDate:'',dueDate:'',amount:''},
  invoices:[], invoiceStats:{total_billed:0,total_paid:0,total_pending:0,count_overdue:0},
  auditItems:[], auditClient:'',
  aiDraftType:'notice_reply', aiDraftClient:'', aiDraftContext:'', aiDraftResult:'', aiDraftLoading:false,
};

const MOCK_OCR = {
  'Form 16':{party:'Employer Name',amount:'₹8,42,000',date:'31-Mar-2025',pan:'ABCDE1234F',tds:'₹84,200'},
  'Bank Statement':{party:'HDFC Bank',amount:'₹2,18,450',date:'30-Apr-2025',pan:'—',tds:'—'},
  'Purchase Invoice':{party:'ABC Suppliers',amount:'₹1,24,600',date:'15-Apr-2025',pan:'FGHIJ5678K',tds:'₹12,460'},
  'Sale Invoice':{party:'Client Entity',amount:'₹98,000',date:'20-Apr-2025',pan:'KLMNO9012L',tds:'₹9,800'},
  'Form 26AS':{party:'Income Tax Dept',amount:'₹1,05,000',date:'31-Mar-2025',pan:'PQRST5678U',tds:'₹10,500'},
  'GST Certificate':{party:'Client Entity',amount:'—',date:'01-Jan-2024',pan:'VWXYZ3456A',tds:'—'},
  'PAN Card':{party:'Individual',amount:'—',date:'—',pan:'ABCDE1234F',tds:'—'},
  'Aadhaar':{party:'Individual',amount:'—',date:'—',pan:'—',tds:'—'},
  'Rent Receipt':{party:'Landlord Name',amount:'₹25,000',date:'01-Apr-2025',pan:'—',tds:'—'},
  'Other':{party:'Unknown',amount:'—',date:'—',pan:'—',tds:'—'},
};

const MODULES=[
  {id:'intake',label:'Document Intake',icon:'📥'},
  {id:'tasks',label:'Task Engine',icon:'✅'},
  {id:'deadlines',label:'Deadline Calendar',icon:'📅'},
  {id:'gst',label:'GST / TDS Recon',icon:'⚖️'},
  {id:'drafting',label:'AI Drafting',icon:'✍️'},
  {id:'billing',label:'Billing',icon:'💰'},
  {id:'notices',label:'Notice Handler',icon:'🔔'},
  {id:'audit',label:'Audit Tools',icon:'🔍'},
  {id:'backup',label:'Backup & Safety',icon:'🛡️'},
  {id:'licence',label:'Licence',icon:'🔑'},
];

const DOC_TYPES=['Form 16','Bank Statement','Purchase Invoice','Sale Invoice','Form 26AS','GST Certificate','PAN Card','Aadhaar','Rent Receipt','Other'];
const STATUS_COLOR={'Extracted':'#22c55e','Pending Review':'#f59e0b','Filed':'#6366f1'};
const PRIORITY_COLOR={urgent:'#ef4444',high:'#f59e0b',normal:'#6366f1',low:'#475569'};
const TASK_STATUS_COLOR={pending:'#f59e0b',in_progress:'#6366f1',completed:'#22c55e',blocked:'#ef4444'};
const RISK_COLOR={high:'#ef4444',medium:'#f59e0b',low:'#22c55e'};
const USERS=['admin','article1','article2','article3'];

// ── API ────────────────────────────────────────────────────────────────────────
const A={
  async validateLicence(k){return window.caAPI?window.caAPI.validateLicence(k):{valid:k==='CAFOS-DEMO-LOCAL',firm_name:'Demo',plan:'starter',days_remaining:30}},
  async checkLicenceOnStartup(){return window.caAPI?window.caAPI.checkLicenceOnStartup():{valid:false,reason:'No licence'}},
  async clearLicence(){return window.caAPI?window.caAPI.clearLicence():{success:true}},
  async login(u,p){return window.caAPI?window.caAPI.login({username:u,password:p}):(u==='admin'&&p==='admin123'?{success:true,user:{username:'admin',role:'principal'}}:{success:false,error:'Invalid credentials'})},
  async listClients(){return window.caAPI?window.caAPI.listClients():S.clients},
  async addClient(d){return window.caAPI?window.caAPI.addClient(d):{success:true}},
  async listDocuments(){return window.caAPI?window.caAPI.listDocuments():S.documents},
  async addDocument(d){return window.caAPI?window.caAPI.addDocument(d):{success:true}},
  async updateDocStatus(id,s){return window.caAPI?window.caAPI.updateDocStatus(id,s):{success:true}},
  async deleteDocument(id){return window.caAPI?window.caAPI.deleteDocument(id):{success:true}},
  async openFile(){return window.caAPI?window.caAPI.openFile():null},
  async getStats(){return window.caAPI?window.caAPI.getStats():S.stats},
  async runBackup(){return window.caAPI?window.caAPI.runBackup():{success:true,results:[{type:'local',success:true}]}},
  async getBackupHistory(){return window.caAPI?window.caAPI.getBackupHistory():[]},
  async getGDriveStatus(){return window.caAPI?window.caAPI.getGDriveStatus():{found:false,path:null}},
  async getLocalBackupDir(){return window.caAPI?window.caAPI.getLocalBackupDir():''},
  async openBackupFolder(){return window.caAPI?window.caAPI.openBackupFolder():null},
  async getVersion(){return window.caAPI?window.caAPI.getVersion():{version:'1.0.0'}},
  async listTasks(){return window.caAPI?window.caAPI.listTasks():[]},
  async addTask(t){return window.caAPI?window.caAPI.addTask(t):{success:true}},
  async updateTaskStatus(id,s){return window.caAPI?window.caAPI.updateTaskStatus(id,s):{success:true}},
  async deleteTask(id){return window.caAPI?window.caAPI.deleteTask(id):{success:true}},
  async addTaskComment(tid,author,comment){return window.caAPI?window.caAPI.addTaskComment(tid,author,comment):{success:true}},
  async getTaskComments(tid){return window.caAPI?window.caAPI.getTaskComments(tid):[]},
  async getTaskStats(){return window.caAPI?window.caAPI.getTaskStats():S.taskStats},
  async listDeadlines(){return window.caAPI?window.caAPI.listDeadlines():[]},
  async addDeadline(d){return window.caAPI?window.caAPI.addDeadline(d):{success:true}},
  async updateDeadlineStatus(id,s){return window.caAPI?window.caAPI.updateDeadlineStatus(id,s):{success:true}},
  async deleteDeadline(id){return window.caAPI?window.caAPI.deleteDeadline(id):{success:true}},
  async seedDeadlines(cid){return window.caAPI?window.caAPI.seedDeadlines(cid):{success:true}},
  async listGST(cid,p){return window.caAPI?window.caAPI.listGST(cid,p):[]},
  async addGSTEntry(e){return window.caAPI?window.caAPI.addGSTEntry(e):{success:true}},
  async reconcileGST(cid,p){return window.caAPI?window.caAPI.reconcileGST(cid,p):{matched:[],mismatched:[],only_in_2a:[],only_in_books:[]}},
  async listNotices(){return window.caAPI?window.caAPI.listNotices():[]},
  async addNotice(n){return window.caAPI?window.caAPI.addNotice(n):{success:true}},
  async updateNoticeStatus(id,s){return window.caAPI?window.caAPI.updateNoticeStatus(id,s):{success:true}},
  async saveNoticeResponse(id,t){return window.caAPI?window.caAPI.saveNoticeResponse(id,t):{success:true}},
  async deleteNotice(id){return window.caAPI?window.caAPI.deleteNotice(id):{success:true}},
  async listInvoices(){return window.caAPI?window.caAPI.listInvoices():[]},
  async addInvoice(inv){return window.caAPI?window.caAPI.addInvoice(inv):{success:true,invoice_no:'INV-001'}},
  async updateInvoiceStatus(id,s){return window.caAPI?window.caAPI.updateInvoiceStatus(id,s):{success:true}},
  async deleteInvoice(id){return window.caAPI?window.caAPI.deleteInvoice(id):{success:true}},
  async getInvoiceStats(){return window.caAPI?window.caAPI.getInvoiceStats():S.invoiceStats},
  async listAuditItems(cid){return window.caAPI?window.caAPI.listAuditItems(cid):[]},
  async addAuditItem(a){return window.caAPI?window.caAPI.addAuditItem(a):{success:true}},
  async updateAuditItem(id,s,obs){return window.caAPI?window.caAPI.updateAuditItem(id,s,obs):{success:true}},
  async deleteAuditItem(id){return window.caAPI?window.caAPI.deleteAuditItem(id):{success:true}},
};

// ── DOM helper ─────────────────────────────────────────────────────────────────
function el(tag,attrs={},...children){
  const e=document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>{
    if(k==='style'&&typeof v==='object')Object.assign(e.style,v);
    else if(k.startsWith('on'))e.addEventListener(k.slice(2).toLowerCase(),v);
    else e.setAttribute(k,v);
  });
  children.flat().forEach(c=>{if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c);});
  return e;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
const fmtCur=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const fmtDate=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'—';
const iStyle=()=>({width:'100%',background:'#0f1117',border:'1px solid #1e2533',borderRadius:'7px',padding:'8px 10px',color:'#e2e8f0',fontSize:'11px',outline:'none',display:'block'});
function lw(label,inp){return el('div',{style:{marginBottom:'10px'}},el('label',{style:{fontSize:'9px',color:'#475569',display:'block',marginBottom:'3px',letterSpacing:'0.07em'}},label),inp);}
function sTitle(t){return el('div',{style:{fontSize:'11px',fontWeight:'600',color:'#6366f1',marginBottom:'14px',letterSpacing:'0.08em'}},t);}
function crd(...ch){return el('div',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'12px',padding:'18px',marginBottom:'14px'}},...ch);}
function addB(lbl,onClick){return el('button',{style:{padding:'8px 16px',borderRadius:'8px',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',border:'none',color:'#fff',fontSize:'11px',fontWeight:'600',cursor:'pointer'},onClick},lbl);}
function tHdr(...cols){return el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'7px 12px',fontSize:'10px',color:'#334155',letterSpacing:'0.08em',borderBottom:'1px solid #1e2533'}},...cols.map(c=>el('span',{},c[0])));}
function pill(label,val,color){return el('div',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'8px',padding:'10px 16px',textAlign:'center',flex:'1'}},el('div',{style:{fontSize:'17px',fontWeight:'700',color,fontFamily:'Syne,sans-serif'}},String(val)),el('div',{style:{fontSize:'10px',color:'#475569',marginTop:'2px'}},label));}
function statusSel(current,options,onChange){return el('select',{style:{fontSize:'10px',background:'#0f1117',border:'1px solid #1e2533',borderRadius:'6px',padding:'3px 6px',color:'#e2e8f0',outline:'none',cursor:'pointer'},onClick:e=>e.stopPropagation(),onChange},options.map(s=>el('option',{value:s,...(current===s?{selected:''}:{})},s.replace(/_/g,' '))));}

// ── Load all data ──────────────────────────────────────────────────────────────
async function loadAll(){
  [S.clients,S.documents,S.stats,S.tasks,S.taskStats,S.deadlines,S.notices,S.invoices,S.invoiceStats]=await Promise.all([
    A.listClients(),A.listDocuments(),A.getStats(),A.listTasks(),A.getTaskStats(),
    A.listDeadlines(),A.listNotices(),A.listInvoices(),A.getInvoiceStats()
  ]);
  [S.backup.history,S.backup.gdriveStatus,S.backup.localDir]=await Promise.all([A.getBackupHistory(),A.getGDriveStatus(),A.getLocalBackupDir()]);
}

// ── Boot ───────────────────────────────────────────────────────────────────────
async function boot(){
  const app=document.getElementById('app');
  app.innerHTML='';
  app.appendChild(el('div',{style:{height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#0f1117'}},
    el('div',{style:{textAlign:'center',color:'#475569',fontSize:'12px'}},el('div',{style:{fontSize:'36px',marginBottom:'12px'}},'⚡'),el('div',{},'Starting CA Firm OS...'))
  ));
  const vr=await A.getVersion(); if(vr.version)S.update.version=vr.version;
  const lr=await A.checkLicenceOnStartup();
  if(lr.valid){S.licence=lr;await loadAll();renderLogin();}
  else renderActivation(lr.reason);
}

// ── Activation Screen ──────────────────────────────────────────────────────────
function renderActivation(errMsg=''){
  const app=document.getElementById('app'); app.innerHTML='';
  const kIn=el('input',{type:'text',placeholder:'CAFOS-XXXX-XXXX',style:{...iStyle(),fontSize:'13px',textAlign:'center',letterSpacing:'0.1em',marginBottom:'10px'}});
  const errEl=el('div',{style:{color:'#ef4444',fontSize:'11px',marginBottom:'8px',minHeight:'16px',textAlign:'center'}},errMsg||'');
  const okEl=el('div',{style:{color:'#22c55e',fontSize:'11px',marginBottom:'8px',minHeight:'16px',textAlign:'center'}});
  const btn=el('button',{style:{width:'100%',padding:'12px',borderRadius:'8px',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',border:'none',color:'#fff',fontSize:'13px',fontWeight:'600',cursor:'pointer'},
    onClick:async()=>{
      const k=kIn.value.trim().toUpperCase();
      if(!k){errEl.textContent='Enter licence key';return;}
      btn.textContent='Validating...';btn.style.opacity='0.7';errEl.textContent='';
      const r=await A.validateLicence(k);
      btn.textContent='ACTIVATE';btn.style.opacity='1';
      if(r.valid){S.licence=r;okEl.textContent=`✓ Activated — ${r.firm_name}`;setTimeout(async()=>{await loadAll();renderLogin();},1000);}
      else errEl.textContent=r.reason||'Invalid key';
    }
  },'ACTIVATE');
  kIn.addEventListener('keydown',e=>{if(e.key==='Enter')btn.click();});
  app.appendChild(el('div',{style:{height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'radial-gradient(ellipse at 50% 0%,rgba(99,102,241,0.1) 0%,#0f1117 60%)'}},
    el('div',{style:{width:'420px',background:'#151820',border:'1px solid #1e2533',borderRadius:'14px',padding:'36px 32px'}},
      el('div',{style:{textAlign:'center',marginBottom:'28px'}},el('div',{style:{fontSize:'36px',marginBottom:'8px'}},'⚡'),el('div',{style:{fontFamily:'Syne,sans-serif',fontSize:'20px',fontWeight:'800',color:'#fff'}},'CA FIRM OS'),el('div',{style:{fontSize:'11px',color:'#475569',marginTop:'4px'}},'Enter licence key to continue')),
      el('label',{style:{fontSize:'10px',color:'#475569',display:'block',marginBottom:'5px'}},'LICENCE KEY'),
      kIn,errEl,okEl,btn,
      el('div',{style:{marginTop:'16px',padding:'12px',background:'rgba(99,102,241,0.06)',border:'1px solid rgba(99,102,241,0.12)',borderRadius:'8px',fontSize:'10px',color:'#475569',lineHeight:'1.8'}},
        'Test key: CAFOS-DEMO-LOCAL\nContact support for your firm key.'
      )
    )
  ));
}

// ── Login ──────────────────────────────────────────────────────────────────────
function renderLogin(){
  const app=document.getElementById('app'); app.innerHTML='';
  const uIn=el('input',{type:'text',placeholder:'Username',style:{...iStyle(),fontSize:'13px',marginBottom:'12px'}});
  const pIn=el('input',{type:'password',placeholder:'Password',style:{...iStyle(),fontSize:'13px',marginBottom:'14px'}});
  const errEl=el('div',{style:{color:'#ef4444',fontSize:'11px',marginBottom:'10px',minHeight:'16px'}});
  const btn=el('button',{style:{width:'100%',padding:'12px',borderRadius:'8px',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',border:'none',color:'#fff',fontSize:'13px',fontWeight:'600',cursor:'pointer'},
    onClick:async()=>{const r=await A.login(uIn.value,pIn.value);if(r.success){S.user=r.user;renderApp();}else errEl.textContent=r.error||'Invalid credentials';}
  },'LOGIN →');
  pIn.addEventListener('keydown',e=>{if(e.key==='Enter')btn.click();});
  app.appendChild(el('div',{style:{height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'radial-gradient(ellipse at 50% 0%,rgba(99,102,241,0.12) 0%,#0f1117 60%)'}},
    el('div',{style:{width:'360px',background:'#151820',border:'1px solid #1e2533',borderRadius:'14px',padding:'36px 32px'}},
      el('div',{style:{textAlign:'center',marginBottom:'28px'}},el('div',{style:{fontSize:'36px',marginBottom:'8px'}},'⚡'),el('div',{style:{fontFamily:'Syne,sans-serif',fontSize:'20px',fontWeight:'800',color:'#fff'}},'CA FIRM OS'),el('div',{style:{fontSize:'11px',color:'#475569',marginTop:'4px'}},'Your data. Your machine. Always.')),
      uIn,pIn,errEl,btn,
      S.licence?el('div',{style:{marginTop:'14px',padding:'10px',background:'rgba(34,197,94,0.06)',border:'1px solid rgba(34,197,94,0.15)',borderRadius:'8px',fontSize:'10px',color:'#475569',textAlign:'center'}},`✓ ${S.licence.firm_name} · ${S.licence.plan} · ${S.licence.days_remaining} days`):null,
      el('div',{style:{marginTop:'12px',fontSize:'10px',color:'#334155',textAlign:'center'}},'admin / admin123  ·  article1 / pass123')
    )
  ));
}

// ── Main App ───────────────────────────────────────────────────────────────────
function renderApp(){
  const app=document.getElementById('app'); app.innerHTML='';
  app.appendChild(el('div',{style:{display:'flex',height:'100vh',background:'#0f1117',overflow:'hidden'}},renderSidebar(),renderMain()));
}

function renderSidebar(){
  const w=S.sidebarOpen?'220px':'60px';
  const sb=el('div',{style:{width:w,transition:'width 0.3s',background:'#151820',borderRight:'1px solid #1e2533',display:'flex',flexDirection:'column',overflow:'hidden',flexShrink:'0'}});
  sb.appendChild(el('div',{style:{padding:'16px 14px 12px',display:'flex',alignItems:'center',gap:'10px',borderBottom:'1px solid #1e2533'}},
    el('div',{style:{width:'32px',height:'32px',borderRadius:'8px',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'16px',flexShrink:'0'}},'⚡'),
    S.sidebarOpen?el('span',{style:{fontFamily:'Syne,sans-serif',fontWeight:'800',fontSize:'13px',color:'#fff',whiteSpace:'nowrap'}},'CA FIRM OS'):null,
    el('div',{style:{marginLeft:'auto',cursor:'pointer',opacity:'0.4',fontSize:'12px',color:'#94a3b8'},onClick:()=>{S.sidebarOpen=!S.sidebarOpen;renderApp();}},S.sidebarOpen?'◀':'▶')
  ));
  const list=el('div',{style:{flex:'1',padding:'10px 8px',overflowY:'auto'}});
  MODULES.forEach(m=>{
    const isAct=S.activeModule===m.id;
    list.appendChild(el('div',{
      style:{display:'flex',alignItems:'center',gap:'10px',padding:'9px 10px',borderRadius:'8px',marginBottom:'2px',cursor:'pointer',background:isAct?'rgba(99,102,241,0.18)':'transparent',borderLeft:isAct?'2px solid #6366f1':'2px solid transparent',transition:'all 0.15s'},
      onClick:()=>{S.activeModule=m.id;S.selectedDoc=null;S.selectedTask=null;renderApp();}
    },el('span',{style:{fontSize:'16px',flexShrink:'0'}},m.icon),S.sidebarOpen?el('span',{style:{fontSize:'11px',color:isAct?'#a5b4fc':'#94a3b8',whiteSpace:'nowrap'}},m.label):null));
  });
  sb.appendChild(list);
  if(S.sidebarOpen)sb.appendChild(el('div',{style:{padding:'10px 14px',borderTop:'1px solid #1e2533',fontSize:'10px',color:'#334155'}},`${S.user?.username||'—'} · ${S.user?.role||'—'} · v${S.update.version}`));
  return sb;
}

function renderMain(){
  const titles={intake:'Document Intake',tasks:'Task Engine',deadlines:'Deadline Calendar',gst:'GST / TDS Recon',drafting:'AI Drafting',billing:'Billing',notices:'Notice Handler',audit:'Audit Tools',backup:'Backup & Safety',licence:'Licence'};
  const subs={intake:'OCR · Auto-extract · Client tagging',tasks:'Assign · Track · Complete',deadlines:'All compliance deadlines',gst:'2A vs Books reconciliation',drafting:'AI-powered documents',billing:'Invoice · Track payments',notices:'IT · GST · ROC notices',audit:'Vouching · Risk flagging',backup:'Local + Google Drive',licence:'Manage licence key'};
  const statsBar=el('div',{style:{display:'flex',gap:'8px'}});
  [{l:'Total',v:S.stats.total,c:'#6366f1'},{l:'Extracted',v:S.stats.extracted,c:'#22c55e'},{l:'Pending',v:S.stats.pending,c:'#f59e0b'},{l:'Filed',v:S.stats.filed,c:'#8b5cf6'},{l:'Clients',v:S.stats.clients,c:'#06b6d4'}].forEach(x=>{
    statsBar.appendChild(el('div',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'8px',padding:'6px 14px',textAlign:'center'}},el('div',{style:{fontSize:'17px',fontWeight:'700',color:x.c,fontFamily:'Syne,sans-serif'}},String(x.v)),el('div',{style:{fontSize:'10px',color:'#475569'}},x.l)));
  });
  const main=el('div',{style:{flex:'1',display:'flex',flexDirection:'column',overflow:'hidden'}});
  main.appendChild(el('div',{style:{padding:'14px 26px',borderBottom:'1px solid #1e2533',display:'flex',alignItems:'center',justifyContent:'space-between',background:'#0f1117',flexShrink:'0'}},
    el('div',{},el('div',{style:{fontFamily:'Syne,sans-serif',fontSize:'17px',fontWeight:'800',color:'#fff',letterSpacing:'-0.02em'}},titles[S.activeModule]||''),el('div',{style:{fontSize:'10px',color:'#475569',marginTop:'2px'}},subs[S.activeModule]||'')),
    statsBar
  ));
  const body=el('div',{style:{flex:'1',overflow:'auto',padding:'22px 26px'}});
  const renders={intake:renderIntake,tasks:renderTasks,deadlines:renderDeadlines,gst:renderGST,drafting:renderDrafting,billing:renderBilling,notices:renderNotices,audit:renderAudit,backup:renderBackup,licence:renderLicence};
  const fn=renders[S.activeModule];
  if(fn)body.appendChild(fn());
  main.appendChild(body);
  return main;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 1: DOCUMENT INTAKE
// ══════════════════════════════════════════════════════════════════════════════
function renderIntake(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  // Upload panel
  const panel=el('div',{style:{width:'300px',flexShrink:'0',display:'flex',flexDirection:'column',gap:'14px'}});
  const card=crd(sTitle('+ NEW DOCUMENT'));
  const dzName=el('div',{style:{fontSize:'11px',color:'#475569'}},S.newDoc.fileName||'Click to select file');
  const dz=el('div',{style:{border:'2px dashed #1e2533',borderRadius:'10px',padding:'20px',textAlign:'center',cursor:'pointer',marginBottom:'12px',background:'#0f1117',transition:'all 0.2s'},
    onClick:async()=>{const r=await A.openFile();if(r){S.newDoc.filePath=r.filePath;S.newDoc.fileName=r.fileName;dzName.textContent=r.fileName;dz.style.borderColor='#6366f1';}}
  },el('div',{style:{fontSize:'24px',marginBottom:'6px'}},'📎'),dzName,el('div',{style:{fontSize:'10px',color:'#334155',marginTop:'3px'}},'PDF · JPG · PNG · XLSX'));
  card.appendChild(dz);
  const cSel=el('select',{style:iStyle(),onChange:e=>S.newDoc.clientId=e.target.value},el('option',{value:''},'Select client...'),...S.clients.map(c=>el('option',{value:String(c.id)},c.name)));
  cSel.style.marginBottom='10px';
  card.appendChild(lw('CLIENT',cSel));
  const tSel=el('select',{style:iStyle(),onChange:e=>S.newDoc.type=e.target.value},el('option',{value:''},'Select type...'),...DOC_TYPES.map(t=>el('option',{value:t},t)));
  tSel.style.marginBottom='14px';
  card.appendChild(lw('DOCUMENT TYPE',tSel));
  if(S.uploadState==='idle'){
    const can=S.newDoc.fileName&&S.newDoc.clientId&&S.newDoc.type;
    card.appendChild(el('button',{style:{width:'100%',padding:'10px',borderRadius:'8px',background:can?'linear-gradient(135deg,#6366f1,#8b5cf6)':'#1e2533',border:'none',color:can?'#fff':'#475569',fontSize:'12px',fontWeight:'600',cursor:can?'pointer':'not-allowed'},
      onClick:async()=>{if(!can)return;S.uploadState='scanning';renderApp();setTimeout(()=>{S.ocrResult=MOCK_OCR[S.newDoc.type]||MOCK_OCR['Other'];S.uploadState='done';renderApp();},1500);}
    },'SCAN & EXTRACT'));
  }
  if(S.uploadState==='scanning'){card.appendChild(el('div',{style:{textAlign:'center',padding:'12px 0'}},el('div',{style:{fontSize:'20px',marginBottom:'6px'}},'🔍'),el('div',{style:{fontSize:'11px',color:'#f59e0b'}},'Scanning document...'),el('div',{style:{fontSize:'10px',color:'#475569',marginTop:'3px'}},'Extracting fields')));}
  if(S.uploadState==='done'&&S.ocrResult){
    const rb=el('div',{style:{background:'rgba(34,197,94,0.07)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'8px',padding:'12px'}});
    rb.appendChild(el('div',{style:{fontSize:'10px',color:'#22c55e',fontWeight:'600',marginBottom:'10px'}},'✓ EXTRACTION COMPLETE'));
    Object.entries(S.ocrResult).forEach(([k,v])=>rb.appendChild(el('div',{style:{display:'flex',justifyContent:'space-between',marginBottom:'5px'}},el('span',{style:{fontSize:'10px',color:'#475569',textTransform:'uppercase'}},k),el('span',{style:{fontSize:'11px',color:'#e2e8f0'}},v))));
    rb.appendChild(el('button',{style:{width:'100%',marginTop:'10px',padding:'8px',background:'rgba(34,197,94,0.15)',border:'1px solid rgba(34,197,94,0.3)',borderRadius:'7px',color:'#22c55e',fontSize:'11px',fontWeight:'600',cursor:'pointer'},
      onClick:async()=>{
        const client=S.clients.find(c=>String(c.id)===S.newDoc.clientId);
        await A.addDocument({file_name:S.newDoc.fileName,file_path:S.newDoc.filePath,client_id:parseInt(S.newDoc.clientId),client_name:client?.name||'—',doc_type:S.newDoc.type,status:'Extracted',ocr_party:S.ocrResult.party,ocr_amount:S.ocrResult.amount,ocr_date:S.ocrResult.date,ocr_pan:S.ocrResult.pan,ocr_tds:S.ocrResult.tds});
        S.newDoc={fileName:'',filePath:'',clientId:'',type:''};S.ocrResult=null;S.uploadState='idle';
        await loadAll();renderApp();
      }
    },'CONFIRM & SAVE →'));
    card.appendChild(rb);
  }
  panel.appendChild(card);
  panel.appendChild(el('button',{style:{width:'100%',padding:'9px',borderRadius:'8px',background:'transparent',border:'1px dashed #1e2533',color:'#475569',fontSize:'11px',cursor:'pointer'},onClick:()=>{S.addClientOpen=!S.addClientOpen;renderApp();}},'+ Add New Client'));
  if(S.addClientOpen){
    const nIn=el('input',{type:'text',placeholder:'Client name *',style:{...iStyle(),marginBottom:'8px'}});
    const pIn=el('input',{type:'text',placeholder:'PAN',style:{...iStyle(),marginBottom:'8px'}});
    const gIn=el('input',{type:'text',placeholder:'GSTIN',style:{...iStyle(),marginBottom:'10px'}});
    panel.appendChild(crd(sTitle('NEW CLIENT'),nIn,pIn,gIn,addB('Save Client',async()=>{if(!nIn.value.trim())return;await A.addClient({name:nIn.value.trim(),pan:pIn.value.trim(),gstin:gIn.value.trim()});S.addClientOpen=false;await loadAll();renderApp();})));
  }
  wrap.appendChild(panel);
  // Document list
  const right=el('div',{style:{flex:'1',display:'flex',flexDirection:'column',minWidth:'0'}});
  const fb=el('div',{style:{display:'flex',gap:'8px',marginBottom:'14px',alignItems:'center'}});
  fb.appendChild(el('select',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'7px',padding:'7px 12px',color:'#94a3b8',fontSize:'11px',outline:'none'},onChange:e=>{S.filterClient=e.target.value;renderApp();}},el('option',{value:'All'},'All Clients'),...S.clients.map(c=>el('option',{value:c.name},c.name))));
  fb.appendChild(el('select',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'7px',padding:'7px 12px',color:'#94a3b8',fontSize:'11px',outline:'none'},onChange:e=>{S.filterStatus=e.target.value;renderApp();}},['All','Extracted','Pending Review','Filed'].map(s=>el('option',{value:s},s))));
  const filtered=S.documents.filter(d=>(S.filterClient==='All'||d.client_name===S.filterClient)&&(S.filterStatus==='All'||d.status===S.filterStatus));
  fb.appendChild(el('div',{style:{marginLeft:'auto',fontSize:'10px',color:'#334155'}},`${filtered.length} docs`));
  right.appendChild(fb);
  const cols=[['DOCUMENT','2fr'],['CLIENT','1.5fr'],['TYPE','1fr'],['DATE','1fr'],['STATUS','1fr'],['','36px']];
  right.appendChild(tHdr(...cols));
  filtered.forEach(doc=>{
    const isSel=S.selectedDoc?.id===doc.id;
    const date=doc.uploaded_at?new Date(doc.uploaded_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'—';
    const sc=STATUS_COLOR[doc.status]||'#475569';
    right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',cursor:'pointer',background:isSel?'rgba(99,102,241,0.08)':'transparent'},onClick:()=>{S.selectedDoc=isSel?null:doc;renderApp();}},
      el('span',{style:{fontSize:'12px',color:'#cbd5e1',display:'flex',alignItems:'center',gap:'6px',overflow:'hidden'}},el('span',{},'📄'),el('span',{style:{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},doc.file_name||'')),
      el('span',{style:{fontSize:'11px',color:'#94a3b8',alignSelf:'center'}},doc.client_name||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},doc.doc_type||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},date),
      el('span',{style:{alignSelf:'center'}},el('span',{style:{fontSize:'10px',padding:'3px 8px',borderRadius:'20px',background:`${sc}18`,color:sc,border:`1px solid ${sc}33`}},doc.status||'')),
      el('span',{style:{alignSelf:'center',fontSize:'12px',color:'#334155',cursor:'pointer',textAlign:'center'},onClick:async e=>{e.stopPropagation();await A.deleteDocument(doc.id);if(S.selectedDoc?.id===doc.id)S.selectedDoc=null;await loadAll();renderApp();}},'✕')
    ));
  });
  if(!filtered.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'50px',color:'#334155',fontSize:'12px'}},'No documents yet'));
  if(S.selectedDoc){
    const doc=S.selectedDoc;
    const det=crd(el('div',{style:{fontSize:'11px',color:'#6366f1',fontWeight:'600',marginBottom:'12px'}},'EXTRACTED DATA — '+doc.file_name));
    const g=el('div',{style:{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'10px',marginBottom:'14px'}});
    [['Party',doc.ocr_party],['Amount',doc.ocr_amount],['Date',doc.ocr_date],['PAN',doc.ocr_pan],['TDS',doc.ocr_tds]].forEach(([k,v])=>{
      g.appendChild(el('div',{style:{background:'#0f1117',border:'1px solid #1e2533',borderRadius:'8px',padding:'10px'}},el('div',{style:{fontSize:'9px',color:'#475569',marginBottom:'3px',textTransform:'uppercase'}},k),el('div',{style:{fontSize:'13px',color:'#e2e8f0',fontWeight:'600'}},v||'—')));
    });
    det.appendChild(g);
    const acts=el('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap'}});
    [['✅ Reviewed','Extracted'],['🗄 Filed','Filed'],['⏳ Pending','Pending Review']].forEach(([label,status])=>{
      acts.appendChild(el('button',{style:{padding:'7px 14px',borderRadius:'7px',fontSize:'11px',background:doc.status===status?'rgba(99,102,241,0.15)':'#0f1117',border:`1px solid ${doc.status===status?'#6366f1':'#1e2533'}`,color:doc.status===status?'#a5b4fc':'#94a3b8',cursor:'pointer'},
        onClick:async()=>{await A.updateDocStatus(doc.id,status);await loadAll();S.selectedDoc=S.documents.find(d=>d.id===doc.id)||null;renderApp();}
      },label));
    });
    det.appendChild(acts);
    right.appendChild(det);
  }
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 2: TASK ENGINE
// ══════════════════════════════════════════════════════════════════════════════
function renderTasks(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const left=el('div',{style:{flex:'1',display:'flex',flexDirection:'column',minWidth:'0'}});
  const today=new Date().toISOString().slice(0,10);
  // Filter tabs + new task button
  const tb=el('div',{style:{display:'flex',gap:'8px',marginBottom:'14px',alignItems:'center',flexWrap:'wrap'}});
  const ts=S.taskStats;
  [{f:'all',l:'All',v:ts.total,c:'#6366f1'},{f:'pending',l:'Pending',v:ts.pending,c:'#f59e0b'},{f:'in_progress',l:'In Progress',v:ts.in_progress,c:'#6366f1'},{f:'completed',l:'Done',v:ts.completed,c:'#22c55e'},{f:'overdue',l:'Overdue',v:ts.overdue,c:'#ef4444'}].forEach(x=>{
    const isA=S.taskFilter===x.f;
    tb.appendChild(el('div',{style:{padding:'5px 12px',borderRadius:'20px',fontSize:'11px',cursor:'pointer',background:isA?`${x.c}20`:'transparent',border:`1px solid ${isA?x.c:'#1e2533'}`,color:isA?x.c:'#475569'},onClick:()=>{S.taskFilter=x.f;S.selectedTask=null;renderApp();}},`${x.l} ${x.v}`));
  });
  tb.appendChild(el('button',{style:{marginLeft:'auto',padding:'7px 16px',borderRadius:'8px',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',border:'none',color:'#fff',fontSize:'11px',fontWeight:'600',cursor:'pointer'},onClick:()=>{S.showNewTask=!S.showNewTask;renderApp();}},S.showNewTask?'✕ Cancel':'+ New Task'));
  left.appendChild(tb);
  if(S.showNewTask){
    const f=crd(sTitle('NEW TASK'));
    const tIn=el('input',{type:'text',placeholder:'Task title *',style:{...iStyle(),marginBottom:'10px'}});
    const dIn=el('textarea',{placeholder:'Description...',style:{...iStyle(),minHeight:'55px',resize:'vertical',marginBottom:'10px'}});
    const grid=el('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',marginBottom:'10px'}});
    const cSel=el('select',{style:iStyle()},el('option',{value:''},'Client...'),...S.clients.map(c=>el('option',{value:c.id},c.name)));
    const aSel=el('select',{style:iStyle()},el('option',{value:''},'Assign to...'),...USERS.map(u=>el('option',{value:u},u)));
    const pSel=el('select',{style:iStyle()},['normal','high','urgent','low'].map(p=>el('option',{value:p},p.charAt(0).toUpperCase()+p.slice(1))));
    const duIn=el('input',{type:'date',style:iStyle()});
    grid.appendChild(lw('CLIENT',cSel));grid.appendChild(lw('ASSIGN TO',aSel));
    grid.appendChild(lw('PRIORITY',pSel));grid.appendChild(lw('DUE DATE',duIn));
    f.appendChild(tIn);f.appendChild(dIn);f.appendChild(grid);
    f.appendChild(addB('Create Task',async()=>{
      if(!tIn.value.trim())return;
      await A.addTask({title:tIn.value.trim(),description:dIn.value,client_id:cSel.value?parseInt(cSel.value):null,assigned_to:aSel.value,assigned_by:S.user?.username||'admin',priority:pSel.value||'normal',due_date:duIn.value||null,status:'pending'});
      S.showNewTask=false;S.newTask={title:'',description:'',clientId:'',assignedTo:'',priority:'normal',dueDate:''};await loadAll();renderApp();
    }));
    left.appendChild(f);
  }
  let filtered=S.tasks;
  if(S.taskFilter==='pending')filtered=S.tasks.filter(t=>t.status==='pending');
  else if(S.taskFilter==='in_progress')filtered=S.tasks.filter(t=>t.status==='in_progress');
  else if(S.taskFilter==='completed')filtered=S.tasks.filter(t=>t.status==='completed');
  else if(S.taskFilter==='overdue')filtered=S.tasks.filter(t=>t.status!=='completed'&&t.due_date&&t.due_date<today);
  const cols=[['TASK','3fr'],['CLIENT','1.5fr'],['ASSIGNED','1fr'],['DUE','1fr'],['PRIORITY','90px'],['STATUS','110px']];
  left.appendChild(tHdr(...cols));
  filtered.forEach(task=>{
    const isSel=S.selectedTask?.id===task.id;
    const over=task.status!=='completed'&&task.due_date&&task.due_date<today;
    const pc=PRIORITY_COLOR[task.priority]||'#475569';
    const sSel=statusSel(task.status,['pending','in_progress','completed','blocked'],async e=>{await A.updateTaskStatus(task.id,e.target.value);await loadAll();if(S.selectedTask?.id===task.id)S.selectedTask=S.tasks.find(t=>t.id===task.id)||null;renderApp();});
    left.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',cursor:'pointer',background:isSel?'rgba(99,102,241,0.08)':over?'rgba(239,68,68,0.03)':'transparent',borderLeft:isSel?'2px solid #6366f1':'2px solid transparent'},
      onClick:async()=>{if(isSel){S.selectedTask=null;S.taskComments=[];}else{S.selectedTask=task;S.taskComments=await A.getTaskComments(task.id);}renderApp();}
    },
      el('span',{style:{fontSize:'12px',color:task.status==='completed'?'#475569':'#cbd5e1',display:'flex',alignItems:'center',gap:'7px',overflow:'hidden',textDecoration:task.status==='completed'?'line-through':'none'}},el('span',{},task.status==='completed'?'✅':over?'🔴':'📋'),el('span',{style:{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},task.title)),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},task.client_name||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},task.assigned_to||'—'),
      el('span',{style:{fontSize:'11px',color:over?'#ef4444':'#64748b',alignSelf:'center',fontWeight:over?'600':'400'}},task.due_date?new Date(task.due_date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'—'),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},el('span',{style:{fontSize:'10px',padding:'2px 7px',borderRadius:'10px',background:`${pc}15`,color:pc,border:`1px solid ${pc}30`}},task.priority)),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},sSel)
    ));
  });
  if(!filtered.length)left.appendChild(el('div',{style:{textAlign:'center',padding:'40px',color:'#334155',fontSize:'12px'}},'No tasks found'));
  wrap.appendChild(left);
  // Task detail panel
  if(S.selectedTask){
    const task=S.selectedTask;
    const over=task.status!=='completed'&&task.due_date&&task.due_date<today;
    const panel=el('div',{style:{width:'300px',flexShrink:'0',display:'flex',flexDirection:'column',gap:'12px'}});
    const dc=crd();
    dc.appendChild(el('div',{style:{display:'flex',justifyContent:'space-between',marginBottom:'12px'}},el('div',{style:{fontSize:'13px',color:'#e2e8f0',fontWeight:'600',flex:'1',lineHeight:'1.4'}},task.title),el('span',{style:{cursor:'pointer',color:'#334155',fontSize:'14px'},onClick:()=>{S.selectedTask=null;S.taskComments=[];renderApp();}},'✕')));
    if(task.description)dc.appendChild(el('div',{style:{fontSize:'11px',color:'#64748b',marginBottom:'12px',lineHeight:'1.6',background:'#0f1117',borderRadius:'6px',padding:'10px'}},task.description));
    [['Client',task.client_name||'—'],['Assigned to',task.assigned_to||'—'],['Assigned by',task.assigned_by||'—'],['Due',task.due_date?fmtDate(task.due_date):'—'],['Priority',task.priority]].forEach(([k,v])=>{
      dc.appendChild(el('div',{style:{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid #1a2030'}},el('span',{style:{fontSize:'10px',color:'#475569',textTransform:'uppercase'}},k),el('span',{style:{fontSize:'11px',color:k==='Due'&&over?'#ef4444':'#e2e8f0'}},v)));
    });
    if(over)dc.appendChild(el('div',{style:{marginTop:'10px',padding:'8px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'6px',fontSize:'10px',color:'#ef4444'}},'⚠ This task is overdue'));
    const stWrap=el('div',{style:{display:'flex',gap:'6px',marginTop:'12px'}});
    ['pending','in_progress','completed'].forEach(s=>{const sc=TASK_STATUS_COLOR[s];stWrap.appendChild(el('button',{style:{flex:'1',padding:'6px 4px',borderRadius:'7px',fontSize:'10px',cursor:'pointer',background:task.status===s?`${sc}20`:'transparent',border:`1px solid ${task.status===s?sc:'#1e2533'}`,color:task.status===s?sc:'#475569'},onClick:async()=>{await A.updateTaskStatus(task.id,s);await loadAll();S.selectedTask=S.tasks.find(t=>t.id===task.id)||null;renderApp();}},s.replace('_',' ')));});
    dc.appendChild(stWrap);
    dc.appendChild(el('button',{style:{width:'100%',marginTop:'10px',padding:'7px',borderRadius:'7px',background:'transparent',border:'1px solid rgba(239,68,68,0.2)',color:'#ef4444',fontSize:'10px',cursor:'pointer'},
      onClick:async()=>{if(!confirm('Delete task?'))return;await A.deleteTask(task.id);S.selectedTask=null;S.taskComments=[];await loadAll();renderApp();}
    },'Delete Task'));
    panel.appendChild(dc);
    // Comments
    const cc=crd(sTitle('COMMENTS'));
    if(!S.taskComments.length)cc.appendChild(el('div',{style:{fontSize:'11px',color:'#334155',textAlign:'center',padding:'10px 0'}},'No comments yet'));
    else{const cl=el('div',{style:{maxHeight:'150px',overflowY:'auto',marginBottom:'10px'}});S.taskComments.forEach(c=>{cl.appendChild(el('div',{style:{marginBottom:'8px',paddingBottom:'8px',borderBottom:'1px solid #1a2030'}},el('div',{style:{display:'flex',justifyContent:'space-between',marginBottom:'3px'}},el('span',{style:{fontSize:'10px',color:'#6366f1',fontWeight:'600'}},c.author||'—'),el('span',{style:{fontSize:'9px',color:'#334155'}},c.created_at?new Date(c.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'')),el('div',{style:{fontSize:'11px',color:'#94a3b8',lineHeight:'1.5'}},c.comment)));});cc.appendChild(cl);}
    const cIn=el('textarea',{placeholder:'Add comment...',style:{...iStyle(),resize:'none',height:'55px',marginBottom:'8px'}});
    cc.appendChild(cIn);
    cc.appendChild(el('button',{style:{width:'100%',padding:'7px',borderRadius:'7px',background:'rgba(99,102,241,0.15)',border:'1px solid rgba(99,102,241,0.25)',color:'#a5b4fc',fontSize:'11px',cursor:'pointer'},
      onClick:async()=>{const t=cIn.value.trim();if(!t)return;await A.addTaskComment(task.id,S.user?.username||'admin',t);cIn.value='';S.taskComments=await A.getTaskComments(task.id);renderApp();}
    },'Post Comment'));
    panel.appendChild(cc);
    wrap.appendChild(panel);
  }
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 3: DEADLINE CALENDAR
// ══════════════════════════════════════════════════════════════════════════════
function renderDeadlines(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const left=el('div',{style:{width:'280px',flexShrink:'0'}});
  const right=el('div',{style:{flex:'1'}});
  left.appendChild(crd(sTitle('AUTO-GENERATE'),lw('CLIENT',el('select',{id:'sc',style:iStyle()},el('option',{value:''},'All Clients'),...S.clients.map(c=>el('option',{value:c.id},c.name)))),addB('Generate Standard Deadlines',async()=>{const v=document.getElementById('sc').value;await A.seedDeadlines(v||null);await loadAll();renderApp();})));
  left.appendChild(crd(sTitle('+ ADD DEADLINE'),
    lw('TITLE',el('input',{id:'dt',type:'text',placeholder:'e.g. GSTR-3B',style:iStyle()})),
    lw('TYPE',el('select',{id:'dty',style:iStyle()},['GST','TDS','Income Tax','ROC','RERA','Other'].map(t=>el('option',{value:t},t)))),
    lw('CLIENT',el('select',{id:'dc',style:iStyle()},el('option',{value:''},'All Clients'),...S.clients.map(c=>el('option',{value:c.id},c.name)))),
    lw('DUE DATE',el('input',{id:'dd',type:'date',style:iStyle()})),
    addB('Add',async()=>{const t=document.getElementById('dt').value.trim(),d=document.getElementById('dd').value;if(!t||!d)return;await A.addDeadline({title:t,compliance_type:document.getElementById('dty').value,client_id:document.getElementById('dc').value||null,due_date:d,status:'pending'});await loadAll();renderApp();})
  ));
  wrap.appendChild(left);
  const today=new Date().toISOString().slice(0,10);
  const next30=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
  const tabs=el('div',{style:{display:'flex',gap:'8px',marginBottom:'14px',flexWrap:'wrap'}});
  [['upcoming','Upcoming',S.deadlines.filter(d=>d.status!=='completed'&&d.due_date>=today).length],['overdue','Overdue',S.deadlines.filter(d=>d.status!=='completed'&&d.due_date<today).length],['completed','Completed',S.deadlines.filter(d=>d.status==='completed').length],['all','All',S.deadlines.length]].forEach(([f,l,c])=>{
    const isA=S.deadlineFilter===f;
    tabs.appendChild(el('div',{style:{padding:'5px 12px',borderRadius:'20px',fontSize:'11px',cursor:'pointer',background:isA?'rgba(99,102,241,0.2)':'transparent',border:`1px solid ${isA?'#6366f1':'#1e2533'}`,color:isA?'#a5b4fc':'#475569'},onClick:()=>{S.deadlineFilter=f;renderApp();}},`${l} (${c})`));
  });
  right.appendChild(tabs);
  let fd=S.deadlines;
  if(S.deadlineFilter==='upcoming')fd=S.deadlines.filter(d=>d.status!=='completed'&&d.due_date>=today);
  else if(S.deadlineFilter==='overdue')fd=S.deadlines.filter(d=>d.status!=='completed'&&d.due_date<today);
  else if(S.deadlineFilter==='completed')fd=S.deadlines.filter(d=>d.status==='completed');
  const cols=[['DEADLINE','2fr'],['CLIENT','1.5fr'],['TYPE','1fr'],['DUE DATE','1fr'],['STATUS','1fr'],['','60px']];
  right.appendChild(tHdr(...cols));
  fd.forEach(d=>{
    const over=d.status!=='completed'&&d.due_date<today;
    const soon=!over&&d.status!=='completed'&&d.due_date<=next30;
    const icon=over?'🔴':soon?'🟡':'🟢';
    const sSel=statusSel(d.status,['pending','in_progress','completed'],async e=>{await A.updateDeadlineStatus(d.id,e.target.value);await loadAll();renderApp();});
    right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',background:over?'rgba(239,68,68,0.03)':soon?'rgba(245,158,11,0.03)':'transparent'}},
      el('span',{style:{fontSize:'11px',color:'#cbd5e1',alignSelf:'center',display:'flex',alignItems:'center',gap:'6px',overflow:'hidden'}},el('span',{},icon+' '),el('span',{style:{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},d.title)),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},d.client_name||'All'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},d.compliance_type||'—'),
      el('span',{style:{fontSize:'11px',color:over?'#ef4444':soon?'#f59e0b':'#64748b',alignSelf:'center',fontWeight:over?'600':'400'}},fmtDate(d.due_date)),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},sSel),
      el('span',{style:{alignSelf:'center',display:'flex',gap:'6px'}},el('span',{style:{fontSize:'12px',color:'#334155',cursor:'pointer'},onClick:async()=>{await A.deleteDeadline(d.id);await loadAll();renderApp();}},'✕'))
    ));
  });
  if(!fd.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'40px',color:'#334155',fontSize:'12px'}},'No deadlines — click Generate to auto-create standard deadlines'));
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 4: GST/TDS RECON
// ══════════════════════════════════════════════════════════════════════════════
function renderGST(){
  const wrap=el('div',{style:{display:'flex',flexDirection:'column',gap:'14px'}});
  const ctrl=el('div',{style:{display:'flex',gap:'10px',alignItems:'flex-end',flexWrap:'wrap'}});
  const cSel=el('select',{style:{...iStyle(),width:'180px'},onChange:async e=>{S.gstClient=e.target.value;S.gstRecon=null;if(e.target.value)S.gstEntries=await A.listGST(e.target.value,S.gstPeriod);renderApp();}},el('option',{value:''},'Select Client'),...S.clients.map(c=>el('option',{value:c.id,...(S.gstClient==c.id?{selected:''}:{})},c.name)));
  const pIn=el('input',{type:'month',style:{...iStyle(),width:'160px'},onChange:async e=>{S.gstPeriod=e.target.value;if(S.gstClient)S.gstEntries=await A.listGST(S.gstClient,e.target.value);renderApp();}});
  pIn.value=S.gstPeriod;
  ctrl.appendChild(lw('CLIENT',cSel));ctrl.appendChild(lw('PERIOD',pIn));
  ctrl.appendChild(el('div',{style:{paddingBottom:'2px'}},addB('Reconcile 2A vs Books',async()=>{if(!S.gstClient||!S.gstPeriod){alert('Select client and period');return;}S.gstRecon=await A.reconcileGST(S.gstClient,S.gstPeriod);renderApp();})));
  ctrl.appendChild(el('div',{style:{paddingBottom:'2px'}},el('button',{style:{padding:'7px 14px',borderRadius:'8px',background:'transparent',border:'1px solid #1e2533',color:'#475569',fontSize:'11px',cursor:'pointer'},onClick:()=>{S.showNewGST=!S.showNewGST;renderApp();}},S.showNewGST?'✕ Cancel':'+ Add Entry')));
  wrap.appendChild(ctrl);
  if(S.showNewGST){
    const f=crd(sTitle('ADD GST ENTRY'));
    const grid=el('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'10px'}});
    const flds=[['SOURCE',el('select',{id:'gs',style:iStyle()},['2a','books'].map(x=>el('option',{value:x},x==='2a'?'GSTR-2A':'Books')))],['GSTIN',el('input',{id:'gg',type:'text',style:iStyle()})],['VENDOR',el('input',{id:'gv',type:'text',style:iStyle()})],['INVOICE NO',el('input',{id:'gi',type:'text',style:iStyle()})],['DATE',el('input',{id:'gd',type:'date',style:iStyle()})],['TAXABLE AMT',el('input',{id:'gt',type:'number',style:iStyle()})],['IGST',el('input',{id:'gig',type:'number',placeholder:'0',style:iStyle()})],['CGST',el('input',{id:'gcg',type:'number',placeholder:'0',style:iStyle()})],['SGST',el('input',{id:'gsg',type:'number',placeholder:'0',style:iStyle()})]];
    flds.forEach(([l,i])=>grid.appendChild(lw(l,i)));
    f.appendChild(grid);
    f.appendChild(el('div',{style:{marginTop:'12px'}},addB('Save Entry',async()=>{const g=id=>document.getElementById(id)?.value;const ig=parseFloat(g('gig')||0),cg=parseFloat(g('gcg')||0),sg=parseFloat(g('gsg')||0);await A.addGSTEntry({client_id:parseInt(S.gstClient),period:S.gstPeriod,entry_type:g('gs'),gstin:g('gg'),vendor_name:g('gv'),invoice_no:g('gi'),invoice_date:g('gd'),taxable_amount:parseFloat(g('gt')||0),igst:ig,cgst:cg,sgst:sg,total_tax:ig+cg+sg,source:g('gs')});S.gstEntries=await A.listGST(S.gstClient,S.gstPeriod);S.showNewGST=false;renderApp();})));
    wrap.appendChild(f);
  }
  if(S.gstRecon){
    const r=S.gstRecon;
    const sr=el('div',{style:{display:'flex',gap:'10px',marginBottom:'14px'}});
    [{l:'Matched',v:r.matched.length,c:'#22c55e'},{l:'Mismatched',v:r.mismatched.length,c:'#f59e0b'},{l:'Only 2A',v:r.only_in_2a.length,c:'#ef4444'},{l:'Only Books',v:r.only_in_books.length,c:'#6366f1'}].forEach(x=>sr.appendChild(pill(x.l,x.v,x.c)));
    wrap.appendChild(sr);
    if(r.mismatched.length){const mc=crd(sTitle('⚠ MISMATCHES'));const cols=[['VENDOR','2fr'],['GSTIN','1.5fr'],['2A Tax','1fr'],['Books Tax','1fr'],['DIFF','1fr']];mc.appendChild(tHdr(...cols));r.mismatched.forEach(m=>{mc.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'8px 12px',borderBottom:'1px solid #1a2030'}},el('span',{style:{fontSize:'11px',color:'#94a3b8'}},m.twoA.vendor_name||'—'),el('span',{style:{fontSize:'11px',color:'#64748b'}},m.twoA.gstin||'—'),el('span',{style:{fontSize:'11px',color:'#94a3b8'}},fmtCur(m.twoA.total_tax)),el('span',{style:{fontSize:'11px',color:'#94a3b8'}},fmtCur(m.books?.total_tax)),el('span',{style:{fontSize:'11px',color:'#ef4444',fontWeight:'600'}},fmtCur(m.diff))));});wrap.appendChild(mc);}
    if(r.matched.length)wrap.appendChild(crd(sTitle('✓ MATCHED'),el('div',{style:{fontSize:'11px',color:'#22c55e'}},`${r.matched.length} entries matched between 2A and Books`)));
  }
  if(S.gstEntries.length){
    const ec=crd(sTitle('ENTRIES'));const cols=[['SRC','70px'],['VENDOR','2fr'],['INV NO','1fr'],['DATE','1fr'],['TAXABLE','1fr'],['TOTAL TAX','1fr']];ec.appendChild(tHdr(...cols));
    S.gstEntries.forEach(e=>{ec.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'8px 12px',borderBottom:'1px solid #1a2030'}},el('span',{style:{fontSize:'11px',color:'#6366f1'}},e.source?.toUpperCase()),el('span',{style:{fontSize:'11px',color:'#94a3b8'}},e.vendor_name||'—'),el('span',{style:{fontSize:'11px',color:'#64748b'}},e.invoice_no||'—'),el('span',{style:{fontSize:'11px',color:'#64748b'}},fmtDate(e.invoice_date)),el('span',{style:{fontSize:'11px',color:'#94a3b8'}},fmtCur(e.taxable_amount)),el('span',{style:{fontSize:'11px',color:'#e2e8f0',fontWeight:'600'}},fmtCur(e.total_tax))));});
    wrap.appendChild(ec);
  }
  if(!S.gstClient)wrap.appendChild(el('div',{style:{textAlign:'center',padding:'60px',color:'#334155',fontSize:'12px'}},'Select a client and period to start GST reconciliation'));
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 5: AI DRAFTING
// ══════════════════════════════════════════════════════════════════════════════
function renderDrafting(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const types=[['notice_reply','Notice Reply'],['demand_letter','Demand Letter'],['audit_memo','Audit Memo'],['client_letter','Client Letter'],['appeal_letter','Appeal Letter'],['board_resolution','Board Resolution']];
  const left=crd(
    sTitle('AI DRAFT SETTINGS'),
    lw('DOCUMENT TYPE',el('select',{style:iStyle(),onChange:e=>S.aiDraftType=e.target.value},types.map(([v,l])=>el('option',{value:v,...(S.aiDraftType===v?{selected:''}:{})},l)))),
    lw('CLIENT',el('select',{style:iStyle(),onChange:e=>S.aiDraftClient=e.target.value},el('option',{value:''},'Select...'),...S.clients.map(c=>el('option',{value:c.name},c.name)))),
    lw('CONTEXT / DETAILS',el('textarea',{placeholder:'Describe what you need:\n\n• Notice type and section\n• Key facts\n• Amount involved\n• Your position / defence',style:{...iStyle(),minHeight:'130px',resize:'vertical'},onInput:e=>S.aiDraftContext=e.target.value})),
    addB(S.aiDraftLoading?'Generating...':'✍️ Generate Draft',async()=>{
      if(!S.aiDraftContext.trim()){alert('Add context first');return;}
      S.aiDraftLoading=true;renderApp();
      try{
        const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1500,messages:[{role:'user',content:`You are an expert Indian CA firm assistant. Draft a professional ${types.find(t=>t[0]===S.aiDraftType)?.[1]||'document'} for ${S.aiDraftClient||'the client'}.\n\nContext:\n${S.aiDraftContext}\n\nInstructions:\n- Use professional Indian legal/accounting language\n- Reference relevant sections of Income Tax Act, GST Act, or Companies Act as applicable\n- Keep tone formal but clear\n- Include proper salutation and closing\n- Return only the draft document text, no explanations`}]})});
        const data=await resp.json();
        S.aiDraftResult=data.content?.[0]?.text||'Error generating draft. Please check internet connection.';
      }catch(e){S.aiDraftResult='Error: '+e.message;}
      S.aiDraftLoading=false;renderApp();
    })
  );
  left.style.width='300px';left.style.flexShrink='0';
  wrap.appendChild(left);
  const right=el('div',{style:{flex:'1'}});
  if(S.aiDraftLoading){right.appendChild(el('div',{style:{textAlign:'center',padding:'80px',color:'#475569'}},el('div',{style:{fontSize:'28px',marginBottom:'12px'}},'✍️'),el('div',{style:{fontSize:'12px'}},'AI is drafting your document...')));}
  else if(S.aiDraftResult){
    const rc=crd(sTitle('GENERATED DRAFT'));
    const ta=el('textarea',{style:{width:'100%',background:'#0f1117',border:'1px solid #1e2533',borderRadius:'8px',padding:'14px',color:'#e2e8f0',fontSize:'12px',lineHeight:'1.8',minHeight:'400px',resize:'vertical',outline:'none',fontFamily:'inherit'}});
    ta.value=S.aiDraftResult;rc.appendChild(ta);
    rc.appendChild(el('div',{style:{display:'flex',gap:'8px',marginTop:'12px'}},addB('Copy',()=>{navigator.clipboard.writeText(ta.value).then(()=>alert('Copied to clipboard!'));}),el('button',{style:{padding:'7px 14px',borderRadius:'7px',background:'transparent',border:'1px solid #1e2533',color:'#475569',fontSize:'11px',cursor:'pointer'},onClick:()=>{S.aiDraftResult='';renderApp();}},'Clear')));
    right.appendChild(rc);
  } else {right.appendChild(el('div',{style:{textAlign:'center',padding:'80px',color:'#334155',fontSize:'12px'}},el('div',{style:{fontSize:'40px',marginBottom:'16px'}},'✍️'),el('div',{style:{fontSize:'12px',color:'#475569',marginBottom:'6px'}},'AI Document Drafting'),el('div',{style:{fontSize:'11px',lineHeight:'1.8'}},'Select document type, add context\nand click Generate Draft')));}
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 6: BILLING
// ══════════════════════════════════════════════════════════════════════════════
function renderBilling(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const left=crd(sTitle('+ NEW INVOICE'),
    lw('CLIENT *',el('select',{id:'ic',style:iStyle()},el('option',{value:''},'Select...'),...S.clients.map(c=>el('option',{value:c.id},c.name)))),
    lw('SERVICES',el('textarea',{id:'is',placeholder:'ITR Filing, GST Returns...',style:{...iStyle(),minHeight:'65px',resize:'vertical'}})),
    lw('AMOUNT (₹)',el('input',{id:'ia',type:'number',placeholder:'0',style:iStyle()})),
    lw('GST %',el('select',{id:'it',style:iStyle()},['0','5','12','18','28'].map(t=>el('option',{value:t,...(t==='18'?{selected:''}:{})},t+'%')))),
    lw('DUE DATE',el('input',{id:'id',type:'date',style:iStyle()})),
    addB('Create Invoice',async()=>{
      const g=id=>document.getElementById(id)?.value;
      const amt=parseFloat(g('ia')||0);const tax=amt*(parseFloat(g('it')||0)/100);
      if(!g('ic')||!amt){alert('Client and amount required');return;}
      await A.addInvoice({client_id:parseInt(g('ic')),services:g('is'),amount:amt,tax_amount:tax,total_amount:amt+tax,due_date:g('id'),invoice_date:new Date().toISOString().slice(0,10),status:'draft'});
      await loadAll();renderApp();
    })
  );
  left.style.width='280px';left.style.flexShrink='0';
  wrap.appendChild(left);
  const right=el('div',{style:{flex:'1'}});
  const s=S.invoiceStats;
  const sr=el('div',{style:{display:'flex',gap:'10px',marginBottom:'16px'}});
  [{l:'Total Billed',v:fmtCur(s.total_billed),c:'#6366f1'},{l:'Received',v:fmtCur(s.total_paid),c:'#22c55e'},{l:'Pending',v:fmtCur(s.total_pending),c:'#f59e0b'},{l:'Overdue',v:s.count_overdue||0,c:'#ef4444'}].forEach(x=>{
    sr.appendChild(el('div',{style:{background:'#151820',border:'1px solid #1e2533',borderRadius:'8px',padding:'10px 14px',textAlign:'center',flex:'1'}},el('div',{style:{fontSize:'15px',fontWeight:'700',color:x.c,fontFamily:'Syne,sans-serif'}},String(x.v)),el('div',{style:{fontSize:'10px',color:'#475569',marginTop:'2px'}},x.l)));
  });
  right.appendChild(sr);
  const today=new Date().toISOString().slice(0,10);
  const cols=[['INV NO','1fr'],['CLIENT','2fr'],['SERVICES','2fr'],['TOTAL','1fr'],['DUE','1fr'],['STATUS','1fr'],['','40px']];
  right.appendChild(tHdr(...cols));
  S.invoices.forEach(inv=>{
    const over=inv.status==='sent'&&inv.due_date&&inv.due_date<today;
    const sSel=statusSel(inv.status,['draft','sent','paid','overdue'],async e=>{await A.updateInvoiceStatus(inv.id,e.target.value);await loadAll();renderApp();});
    right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',background:over?'rgba(239,68,68,0.03)':'transparent'}},
      el('span',{style:{fontSize:'11px',color:'#6366f1',alignSelf:'center'}},inv.invoice_no||'—'),
      el('span',{style:{fontSize:'11px',color:'#94a3b8',alignSelf:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},inv.client_name||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},inv.services||'—'),
      el('span',{style:{fontSize:'11px',color:'#e2e8f0',alignSelf:'center',fontWeight:'600'}},fmtCur(inv.total_amount)),
      el('span',{style:{fontSize:'11px',color:over?'#ef4444':'#64748b',alignSelf:'center'}},fmtDate(inv.due_date)),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},sSel),
      el('span',{style:{alignSelf:'center',fontSize:'12px',color:'#334155',cursor:'pointer'},onClick:async()=>{await A.deleteInvoice(inv.id);await loadAll();renderApp();}},'✕')
    ));
  });
  if(!S.invoices.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'40px',color:'#334155',fontSize:'12px'}},'No invoices yet'));
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 7: NOTICE HANDLER
// ══════════════════════════════════════════════════════════════════════════════
function renderNotices(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const left=crd(sTitle('+ LOG NOTICE'),
    lw('CLIENT',el('select',{id:'nc',style:iStyle()},el('option',{value:''},'Select...'),...S.clients.map(c=>el('option',{value:c.id},c.name)))),
    lw('TYPE',el('select',{id:'nt',style:iStyle()},['Income Tax','GST','ROC/MCA','TDS','RERA','Other'].map(t=>el('option',{value:t},t)))),
    lw('NOTICE NO',el('input',{id:'nn',type:'text',placeholder:'ITO/...',style:iStyle()})),
    lw('ISSUED BY',el('input',{id:'nb',type:'text',placeholder:'ITO Ward 1',style:iStyle()})),
    lw('ISSUE DATE',el('input',{id:'ni',type:'date',style:iStyle()})),
    lw('RESPONSE DUE',el('input',{id:'nd',type:'date',style:iStyle()})),
    lw('AMOUNT (₹)',el('input',{id:'na',type:'number',placeholder:'0',style:iStyle()})),
    addB('Log Notice',async()=>{const g=id=>document.getElementById(id)?.value;if(!g('nc'))return;await A.addNotice({client_id:parseInt(g('nc')),notice_type:g('nt'),notice_no:g('nn'),issued_by:g('nb'),issue_date:g('ni'),due_date:g('nd'),amount_demanded:parseFloat(g('na')||0),status:'open'});await loadAll();renderApp();})
  );
  left.style.width='280px';left.style.flexShrink='0';
  wrap.appendChild(left);
  const right=el('div',{style:{flex:'1'}});
  const today=new Date().toISOString().slice(0,10);
  const cols=[['CLIENT','1.5fr'],['TYPE','1fr'],['NOTICE NO','1.5fr'],['DUE','1fr'],['AMOUNT','1fr'],['STATUS','1fr'],['','60px']];
  right.appendChild(tHdr(...cols));
  S.notices.forEach(n=>{
    const over=n.status==='open'&&n.due_date&&n.due_date<today;
    const sSel=statusSel(n.status,['open','in_progress','responded','closed'],async e=>{await A.updateNoticeStatus(n.id,e.target.value);await loadAll();renderApp();});
    right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',background:over?'rgba(239,68,68,0.03)':'transparent'}},
      el('span',{style:{fontSize:'11px',color:'#94a3b8',alignSelf:'center'}},n.client_name||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},n.notice_type||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},n.notice_no||'—'),
      el('span',{style:{fontSize:'11px',color:over?'#ef4444':'#64748b',alignSelf:'center'}},fmtDate(n.due_date)),
      el('span',{style:{fontSize:'11px',color:'#e2e8f0',alignSelf:'center'}},n.amount_demanded?fmtCur(n.amount_demanded):'—'),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},sSel),
      el('span',{style:{alignSelf:'center',display:'flex',gap:'6px'}},
        el('span',{style:{fontSize:'12px',color:'#6366f1',cursor:'pointer'},onClick:()=>{S.selectedNotice=S.selectedNotice?.id===n.id?null:n;renderApp();}},'✎'),
        el('span',{style:{fontSize:'12px',color:'#334155',cursor:'pointer'},onClick:async()=>{await A.deleteNotice(n.id);await loadAll();renderApp();}},'✕')
      )
    ));
    if(S.selectedNotice?.id===n.id){
      const rb=el('div',{style:{padding:'14px 12px',borderBottom:'1px solid #1a2030',background:'rgba(99,102,241,0.04)'}});
      rb.appendChild(el('div',{style:{fontSize:'10px',color:'#6366f1',marginBottom:'8px',fontWeight:'600'}},'DRAFT RESPONSE'));
      const ta=el('textarea',{style:{width:'100%',background:'#0f1117',border:'1px solid #1e2533',borderRadius:'7px',padding:'10px',color:'#e2e8f0',fontSize:'11px',lineHeight:'1.7',minHeight:'90px',resize:'vertical',outline:'none'}});
      ta.value=n.response_text||'';
      rb.appendChild(ta);
      rb.appendChild(el('div',{style:{display:'flex',gap:'8px',marginTop:'8px'}},
        addB('Save Response',async()=>{await A.saveNoticeResponse(n.id,ta.value);await loadAll();renderApp();}),
        el('button',{style:{padding:'6px 12px',borderRadius:'7px',background:'transparent',border:'1px solid #1e2533',color:'#6366f1',fontSize:'10px',cursor:'pointer'},onClick:()=>{S.aiDraftType='notice_reply';S.aiDraftContext=`Notice type: ${n.notice_type}\nNotice no: ${n.notice_no}\nIssued by: ${n.issued_by||'N/A'}\nAmount demanded: ${fmtCur(n.amount_demanded)}\nClient: ${n.client_name}`;S.activeModule='drafting';renderApp();}},'Use AI Draft')
      ));
      right.appendChild(rb);
    }
  });
  if(!S.notices.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'40px',color:'#334155',fontSize:'12px'}},'No notices logged yet'));
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 8: AUDIT TOOLS
// ══════════════════════════════════════════════════════════════════════════════
function renderAudit(){
  const wrap=el('div',{style:{display:'flex',gap:'22px'}});
  const left=el('div',{style:{width:'280px',flexShrink:'0'}});
  left.appendChild(crd(sTitle('SELECT CLIENT'),lw('CLIENT',el('select',{style:iStyle(),onChange:async e=>{S.auditClient=e.target.value;S.auditItems=await A.listAuditItems(e.target.value);renderApp();}},el('option',{value:''},'Select...'),...S.clients.map(c=>el('option',{value:c.id,...(S.auditClient==c.id?{selected:''}:{})},c.name))))));
  if(S.auditClient){
    left.appendChild(crd(sTitle('+ ADD AUDIT ITEM'),
      lw('TYPE',el('select',{id:'atp',style:iStyle()},['Tax Audit','Statutory Audit','Internal Audit'].map(t=>el('option',{value:t},t)))),
      lw('YEAR',el('input',{id:'ay',type:'text',placeholder:'2024-25',style:iStyle(),value:new Date().getFullYear()+'-'+(new Date().getFullYear()+1-2000)})),
      lw('VOUCHER REF',el('input',{id:'ar',type:'text',placeholder:'VCH-001',style:iStyle()})),
      lw('DESCRIPTION *',el('textarea',{id:'ad',placeholder:'Describe the item...',style:{...iStyle(),minHeight:'55px',resize:'vertical'}})),
      lw('AMOUNT (₹)',el('input',{id:'aa',type:'number',placeholder:'0',style:iStyle()})),
      lw('RISK',el('select',{id:'ari',style:iStyle()},['low','medium','high'].map(r=>el('option',{value:r},r.charAt(0).toUpperCase()+r.slice(1))))),
      addB('Add Item',async()=>{const g=id=>document.getElementById(id)?.value;if(!g('ad'))return;await A.addAuditItem({client_id:parseInt(S.auditClient),audit_year:g('ay'),audit_type:g('atp'),voucher_ref:g('ar'),description:g('ad'),amount:parseFloat(g('aa')||0),risk_level:g('ari')||'low',status:'pending'});S.auditItems=await A.listAuditItems(S.auditClient);renderApp();})
    ));
  }
  wrap.appendChild(left);
  const right=el('div',{style:{flex:'1'}});
  if(!S.auditClient){right.appendChild(el('div',{style:{textAlign:'center',padding:'80px',color:'#334155',fontSize:'12px'}},el('div',{style:{fontSize:'40px',marginBottom:'12px'}},'🔍'),el('div',{},'Select a client to start audit work')));wrap.appendChild(right);return wrap;}
  const items=S.auditItems;
  const sr=el('div',{style:{display:'flex',gap:'10px',marginBottom:'16px'}});
  [{l:'Total',v:items.length,c:'#6366f1'},{l:'High Risk',v:items.filter(i=>i.risk_level==='high').length,c:'#ef4444'},{l:'Medium',v:items.filter(i=>i.risk_level==='medium').length,c:'#f59e0b'},{l:'Cleared',v:items.filter(i=>i.status==='cleared').length,c:'#22c55e'}].forEach(x=>sr.appendChild(pill(x.l,x.v,x.c)));
  right.appendChild(sr);
  const cols=[['DESCRIPTION','3fr'],['VOUCHER','1fr'],['AMOUNT','1fr'],['RISK','80px'],['STATUS','1fr'],['','40px']];
  right.appendChild(tHdr(...cols));
  items.forEach(a=>{
    const rc=RISK_COLOR[a.risk_level]||'#475569';
    const sSel=statusSel(a.status,['pending','in_review','cleared','flagged'],async e=>{await A.updateAuditItem(a.id,e.target.value,'');S.auditItems=await A.listAuditItems(S.auditClient);renderApp();});
    right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:cols.map(c=>c[1]).join(' '),padding:'10px 12px',borderBottom:'1px solid #1a2030',background:a.risk_level==='high'?'rgba(239,68,68,0.03)':'transparent'}},
      el('span',{style:{fontSize:'11px',color:'#cbd5e1',alignSelf:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},a.description||'—'),
      el('span',{style:{fontSize:'11px',color:'#64748b',alignSelf:'center'}},a.voucher_ref||'—'),
      el('span',{style:{fontSize:'11px',color:'#e2e8f0',alignSelf:'center'}},fmtCur(a.amount)),
      el('span',{style:{alignSelf:'center'}},el('span',{style:{fontSize:'10px',padding:'2px 7px',borderRadius:'10px',background:`${rc}15`,color:rc,border:`1px solid ${rc}30`}},a.risk_level||'—')),
      el('span',{style:{alignSelf:'center'},onClick:e=>e.stopPropagation()},sSel),
      el('span',{style:{alignSelf:'center',fontSize:'12px',color:'#334155',cursor:'pointer'},onClick:async()=>{await A.deleteAuditItem(a.id);S.auditItems=await A.listAuditItems(S.auditClient);renderApp();}},'✕')
    ));
  });
  if(!items.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'30px',color:'#334155',fontSize:'12px'}},'No audit items — add one from the left panel'));
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 9: BACKUP
// ══════════════════════════════════════════════════════════════════════════════
function renderBackup(){
  const wrap=el('div',{style:{display:'flex',gap:'22px',alignItems:'flex-start'}});
  const left=el('div',{style:{width:'320px',flexShrink:'0'}});
  const sc=crd(sTitle('BACKUP STATUS'));
  const gd=S.backup.gdriveStatus;
  [['💾','Local Backup',S.backup.localDir||'Loading...',true],['☁️','Google Drive',gd.found?gd.path:'Not detected on this computer',gd.found]].forEach(([icon,title,sub,ok])=>{
    sc.appendChild(el('div',{style:{display:'flex',alignItems:'center',gap:'12px',padding:'12px',background:'#0f1117',border:'1px solid #1e2533',borderRadius:'8px',marginBottom:'10px'}},
      el('div',{style:{fontSize:'22px'}},icon),
      el('div',{style:{flex:'1'}},el('div',{style:{fontSize:'12px',color:'#e2e8f0',fontWeight:'600'}},title),el('div',{style:{fontSize:'10px',color:'#475569',marginTop:'2px',wordBreak:'break-all'}},sub)),
      el('span',{style:{fontSize:'10px',padding:'3px 8px',borderRadius:'12px',background:ok?'rgba(34,197,94,0.12)':'rgba(245,158,11,0.12)',color:ok?'#22c55e':'#f59e0b',border:`1px solid ${ok?'rgba(34,197,94,0.2)':'rgba(245,158,11,0.2)'}`,whiteSpace:'nowrap'}},ok?'✓ Ready':'⚠ Not found')
    ));
  });
  sc.appendChild(el('button',{style:{width:'100%',padding:'11px',borderRadius:'8px',background:S.backup.running?'#1e2533':'linear-gradient(135deg,#6366f1,#8b5cf6)',border:'none',color:'#fff',fontSize:'12px',fontWeight:'600',cursor:S.backup.running?'not-allowed':'pointer'},
    onClick:async()=>{if(S.backup.running)return;S.backup.running=true;renderApp();const r=await A.runBackup();S.backup.running=false;S.backup.lastResult=r;S.backup.history=await A.getBackupHistory();renderApp();}
  },S.backup.running?'⏳ Backing up...':'🛡️ BACKUP NOW'));
  if(S.backup.lastResult){const rb=el('div',{style:{marginTop:'10px',background:'rgba(34,197,94,0.07)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'8px',padding:'12px'}});rb.appendChild(el('div',{style:{fontSize:'10px',color:'#22c55e',fontWeight:'600',marginBottom:'8px'}},'✓ BACKUP COMPLETE'));S.backup.lastResult.results?.forEach(r=>{rb.appendChild(el('div',{style:{fontSize:'10px',color:r.success?'#94a3b8':'#f59e0b',marginBottom:'4px'}},`${r.type==='local'?'💾':'☁️'} ${r.type}: ${r.success?'Saved':'Failed'}`));});sc.appendChild(rb);}
  left.appendChild(sc);
  left.appendChild(el('button',{style:{width:'100%',padding:'9px',borderRadius:'8px',background:'transparent',border:'1px solid #1e2533',color:'#475569',fontSize:'11px',cursor:'pointer'},onClick:()=>A.openBackupFolder()},'📂 Open Backup Folder'));
  wrap.appendChild(left);
  const right=el('div',{style:{flex:'1'}});
  right.appendChild(el('div',{style:{fontSize:'11px',fontWeight:'600',color:'#6366f1',marginBottom:'14px',letterSpacing:'0.08em'}},'BACKUP HISTORY'));
  right.appendChild(tHdr(['DATE & TIME','1fr'],['TYPE','1fr'],['FILE','2fr'],['STATUS','80px']));
  if(!S.backup.history.length)right.appendChild(el('div',{style:{textAlign:'center',padding:'40px',color:'#334155',fontSize:'12px'}},'No backups yet'));
  else S.backup.history.forEach(b=>{const ok=b.status==='success';right.appendChild(el('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr 2fr 80px',padding:'10px 12px',borderBottom:'1px solid #1a2030'}},el('span',{style:{fontSize:'11px',color:'#94a3b8'}},b.backed_up_at?new Date(b.backed_up_at).toLocaleString('en-IN'):'—'),el('span',{style:{fontSize:'11px',color:'#64748b'}},b.backup_type==='local'?'💾 Local':'☁️ Drive'),el('span',{style:{fontSize:'10px',color:'#475569',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},b.backup_path||'—'),el('span',{style:{alignSelf:'center'}},el('span',{style:{fontSize:'10px',padding:'3px 8px',borderRadius:'20px',background:ok?'rgba(34,197,94,0.12)':'rgba(239,68,68,0.12)',color:ok?'#22c55e':'#ef4444'}},ok?'OK':'Failed'))));});
  wrap.appendChild(right);
  return wrap;
}

// ══════════════════════════════════════════════════════════════════════════════
// MODULE 10: LICENCE
// ══════════════════════════════════════════════════════════════════════════════
function renderLicence(){
  const wrap=el('div',{style:{maxWidth:'500px'}});
  const lic=S.licence;
  if(lic?.valid){
    const dc=crd(sTitle('CURRENT LICENCE'));
    const daysLeft=lic.days_remaining||0;
    const color=daysLeft>30?'#22c55e':daysLeft>7?'#f59e0b':'#ef4444';
    [['Firm',lic.firm_name||'—'],['Plan',(lic.plan||'—').toUpperCase()],['Days Remaining',daysLeft+' days'],['Status',lic.offline?'Active (offline)':'Active']].forEach(([k,v])=>{
      dc.appendChild(el('div',{style:{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1a2030'}},el('span',{style:{fontSize:'11px',color:'#475569',textTransform:'uppercase'}},'k'),el('span',{style:{fontSize:'12px',color:k==='Days Remaining'?color:'#e2e8f0',fontWeight:'500'}},v)).querySelector('span').textContent=k||'',dc.lastChild);
    });
    dc.querySelectorAll('div>span:first-child').forEach((sp,i)=>{sp.textContent=['Firm','Plan','Days Remaining','Status'][i]||sp.textContent;});
    if(daysLeft<=30)dc.appendChild(el('div',{style:{marginTop:'10px',padding:'8px',background:`rgba(${daysLeft<=7?'239,68,68':'245,158,11'},0.08)`,border:`1px solid rgba(${daysLeft<=7?'239,68,68':'245,158,11'},0.2)`,borderRadius:'6px',fontSize:'10px',color}},daysLeft<=7?'⚠ Licence expiring very soon!':'⚠ Licence expiring soon. Please renew.'));
    wrap.appendChild(dc);
  }
  const nc=crd(sTitle('ACTIVATE / RENEW KEY'));
  const kIn=el('input',{type:'text',placeholder:'CAFOS-XXXX-XXXX',style:{...iStyle(),letterSpacing:'0.06em',marginBottom:'10px'}});
  const msgEl=el('div',{style:{fontSize:'11px',marginBottom:'10px',minHeight:'16px'}});
  nc.appendChild(kIn);nc.appendChild(msgEl);
  nc.appendChild(addB('ACTIVATE KEY',async()=>{const k=kIn.value.trim().toUpperCase();if(!k){msgEl.style.color='#ef4444';msgEl.textContent='Enter a key';return;}msgEl.style.color='#f59e0b';msgEl.textContent='Validating...';const r=await A.validateLicence(k);if(r.valid){S.licence=r;msgEl.style.color='#22c55e';msgEl.textContent=`✓ Activated — ${r.days_remaining} days for ${r.firm_name}`;renderApp();}else{msgEl.style.color='#ef4444';msgEl.textContent=r.reason||'Invalid key';}}));
  wrap.appendChild(nc);
  wrap.appendChild(el('button',{style:{width:'100%',padding:'9px',borderRadius:'8px',background:'transparent',border:'1px solid rgba(239,68,68,0.3)',color:'#ef4444',fontSize:'11px',cursor:'pointer'},
    onClick:async()=>{if(confirm('Remove licence from this computer?')){await A.clearLicence();S.licence=null;renderActivation();}}
  },'Remove Licence From This Computer'));
  return wrap;
}

// ── Start ──────────────────────────────────────────────────────────────────────
boot();
