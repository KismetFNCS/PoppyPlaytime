const init=`Admin.god=true;Admin.hideHud=true;Voices.enabled=()=>false;__TEST__.setStepRender(false);Game.startAtStage(5);__TEST__.step(1/30,20);Dialogue.clear(true);
(()=>{const M=Monster; M.active=false; M.visible=true; M.ruined=false; M.state=MSTATE.LINE_OF_SIGHT_CHASE; M.groundAt=()=>0; M.lookAt=null;
 M.cine={}; M.vel[0]=0;M.vel[1]=0;M.vel[2]=0; M.speed=6; M.lean=0.3; M.hunch=-0.1; M.armReach=1;
 M.sizeTo=1; M.ruinAs=false; M.pos[0]=0;M.pos[1]=0;M.pos[2]=600; M.yaw=-Math.PI/2;
 const sx=typeof sfx; const ss=Game.submitScene;
 window.RBph=0;
 window.RBpose=(k,dt)=>{ // k = 0..1 through the stride
   const c=Math.cos(M.yaw),s=Math.sin(M.yaw),TAU=Math.PI*2;
   M.legs.forEach((l,i)=>{ const front=-l.rest[2]; const p=((k+(l.group?0.5:0)+ (front>0.4?0.08:front<-0.4?-0.08:0))%1+1)%1, st=1.15, duty=0.52;
     let f,up; if(p<duty){f=st*(1-2*p/duty); up=0;} else {const q=(p-duty)/(1-duty); const e=q*q*(3-2*q); f=st*(-1+2*e); up=Math.sin(q*Math.PI)*0.62;}
     const lx=l.rest[0]*0.8, lz=l.rest[2]*0.95-f; l.foot[0]=M.pos[0]+lx*c+lz*s; l.foot[2]=M.pos[2]-lx*s+lz*c; l.foot[1]=up; l.stepping=false; });
   M.twitchT=99; M.breathT=99; M.ventT=99; M.grindT=99; M.tickT=99; M.breathe=0; M.shrug=0; M.spineJerk=0; M.twitch=0;
   M.lean=0.30+0.05*Math.sin(k*TAU*2+0.6); M.jaw=0.8; M.headTilt=0.12*Math.sin(k*TAU);
   const a=Math.sin(k*TAU); M.cine.r=[0.75,2.05+0.18*a,-1.55-0.35*a,0.7,1.7+0.1*a,-2.35-0.35*a,0]; M.cine.l=[-0.75,2.2-0.18*a,-1.45+0.35*a,-0.7,1.9-0.1*a,-2.25+0.35*a,0];
   M.pos[1]=0.05+0.09*Math.sin(k*TAU*2-0.6); M.bodyBob=0; };
 Game.submitScene=function(){ ss.call(this); if(!window.RBon) return; const Q=RenderQueue; Q.count=0; Q.skins=0; AssetQueue.count=0; CableMesh.indexCount=0; Monster.submit(); for(let i=0;i<Q.count;i++){const X=Q.items[i].model; if(X[12]<-3.7){X[0]=X[1]=X[2]=X[4]=X[5]=X[6]=X[8]=X[9]=X[10]=0;} const e=Q.items[i].emis; e[0]=e[1]=e[2]=2.2;} for(let i=0;i<AssetQueue.count;i++){const e=AssetQueue.items[i].emis; e[0]=e[1]=e[2]=2.2;} this.scene.sectorVisible.fill(0); this.scene.flash.on=false; this.scene.fogDensity=0; };
 window.RBon=true;
 for(let i=0;i<48;i++){ RBpose(i/12,1/20); if(M.updateLook) M.updateLook(1/20); Game.submitScene(); }
})();[Monster.legs.map(l=>[l.hip,l.rest,l.group,l.a,l.b])]`;
const cam=`Cine.cut([0.2,2.0,600+7.2],[0.2,2.0,600]);Cine.fov=60;`;
const f=k=>['f'+String(k).padStart(2,'0'),`RBpose(${k}/12,1/20);Dialogue.clear(true);Cine.cut([0.0,2.25,609.6],[0.0,2.25,600]);Cine.fov=62;Cine.w=1;Game.applyCamera(Cine.eye,Cine.yaw,Cine.pitch,0);Renderer.post&&(Renderer.post.clean=1);0`,0];
module.exports=[['_i',init,200]].concat([...Array(12).keys()].map(f));
