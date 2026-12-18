const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');const html=fs.readFileSync('light.html','utf8');
const parts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);assert.equal(parts.length,2);
function element(){return {children:[],dataset:{},style:{},hidden:false,append(x){this.children.push(x);},replaceChildren(...args){this.children=args;},setAttribute(){}};}
const nodes=new Map(),storage=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
const ctx=vm.createContext({document:{getElementById:get,createElement:element,addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
vm.runInContext(parts[0]+'\n'+parts[1],ctx);
const {LEVELS,compare,trace}=vm.runInContext('({LEVELS,compare,trace})',ctx);assert.equal(LEVELS.length,4);
for(const [i,L] of LEVELS.entries()){
 assert.ok(!compare(L,L.start));let best=Infinity,solution;
 for(let m=0;m<1<<L.m.length;m++)if(compare(L,m)){const n=(m^L.start).toString(2).replaceAll('0','').length;if(n<best){best=n;solution=m;}}
 assert.equal(best,L.par);get('levels').children[i].onclick();assert.equal(get('next').hidden,true);
 assert.match(get('svg').innerHTML,/<polyline/);
 for(let k=0;k<L.m.length;k++)if(((solution^L.start)>>k)&1)get('mirrors').children[k].onclick();
 assert.equal(get('next').hidden,false);assert.equal(JSON.parse(storage.get('atlas03'))[i],best);get('undo').onclick();assert.equal(get('next').hidden,true);
 console.log(L.title+': '+best+' mirror turns; controls verified');
}