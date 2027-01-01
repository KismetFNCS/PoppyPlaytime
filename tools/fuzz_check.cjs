// every stage in its own page: stand at every pickup/plate/prop spot, press things, run about; report any NaN or throw
const {chromium}=require('playwright');const file=process.argv[2],stages=(process.argv[3]||'0,1,2,3,4,5').split(',').map(Number),secs=+(process.argv[4]||35),seed=+(process.argv[5]||1);
(async()=>{const b=await chromium.launch();await Promise.all(stages.map(async st=>{const p=await b.newPage({viewport:{width:160,height:90}});
try{await p.goto('file://'+file);await p.waitForFunction('window.__TEST__&&__TEST__.ready',null,{timeout:70000});
const r=await p.evaluate(({st,secs,seed})=>{const out=[],seen={};let sd=seed*7919+st*101;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
Admin.god=true;Voices.enabled=()=>false;__TEST__.setAutoRun&&__TEST__.setAutoRun(false);__TEST__.setStepRender(false);Game.startAtStage(st);__TEST__.step(1/30,10);
const bad=()=>{const P=Player,c=P.cam;for(const [n,v] of [['pos0',P.body.pos[0]],['pos1',P.body.pos[1]],['pos2',P.body.pos[2]],['vel0',P.body.vel[0]],['vel1',P.body.vel[1]],['vel2',P.body.vel[2]],['trauma',P.trauma],['bobAmp',P.bobAmp],['bobPhase',P.bobPhase],['landDip',P.landDip],['yaw',P.yaw],['pitch',P.pitch],['roll',P.roll],['crouch',P.crouch],['breathPh',P.breathPh],['eyeUp',P.eyeUp],['vmAir',P.vmAir],['health',P.health],['e0',c.eye[0]],['e1',c.eye[1]],['e2',c.eye[2]],['cy',c.yaw],['cineE',Cine.eye[0]],['cineY',Cine.yaw],['mon',Monster.pos[0]]])if(!Number.isFinite(v))return n;return ''};
const keys=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','KeyC'],press=['Space','KeyE','KeyE','KeyE','KeyQ','KeyR','KeyG','KeyT','KeyV','Digit1','Digit2','Digit3','KeyF','KeyB','KeyX','Enter'];
const spots=PICKUP_SPOTS.filter(q=>q.sector===st).map(q=>['pick '+(q.label||q.kind),q.pos]);for(const q of HandWork.spots)if(q.S===st)spots.push(['plate '+q.F.id,[q.plate[0]+q.n[0]*2,q.y||0,q.plate[2]+q.n[1]*2],q.plate]);for(const t of HandWork.rides)if(t.S===st){spots.push(['rideA',[t.A[0]+t.dir[0]*.8,t.a.y+.05,t.A[2]+t.dir[2]*.8],t.pos]);}
const t0=performance.now();let n=0,tag='start',last='',lastN='';
const step=()=>{try{__TEST__.step(1/30,1);}catch(e){const k=String(e.stack||e).split('\n').slice(0,3).join(' | ').slice(0,420);if(!seen[k]){seen[k]=1;out.push('THROW @'+tag+' '+last+': '+k);}}
 const le=__TEST__.getLastError();if(le&&le!==lastN){lastN=le;const k=String(le).split('\n').slice(0,4).join(' | ').slice(0,420);if(!seen[k]){seen[k]=1;out.push('ERR @'+tag+' '+last+': '+k);}}
 const q=bad();if(q){const k='NaN '+q+' @'+tag;if(!seen[k]){seen[k]=1;out.push(k+' after '+last);}Game.startAtStage(st);__TEST__.step(1/30,5);return false}return true;};
let i=0;while(performance.now()-t0<secs*1000){const s=spots.length?spots[i%spots.length]:null;i++;
 if(Game.isGameplay&&!Game.isGameplay()&&i%4===0){try{Game.startAtStage(st);}catch(e){}__TEST__.step(1/30,5);}
 if(s&&rnd()<0.75){tag=s[0];__TEST__.setPlayerPose(s[1][0]+(rnd()-.5)*(s[2]?0:1.2),s[1][1]+.05,s[1][2]+(rnd()-.5)*(s[2]?0:1.2),rnd()*6.28,0);const a=s[2]||s[1];__TEST__.aimAt(a[0],a[1],a[2]);}
 for(let j=0;j<4;j++){const k=press[Math.floor(rnd()*press.length)];last=k;
  if(s&&s[2]&&j===0){const side=rnd()<.5?0:1;last='fire'+side;try{GrabPack.fire(side,Player.cam);}catch(e){out.push('fire '+e)}for(let q=0;q<Math.floor(rnd()*260);q++){if(rnd()<.01)Input.justPressed.add('Space');if(!step())break;Input.justPressed.clear();}}
  for(const x of keys)Input.keys[x]=rnd()<.35;Input.lookDX=(rnd()-.5)*300;Input.justPressed.add(k);step();Input.justPressed.clear();Input.lookDX=0;const m=4+Math.floor(rnd()*26);for(let q=0;q<m;q++)if(!step())break;n+=m;}
}for(const x of keys)Input.keys[x]=false;return [n,spots.length,out.slice(0,14)];},{st,secs,seed});
console.log('stage '+st+': '+r[0]+' steps, '+r[1]+' spots, '+(r[2].length?r[2].length+' PROBLEMS':'clean'));for(const x of r[2])console.log('   '+x);}catch(e){console.log('stage '+st+' FAILED '+String(e).slice(0,300));}await p.close();}));await b.close();})();
