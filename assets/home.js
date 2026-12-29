(function(){
var stage=document.querySelector('.stage'),cv=document.getElementById('c3'),story=document.querySelector('.story'),ov=stage.querySelector('.ov'),svg=ov.querySelector('svg'),K=window.DQB3D,root=document.documentElement;
var tx=[].slice.call(document.querySelectorAll('.scn')),tk=[].slice.call(document.querySelectorAll('.route button')),odo=document.querySelector('.odo b'),flat=document.querySelector('.flat');
if(!K){root.classList.add('no3d');return}
var T=K.T,lerp=K.lerp,cl=K.cl,NS='http://www.w3.org/2000/svg',N=6;
/* shots: camera, world preset, cruise speed, lights */
var D=[{az:52,el:2.2,d:18.6,ox:.15,oy:.215,env:'day',spd:4},{az:0,el:2.4,d:21,tx:-2.32,ty:1.5,ox:.16,oy:.02,env:'noon',spd:0},{az:150,el:3.5,d:8.6,tx:-.35,ty:1.0,tz:-.9,ox:.20,oy:.0,env:'gold',spd:5},{az:304,el:6.5,d:15,ty:1.1,ox:.17,oy:.0,env:'river',spd:2.4},{az:421,el:3.4,d:16,ty:1.5,ox:.17,oy:.02,env:'night',spd:7,hl:1},{az:404,el:5,d:16.4,ox:.17,oy:.04,env:'dawn',spd:0},{az:404,el:5,d:16.4,ox:.17,oy:.04,env:'dawn',spd:0,x:24}];
/* phone shots are composed for a tall screen: w = metres of scene across the screen, cy = where the car sits (0 top, 1 bottom) */
var M=[{az:67,el:2.2,w:5.9,cy:.555,ty:1.5},{az:0,el:2.2,w:8.0,cy:.52,ty:1.5},{az:141,el:1.6,w:3.7,cy:.40,tx:-.25,ty:1.05,tz:-.9},{az:284,el:8.5,w:5.5,cy:.50,ty:1.3},{az:437,el:2,w:5.7,cy:.565,ty:1.55},{az:414,el:4.5,w:6.9,cy:.36,ty:1.5},{az:414,el:4.5,w:6.9,cy:.36,ty:1.5}];
var base={az:0,el:5,d:15,tx:-2.32,ty:1.4,tz:0,ox:0,oy:0,x:0,spd:0,hl:0,fov:26},shots,nar,scns=document.querySelector('.scns'),MF=42;
function mk(){var W=innerWidth,H=stage.offsetHeight||innerHeight,VH=scns.offsetHeight||innerHeight,p=W/H;nar=W<=1000&&W<VH;
 shots=D.map(function(s,i){var o=Object.assign({},base,s,nar?{ox:0,oy:0}:{},nar?M[i]:{});
  if(nar){var w=Math.max(o.w,3.25*W/(VH*(i==2?.62:i==0?.272:i==5||i==6?.33:.34)));o.fov=MF;o.d=w/(2*Math.tan(MF*Math.PI/360)*p);o.oy=o.cy*VH/H-.5}else if(p<1.6)o.d*=1.6/p;return o});
 root.classList.toggle('tall',nar);if(api)words()}
/* measuring lines */
var Z=1.27,lines=[{a:[-5.76,-.02,Z],b:[1.12,-.02,Z],t:'6 880 мм'},{a:[-6.35,0,0],b:[-6.35,3.11,0],t:'3 110 мм'},{a:[1.6,0,Z],b:[1.6,1.6,Z],t:'1 600 мм'}];
function ln(){var l=document.createElementNS(NS,'line');svg.appendChild(l);return l}
lines.forEach(function(l){l.l=ln();l.k1=ln();l.k2=ln();l.e=document.createElement('div');l.e.className='dm';l.e.textContent=l.t;ov.appendChild(l.e)});
function set(l,a,b){l.setAttribute('x1',a[0]);l.setAttribute('y1',a[1]);l.setAttribute('x2',b[0]);l.setAttribute('y2',b[1])}
var api,pos=0,yaw=0,ty=0,tilt=0,tt=0,last=0,t0=0,on=true,want='van',drag=0,px,py,V=0,odoV=0,tone='',cur=-1,night=0,nT=0,slow=0,fr=0;
/* giant words that stand in the scene behind the car */
var WD={};
function draw(L){var c=document.createElement('canvas'),fs=nar?260:300,lh=.80,x=c.getContext('2d'),f='800 '+fs+'px SofiaX';x.font=f;var w=Math.max.apply(0,L.map(function(s){return x.measureText(s).width}));c.width=Math.ceil(w+12);var tp=/Й/.test(L[0])?.2:0;c.height=Math.ceil(fs*(lh*L.length+.06+tp));x=c.getContext('2d');x.font=f;x.fillStyle='#fff';L.forEach(function(s,i){x.fillText(s,4,fs*(.735+tp+lh*i))});var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{t:t,a:c.width/c.height,p:tp/(lh*L.length+.06+tp)}}
function words(){Object.keys(WD).forEach(function(k){WD[k].t.dispose()});WD=nar?{0:draw(['ТЕХНИКА','ТАМ, ГДЕ','НЕТ ДОРОГ']),1:draw(['6,88 М']),3:draw(['ВПЛАВЬ']),4:draw(['КРУГЛЫЙ','ГОД'])}:{0:draw(['ТЕХНИКА ТАМ,','ГДЕ НЕТ ДОРОГ'])}}
var v=null,wcur=null;
function placeWord(st,cam,W,H){var m=api.world.word,i=Math.round(pos),q=WD[i],o=q?cl((i?1.35:1)-Math.abs(pos-i)*3.4):0;m.visible=o>.01;if(!m.visible)return;if(wcur!==q){wcur=q;m.material.map=q.t;m.material.needsUpdate=true}m.material.opacity=o*(i==4?.92:1);v=v||new T.Vector3();
 var VH=scns.offsetHeight,pad=nar?.044:.034,wpx=W*(1-2*pad),hpx=wpx/q.a,maxH=nar?VH*(i==0?.32:.27):H*.47;if(hpx>maxH){hpx=maxH;wpx=hpx*q.a}var hd=nar?78:88,top=hd+(i?(pos-i)*-90:pos*-120),cx=W*pad+wpx/2,cy=top+hpx/2-hpx*q.p,dep=st.d+(nar?8:9);
 v.set(cx/W*2-1,1-cy/H*2,.5).applyMatrix4(cam.projectionMatrixInverse);v.multiplyScalar(dep/-v.z);var k=dep*2*Math.tan(cam.fov*Math.PI/360)/H;m.scale.set(wpx*k,hpx*k,1);m.position.copy(v).applyMatrix4(cam.matrixWorld);m.quaternion.copy(cam.quaternion)}
/* versions */
var VS={van:['8 мест','2 000 кг','vezdehod-trekol-haski'],bed:['4 места','2 000 кг','vezdehod-trekol-haski-pikap'],amb:['4 места','600 кг','vezdehod-trekol-skoraya-pomoshch']},box=document.querySelector('.vs'),btn=[].slice.call(document.querySelectorAll('.seg [data-v]')),nb=document.getElementById('nite');
function pick(q){want=q;btn.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v==q)});box.innerHTML='<div><b>'+VS[q][0]+'</b><span>в машине</span></div><div><b>'+VS[q][1]+'</b><span>груза</span></div>';document.getElementById('vl').href='product.html?p='+VS[q][2];if(api)api.setVariant(q)}
btn.forEach(function(b){b.onclick=function(){pick(b.dataset.v)}});pick('van');
nb.onclick=function(){nT=nT?0:1;nb.setAttribute('aria-pressed',!!nT);nb.textContent=nT?'Выключить фары':'Включить фары'};
var pad=document.querySelector('.grab');
pad.addEventListener('pointerdown',function(e){drag=1;px=e.clientX;py=e.clientY;pad.classList.add('on')});
addEventListener('pointermove',function(e){if(!drag)return;ty-=(e.clientX-px)*.4;if(e.pointerType=='mouse')tt=cl(tt+(e.clientY-py)*.12,-4,30);px=e.clientX;py=e.clientY});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag=0;pad.classList.remove('on')})});
function seg(){return (story.offsetHeight-scns.offsetHeight)/N}
function target(){return cl((scrollY-story.offsetTop)/seg(),0,N)}
tk.forEach(function(b,i){b.onclick=function(){scrollTo({top:story.offsetTop+i*seg()+(i?1:0),behavior:K.calm?'instant':'smooth'})}});
function texts(){var a=Math.round(Math.min(pos,5)),s=on;tx.forEach(function(e,i){var d=pos-i,o=i==5?cl(1-Math.max(-d*3.2,(d-.12)*4)):cl(1.25-Math.abs(d)*3.4);e.style.opacity=o;e.style.transform=K.calm?'':'translate3d(0,'+(-d*(nar?60:90))+'px,0)';var live=o>.5;if(e._l!==live){e._l=live;e.classList.toggle('live',live);e.inert=!live}});
 var n=(a==3||a==4||(a==5&&night>.5))?'w':'k';if(a!=cur||n!=tone){cur=a;tone=n;root.dataset.tone=n;root.dataset.ch=a;tk.forEach(function(b,i){b.setAttribute('aria-current',i==a)})}var lo=pos>2.3&&pos<4.45||(pos>4.4&&night>.5)?'w':'k';if(root.dataset.low!=lo)root.dataset.low=lo;pad.style.display=a==5&&pos<5.3?'block':'none'}
