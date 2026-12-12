const vscode = require('vscode');
const net = require('net');
const http = require('http');
const {execFile} = require('child_process');
const {promisify} = require('util');
const exec = promisify(execFile);
const sleep = ms => new Promise(r => setTimeout(r,ms));
async function listeners(port) {
  if(process.platform !== 'win32') throw new Error('External listener inspection is supported on Windows only.');
  const script = `$ErrorActionPreference='Stop'; $pids=@(Get-NetTCPConnection -State Listen -ErrorAction Stop | Where-Object LocalPort -eq ${port} | Select-Object -ExpandProperty OwningProcess -Unique); $rows=@(foreach($p in $pids){ Get-CimInstance Win32_Process -Filter "ProcessId=$p" | Select-Object ProcessId,CommandLine,Name,CreationDate }); ConvertTo-Json -InputObject $rows -Compress`;
  const {stdout}=await exec('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{timeout:15000,windowsHide:true});
  return JSON.parse(stdout.trim() || '[]');
}
function isJekyll(p){return /(?:^|[\\/\s"'])jekyll(?:\.rb|\.bat|\.exe)?(?=$|[\s"'])/i.test(p.CommandLine||'') && /\bserve\b/i.test(p.CommandLine||'') && /^(rubyw?|jekyll)(\.exe)?$/i.test(p.Name||'');}
function occupied(port){return new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',e=>e.code==='EADDRINUSE'?resolve(true):reject(e));s.listen({port,host:'::',exclusive:true},()=>s.close(()=>resolve(false)));});}
function responds(port){return new Promise(resolve=>{
 const req=http.get({hostname:'127.0.0.1',port,path:'/',timeout:1000},res=>{res.resume();resolve(res.statusCode>=200&&res.statusCode<500);});
 req.on('timeout',()=>req.destroy());req.on('error',()=>resolve(false));
});}
function activate(context){
 const cfg=()=>vscode.workspace.getConfiguration('workspaceToolbar');
 const enabled=()=>vscode.workspace.isTrusted && cfg().get('jekyllEnabled',false);
 const port=()=>cfg().get('jekyllPort',4000);
 const names=['Jekyll','Jekyll Future'];
 const local=t=>vscode.workspace.workspaceFolders?.length===1 && (t.scope===vscode.TaskScope.Workspace || (typeof t.scope==='object' && t.scope.uri.toString()===vscode.workspace.workspaceFolders[0].uri.toString()));
 const running=()=>vscode.tasks.taskExecutions.filter(e=>local(e.task)&&names.includes(e.task.name));
 let busy=false,disposed=false,revision=0,checking=false,browserGeneration=0;
 async function openWhenReady(execution,p,g){
  const deadline=Date.now()+120000;
  const valid=()=>!disposed&&g===browserGeneration&&enabled()&&running().includes(execution)&&port()===p&&cfg().get('jekyllOpenBrowser',true);
  while(valid()&&Date.now()<deadline){
   if(await responds(p)){if(valid()&&!await vscode.env.openExternal(vscode.Uri.parse(`http://127.0.0.1:${p}/`)))vscode.window.showWarningMessage('Jekyll: Could not open browser.');return;}
   await sleep(500);
  }
  if(valid())vscode.window.showWarningMessage('Jekyll: Browser not opened because the server did not respond within two minutes.');
 }
 const set=state=>vscode.commands.executeCommand('setContext','workspaceToolbarPrototype.state',state);
 async function refresh(){
  if(disposed||busy||checking)return; checking=true; const rev=revision;
  try{let state='disabled'; if(enabled()){
   const r=running(); state=r.some(e=>e.task.name===names[1])?'future':r.length?'normal':'idle';
   if(!r.length && await occupied(port())){try{const rows=await listeners(port());if(rows.length&&rows.every(isJekyll))state='external';}catch(e){console.warn(e.message);}}
  } if(!disposed&&!busy&&rev===revision)await set(state);
  }catch(e){console.warn(e.message);}finally{checking=false;}
 }
 async function run(i){if(!enabled()||busy)return;busy=true;revision++;const g=++browserGeneration;try{
  await set('busy'); const p=port(); if(!Number.isInteger(p)||p<1||p>65535)throw Error('Invalid port');
  const active=running();
  if(i===3 && !active.length) throw Error('No managed Jekyll task to restart.');
  const mode=i===3 ? (active.some(e=>e.task.name===names[1])?1:0) : i===2?null:i; let target;
  if(mode!==null){const tasks=(await vscode.tasks.fetchTasks()).filter(t=>local(t)&&t.name===names[mode]);if(tasks.length!==1)throw Error('Expected exactly one workspace task named '+names[mode]);target=tasks[0];}
  for(const e of running())e.terminate();
  for(let n=0;n<40&&running().length;n++)await sleep(250);
  if(running().length)throw Error('Jekyll task did not terminate.');
  for(let n=0;n<12&&await occupied(p);n++)await sleep(250);
  if(await occupied(p)){
   const rows=await listeners(p);if(!rows.length||rows.some(q=>!isJekyll(q)))throw Error('Port occupied by an unverified process; no external process stopped.');
   if(await vscode.window.showWarningMessage('Stop external Jekyll on port '+p+'? It may belong to another workspace.',{modal:true},'Stop Jekyll')!=='Stop Jekyll')return;
   for(const q of rows){const current=(await listeners(p)).find(r=>r.ProcessId===q.ProcessId&&r.CreationDate===q.CreationDate&&r.CommandLine===q.CommandLine);if(!current||!isJekyll(current))throw Error('Listener changed; retry.');process.kill(q.ProcessId);}
   for(let n=0;n<40&&await occupied(p);n++)await sleep(250);
   if(await occupied(p))throw Error('Port still occupied.');
  }
  if(target){const execution=await vscode.tasks.executeTask(target);if(i!==3&&cfg().get('jekyllOpenBrowser',true))void openWhenReady(execution,p,g).catch(e=>vscode.window.showWarningMessage('Jekyll browser: '+e.message));}
 }catch(e){vscode.window.showErrorMessage('Jekyll: '+e.message);}finally{busy=false;revision++;void refresh();}}
 for(let i=0;i<4;i++)context.subscriptions.push(vscode.commands.registerCommand('workspaceToolbarPrototype.unified'+i,()=>run(i)));
 context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(()=>{revision++;void refresh();}),vscode.tasks.onDidStartTask(()=>{revision++;void refresh();}),vscode.tasks.onDidEndTask(()=>{revision++;void refresh();}));
 const timer=setInterval(()=>void refresh(),3000);context.subscriptions.push({dispose(){disposed=true;clearInterval(timer);}});return refresh();
}
module.exports={activate};
