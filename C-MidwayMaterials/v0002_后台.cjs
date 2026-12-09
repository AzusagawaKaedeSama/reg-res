// 作者：Codex（GPT-6）· 2026-10-29
'use strict';
const cp=require('node:child_process');
for(const name of ['spawn','spawnSync']){const original=cp[name];cp[name]=function(command,args,options){return original.call(this,command,args,{...(options||{}),windowsHide:true});};}
for(const name of ['execFile','execFileSync']){const original=cp[name];cp[name]=function(command,args,options,callback){if(typeof options==='function'){callback=options;options={};}return original.call(this,command,args,{...(options||{}),windowsHide:true},callback);};}
require('node:module').syncBuiltinESMExports();