function hold(f){f=cl((f-.10)/.80);return f*f*f*(f*(f*6-15)+10)}
var F=['fov','az','el','d','tx','ty','tz','ox','oy','x','spd','hl'];
function frame(n){requestAnimationFrame(frame);if(!on||document.hidden)return;var t=n/1000,raw=t-last||.016,dt=Math.min(.05,raw);last=t;
 /* drop resolution on slow machines */
 fr++;if(fr>30&&raw<.5){slow=slow*.95+raw*.05;if(fr%45==0){if(slow>.0235&&api.q>.5){api.q=Math.max(.5,api.q-.12);fr=0}else if(slow>.045)api.world.refl=false}}
 step(t,dt)}
function step(t,dt){var g=target(),p0=pos;pos+=(g-pos)*(K.calm?1:1-Math.exp(-dt*5.5));if(Math.abs(g-pos)<.0004)pos=g;
 var i=Math.min(N-1,Math.floor(pos)),f=hold(pos-i),a=shots[i],b=shots[i+1],s=api.st;F.forEach(function(k){s[k]=lerp(a[k],b[k],f)});
 night+=(nT-night)*(1-Math.exp(-dt*3));api.world.env(a.env,b.env,f);if(pos>4.6&&night>.01){api.world.env(pos<5?b.env:'dawn','night',night);s.hl=Math.max(s.hl,night)}
 api.world.U.e1.value=lerp(130,-130,cl((pos-2.02)/.86));api.world.U.e2.value=lerp(130,-130,cl((pos-3.12)/.80));
 if(pos>5){s.x=24*Math.pow(pos-5,2.4)}
 var near=cl(1-Math.abs(pos-5)*3);if(near<=0&&!drag){ty=tt=0}yaw+=(ty-yaw)*(1-Math.exp(-dt*9));tilt+=(tt-tilt)*(1-Math.exp(-dt*9));s.az+=yaw*near;s.el+=tilt*near;
 var ds=cl((pos-p0)/dt*20,-14,22),want=(K.calm?0:s.spd)+(pos>5?0:ds);V+=(want-V)*(1-Math.exp(-dt*4));if(Math.abs(V)<.01)V=0;s.spd=V;
 var intro=K.calm?1:cl((t-t0)/2.6);if(pos<1&&intro<1)s.x=-15*Math.pow(1-intro,3);
 if(!K.calm&&pos<.6)s.az+=Math.sin(t*.3)*2.5*(1-pos/.6);
 api.render(t,dt);odoV+=Math.abs(V)*dt;odo.textContent=Math.round(odoV).toLocaleString('ru');texts();
 var o=cl(1-Math.abs(pos-1)*5),W=innerWidth,small=nar;lines.forEach(function(l,j){var A=api.project(l.a),B=api.project(l.b),m=[(A[0]+B[0])/2,(A[1]+B[1])/2],vv=j>0,q=Math.min(1,o*1.5);B=[lerp(m[0],B[0],q),lerp(m[1],B[1],q)];A=[lerp(m[0],A[0],q),lerp(m[1],A[1],q)];set(l.l,A,B);var k=vv?[7,0]:[0,7];set(l.k1,[A[0]-k[0],A[1]-k[1]],[A[0]+k[0],A[1]+k[1]]);set(l.k2,[B[0]-k[0],B[1]-k[1]],[B[0]+k[0],B[1]+k[1]]);[l.l,l.k1,l.k2,l.e].forEach(function(e){e.style.opacity=small&&j?0:o});
  var r=l.e.offsetWidth,x=vv?(j==1?m[0]-r-12:Math.min(W-r-8,m[0]+12)):m[0]-r/2,y=vv?m[1]-15:m[1]+10;l.e.style.transform='translate('+x+'px,'+y+'px)'});
}
function boot(a){api=a;mk();cv.addEventListener('webglcontextlost',function(e){e.preventDefault();on=false;a.lost=1;root.classList.remove('run3d');root.classList.add('no3d');tx.forEach(function(e){e.style.cssText='';e.inert=false})});a.before=placeWord;a.setVariant(want,true);function chk(){on=!a.lost&&flat.getBoundingClientRect().top>0;stage.style.visibility=on?'':'hidden'}addEventListener('scroll',chk,{passive:true});var lw=innerWidth,lh=innerHeight;addEventListener('resize',function(){if(innerWidth!=lw||Math.abs(innerHeight-lh)>160){lw=innerWidth;lh=innerHeight;mk()}});chk();pos=target();window.__h={api:a,step:step,seg:seg,hold:function(){on=false;a.stop=1},set:function(p){pos=p},nite:function(x){night=nT=x}};
 requestAnimationFrame(function(n){t0=last=n/1000;stage.classList.add('ready');root.classList.add('run3d');frame(n)})}
var ff=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('800 100px SofiaX','ТЕХНИКА'),new Promise(function(r){setTimeout(r,2500)})]):Promise.resolve();
tx.forEach(function(e,i){if(i){e.style.opacity=0;e.inert=true}});
ff.then(function(){return K.create(cv,{world:true})}).then(boot).catch(function(e){console.error(e);root.classList.add('no3d');tx.forEach(function(e){e.style.opacity='';e.inert=false})});
})();
