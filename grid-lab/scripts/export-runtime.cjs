const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dist=path.join(__dirname,'../dist');
const context={self:{navigator:{userAgent:'BYX geometry verification'}},setInterval:()=>0,clearInterval:()=>{}};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(dist,'paper-core.min.js'),'utf8'),context);
global.window=global;global.paper=context.paper;global.opentype=require('opentype.js');global.fflate=require('fflate');
for(const f of ['glyphs','symbols','grids','fillet','engine','model','export'])vm.runInThisContext(fs.readFileSync(path.join(dist,f+'.js'),'utf8'));
module.exports={GridEngine,GridExport,GridModel,GridSets,opentype,fflate,paper};
