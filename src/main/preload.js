const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('caAPI', {
  // Licence
  validateLicence: (key) => ipcRenderer.invoke('licence:validate', key),
  checkLicenceOnStartup: () => ipcRenderer.invoke('licence:checkOnStartup'),
  clearLicence: () => ipcRenderer.invoke('licence:clear'),
  // Auth
  login: (creds) => ipcRenderer.invoke('auth:login', creds),
  // Clients
  listClients: () => ipcRenderer.invoke('clients:list'),
  addClient: (data) => ipcRenderer.invoke('clients:add', data),
  // Documents
  listDocuments: () => ipcRenderer.invoke('documents:list'),
  addDocument: (doc) => ipcRenderer.invoke('documents:add', doc),
  updateDocStatus: (id, status) => ipcRenderer.invoke('documents:updateStatus', { id, status }),
  deleteDocument: (id) => ipcRenderer.invoke('documents:delete', { id }),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  getStats: () => ipcRenderer.invoke('stats:get'),
  // Backup
  runBackup: () => ipcRenderer.invoke('backup:run'),
  getBackupHistory: () => ipcRenderer.invoke('backup:history'),
  getLocalBackupDir: () => ipcRenderer.invoke('backup:getLocalDir'),
  getGDriveStatus: () => ipcRenderer.invoke('backup:getGDriveStatus'),
  openBackupFolder: () => ipcRenderer.invoke('backup:openFolder'),
  // Updates
  checkForUpdate: () => ipcRenderer.invoke('update:check'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  getVersion: () => ipcRenderer.invoke('update:getVersion'),
  onUpdateStatus: (cb) => ipcRenderer.on('update:status', (_, d) => cb(d)),
  // Tasks
  listTasks: () => ipcRenderer.invoke('tasks:list'),
  addTask: (task) => ipcRenderer.invoke('tasks:add', task),
  updateTaskStatus: (id, status) => ipcRenderer.invoke('tasks:updateStatus', { id, status }),
  updateTask: (task) => ipcRenderer.invoke('tasks:update', task),
  deleteTask: (id) => ipcRenderer.invoke('tasks:delete', { id }),
  addTaskComment: (tid, author, comment) => ipcRenderer.invoke('tasks:addComment', { task_id:tid, author, comment }),
  getTaskComments: (tid) => ipcRenderer.invoke('tasks:getComments', { task_id:tid }),
  getTaskStats: () => ipcRenderer.invoke('tasks:stats'),
  // Deadlines
  listDeadlines: () => ipcRenderer.invoke('deadlines:list'),
  addDeadline: (d) => ipcRenderer.invoke('deadlines:add', d),
  updateDeadlineStatus: (id, status) => ipcRenderer.invoke('deadlines:updateStatus', { id, status }),
  deleteDeadline: (id) => ipcRenderer.invoke('deadlines:delete', { id }),
  seedDeadlines: (client_id) => ipcRenderer.invoke('deadlines:seed', { client_id }),
  // GST
  listGST: (client_id, period) => ipcRenderer.invoke('gst:list', { client_id, period }),
  addGSTEntry: (e) => ipcRenderer.invoke('gst:add', e),
  reconcileGST: (client_id, period) => ipcRenderer.invoke('gst:reconcile', { client_id, period }),
  // Notices
  listNotices: () => ipcRenderer.invoke('notices:list'),
  addNotice: (n) => ipcRenderer.invoke('notices:add', n),
  updateNoticeStatus: (id, status) => ipcRenderer.invoke('notices:updateStatus', { id, status }),
  saveNoticeResponse: (id, text) => ipcRenderer.invoke('notices:saveResponse', { id, response_text:text }),
  deleteNotice: (id) => ipcRenderer.invoke('notices:delete', { id }),
  // Billing
  listInvoices: () => ipcRenderer.invoke('invoices:list'),
  addInvoice: (inv) => ipcRenderer.invoke('invoices:add', inv),
  updateInvoiceStatus: (id, status) => ipcRenderer.invoke('invoices:updateStatus', { id, status }),
  deleteInvoice: (id) => ipcRenderer.invoke('invoices:delete', { id }),
  getInvoiceStats: () => ipcRenderer.invoke('invoices:stats'),
  // Audit
  listAuditItems: (client_id) => ipcRenderer.invoke('audit:list', { client_id }),
  addAuditItem: (a) => ipcRenderer.invoke('audit:add', a),
  updateAuditItem: (id, status, obs) => ipcRenderer.invoke('audit:updateStatus', { id, status, observation:obs }),
  deleteAuditItem: (id) => ipcRenderer.invoke('audit:delete', { id }),
});
