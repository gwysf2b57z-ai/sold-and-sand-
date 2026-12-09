// Benennt Einhänge-Blöcke {const _x=f;f=function(..){..}} in js/ um: const f__NN_vor=f; function f__NN(..){..} f=f__NN;
// Gleiches Verhalten, aber jede Schicht ist eine benannte Funktion (sichtbar für Graphify).
// Start (nach dev/split.py): node dev/hook-schichten.js js/[0-9]*.js   Braucht acorn (npm i acorn oder /opt/node-tools).
const acorn=(()=>{try{return require('acorn')}catch(e){return require('/opt/node-tools/node_modules/acorn')}})();const fs=require('fs');
const files=process.argv.slice(2);const report=[];
function walk(n,cb){if(!n||typeof n.type!=='string')return;cb(n);for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&typeof x.type==='string'&&walk(x,cb));else if(v&&typeof v.type==='string')walk(v,cb)}}
for(const f of files){let s=fs.readFileSync(f,'utf8');const ast=acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'});
 const tag=f.match(/js\/(\d\d)-/)[1];const used={};const edits=[];
 for(const st of ast.body){if(st.type!=='BlockStatement'||st.body.length!==2)continue;const[a,b]=st.body;
  if(a.type!=='VariableDeclaration'||a.kind!=='const'||a.declarations.length!==1)continue;const d=a.declarations[0];
  if(d.id.type!=='Identifier'||!d.init||d.init.type!=='Identifier')continue;
  if(b.type!=='ExpressionStatement'||b.expression.type!=='AssignmentExpression'||b.expression.operator!=='=')continue;
  const L=b.expression.left,R=b.expression.right;if(L.type!=='Identifier'||L.name!==d.init.name||R.type!=='FunctionExpression'||R.id)continue;
  const F=L.name,X=d.id.name;let shadow=false;const refs=[];
  walk(R,n=>{if(n.type==='Identifier'&&n.name===X)refs.push(n);if((n.type==='VariableDeclarator'&&n.id.name===X)||((n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression'||n.type==='FunctionDeclaration')&&n.params.some(p=>p.name===X)))shadow=true});
  if(shadow){report.push(`SKIP ${f} ${F} (Schatten)`);continue}
  // property keys like {_x:1} or obj._x would be Identifiers too: guard
  let bad=false;walk(R,n=>{if(n.type==='MemberExpression'&&!n.computed&&n.property.name===X)bad=true;if(n.type==='Property'&&!n.computed&&n.key.name===X)bad=true});
  if(bad){report.push(`SKIP ${f} ${F} (Eigenschaft)`);continue}
  used[F]=(used[F]||0)+1;const nm=`${F}__${tag}${used[F]>1?String.fromCharCode(96+used[F]):''}`;const prev=`${nm}_vor`;
  let fn=s.slice(R.start,R.end);const off=R.start;
  const reps=refs.map(r=>[r.start-off,r.end-off]).sort((x,y)=>y[0]-x[0]);for(const[x,y]of reps)fn=fn.slice(0,x)+prev+fn.slice(y);
  fn=fn.replace(/^(async\s+)?function\s*\(/,(m,as)=>`${as||''}function ${nm}(`);
  edits.push([st.start,st.end,`const ${prev}=${F};\n${fn}\n${F}=${nm};`]);report.push(`${F}\t${nm}\t${f}`)}
 edits.sort((x,y)=>y[0]-x[0]);for(const[x,y,t]of edits)s=s.slice(0,x)+t+s.slice(y);fs.writeFileSync(f,s)}
console.log(report.join('\n'));
