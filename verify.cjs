const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const source = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {LEVELS, move} = vm.runInNewContext(source + '\n;({LEVELS, move});');
assert.equal(LEVELS.length,6);
for (const L of LEVELS) {
  const visited = new Set([L.a + ':' + L.b]);
  const queue = [[L.a,L.b,0]];
  let best;
  for(let i=0;i<queue.length;i++){
    const [a,b,n]=queue[i];
    if(a===L.x&&b===L.y){best=n;break;}
    for(let d=0;d<4;d++){
      const [x,y]=move(L,a,b,d);
      assert.ok(x>=0&&x<L.w*L.h&&!L.m.includes(x));
      assert.ok(y>=0&&y<L.w*L.h&&!L.n.includes(y));
      const key=x+':'+y;
      if(!visited.has(key)){visited.add(key);queue.push([x,y,n+1]);}
    }
  }
  assert.equal(best,L.par,L.title);
  console.log(L.title + ': shortest path = ' + best);
}
for (const [,script] of html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)) new vm.Script(script);
