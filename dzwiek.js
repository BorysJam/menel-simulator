'use strict';
// ---------- próbki dźwięków: wczytanie, odtwarzanie w przestrzeni, pętle otoczenia ----------
const DZ={buf:{},loops:{},ready:0};
DZ.init=(ac,opt,P)=>{
 DZ.ac=ac;DZ.opt=opt;DZ.P=P;
 DZ.load=()=>{const[AC]=ac();if(!AC||DZ.ready||typeof DZWIEKI==='undefined')return;DZ.ready=1;const L=Object.keys(DZWIEKI);let i=0;
  const next=()=>{if(i>=L.length)return;const k=L[i++],s=atob(DZWIEKI[k][0]),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);DZWIEKI[k][0]='';
   const ok=b=>{if(b)DZ.buf[k]=b;next()};try{const p=AC.decodeAudioData(a.buffer,ok,()=>ok(null));p&&p.catch&&p.catch(()=>{})}catch(e){ok(null)}};next();next()};
 // głośność i strona zależą od miejsca w świecie
 const place=(g,at,max)=>{const[AC,MG]=ac();if(!at){g.connect(MG);return 1}const dx=at[0]-P.x,dz=at[1]-P.z,d=Math.hypot(dx,dz);if(d>max)return 0;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/(d||1)*Math.min(1,d/3)*.8));g.connect(p);p.connect(MG)}else g.connect(MG);return Math.pow(1-d/max,1.6)};
 DZ.play=(k,o={})=>{const[AC]=ac();DZ.last=k;(DZ.log||(DZ.log=[])).push(k);if(DZ.log.length>60)DZ.log.shift();if(!AC||!opt.snd)return false;if(Array.isArray(k))k=k[Math.random()*k.length|0];const b=DZ.buf[k];if(!b)return false;const g=AC.createGain(),v=place(g,o.at,o.max||38);if(!v)return true;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=(o.r||1)*(o.j===0?1:.95+Math.random()*.1);g.gain.value=(o.v??1)*v;s.connect(g);s.start(AC.currentTime+(o.d||0));return s};
 // pętla: DZ.loop('silnik',głośność,tempo,[x,z]) co klatkę; brak wywołań = wygaszenie
 DZ.loop=(k0,v,r=1,at,max=60,id)=>{const k=id||k0;const[AC,MG]=ac();if(!AC||!DZ.buf[k0])return;let l=DZ.loops[k];if(!opt.snd)v=0;if(at){const d=Math.hypot(at[0]-P.x,at[1]-P.z);v*=d>max?0:Math.pow(1-d/max,1.7)}if(!l){if(v<.004)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=DZ.buf[k0];s.loop=true;const L=DZWIEKI[k0][1];if(L){s.loopStart=.09;s.loopEnd=.09+L}g.gain.value=0;s.connect(g).connect(MG);s.start(0,.09+Math.random());l=DZ.loops[k]={s,g}}l.t=AC.currentTime;l.g.gain.setTargetAtTime(v,AC.currentTime,.07);l.s.playbackRate.setTargetAtTime(r,AC.currentTime,.05)};
 DZ.tick=()=>{const[AC]=ac();if(!AC)return;for(const k in DZ.loops){const l=DZ.loops[k];if(AC.currentTime-l.t>.35){l.g.gain.setTargetAtTime(0,AC.currentTime,.12);if(AC.currentTime-l.t>1.4){try{l.s.stop()}catch(e){}delete DZ.loops[k]}}}};
 const n=(a,c)=>a+(1+(Math.random()*c|0));
 DZ.lyk=()=>{DZ.play(n('lyk',4),{v:1.1});DZ.play(n('lyk',4),{v:.95,d:.62,r:.94});if(Math.random()<.8)DZ.play('ulga',{v:.6,d:1.25});if(Math.random()<.3)DZ.play('bek',{v:.55,d:2.1})};
 DZ.kaszel=(f,at)=>DZ.play(f?'kaszelF':n('kaszel',2),{at,v:.8});DZ.smiech=(f,at)=>DZ.play(f?'smiechF':n('smiech',2),{at,v:.7});
 DZ.krok=(g,v,at)=>DZ.play(n(g?'trawa':'krok',g?4:6),{v,at,max:16})};
