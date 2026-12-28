import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {extname} from 'node:path';
const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const assets={};
const folder=process.argv[2]||'dist';
for(const f of readdirSync(folder)){
 const type=types[extname(f)];
 if(type)assets['/'+f]=[type,readFileSync(folder+'/'+f).toString('base64')];
}
const code=readFileSync('handler.mjs','utf8').replace("import {pull} from './menu-source.mjs';",readFileSync('menu-source.mjs','utf8'));
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js',code+'\nconst assets='+JSON.stringify(assets)+';\n');
