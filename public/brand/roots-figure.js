/* global HL, hairline */
﻿/* Original organic figure: roots support a trunk whose branches open like wings.
 * Uses the unmodified Hairline kernel, its spring and visibility-aware clock.
 */
const {Cam,fit,proj,unproj,clamp,poly,open,mk,solid,put,spring,stepS,register,pointer,disposer}=HL;
function mount({stage,svg,read},value){
 const bag=disposer(), C=Cam(20,.48,1.8);
 fit(C,[[-82,-32,0],[82,32,150]],200,164);const P=proj(C);
 const wind=spring(0),growth=spring(.9);let strength=value;
 const rootGroup=mk('g',{},svg), crown=mk('g',{},svg);
 const roots=Array.from({length:5},()=>mk('path',{class:'sil nf'},rootGroup));
 const trunk=solid(rootGroup);
 const leaves=Array.from({length:6},()=>solid(crown));
 const buds=[mk('path',{class:'sil nf'},crown),mk('path',{class:'lo nf'},crown)];
 let selected=5,last='';
 function curve(a,b,c,n=16){return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return a.map((x,j)=>u*u*x+2*u*t*b[j]+t*t*c[j]);});}
 function draw(){
  const sway=wind.x,g=growth.x;
  const rib=(side,level)=>{
   const z=46+level*20,len=(43+level*6)*g;
   const a=[sway*.2,0,z],b=[side*len*.7+sway,side*4,z+13],c=[side*len+sway*1.7,side*9,z+35];
   const upper=curve(a,b,c),lower=curve(c,[side*len*.55+sway,side*3,z+1],a);
   return {sil:poly(upper.concat(lower).map(p=>P(...p))),crease:open(curve(a,[side*len*.6+sway,side*4,z+7],c).map(p=>P(...p)))};
  };
  roots.forEach((path,i)=>{const a=(i-2)*.56;path.setAttribute('d',open(curve([0,0,20],[Math.sin(a)*25,Math.cos(a)*12,3],[Math.sin(a)*52,Math.cos(a)*27,0]).map(p=>P(...p))));});
  const right=curve([4,0,13],[sway+7,0,52],[sway*.5+2,0,101]);
  const left=curve([sway*.5-2,0,101],[sway-7,0,52],[-4,0,13]);
  put(trunk,{sil:poly(right.concat(left).map(p=>P(...p))),crease:open(curve([0,0,16],[sway+1,0,50],[sway*.5,0,99]).map(p=>P(...p)))});
  leaves.forEach((leaf,i)=>{put(leaf,rib(i<3?-1:1,i%3));leaf.sil.classList.toggle('hi',i===selected);});
  buds.forEach((bud,i)=>{const cx=(i?8:-7)+sway*.5,z=i?113:123,r=i?4:6;bud.setAttribute('d',poly(Array.from({length:33},(_,j)=>{const a=j/32*Math.PI*2;return P(cx+Math.cos(a)*r,0,z+Math.sin(a)*r);})));});
 }
 const clock=register(stage,(dt)=>{const moving=stepS(wind,dt)|stepS(growth,dt);const key=`${wind.x.toFixed(3)}/${growth.x.toFixed(3)}/${selected}`;if(key!==last){draw();last=key;}return Boolean(moving);});
 bag.add(clock.unregister);
 bag.add(pointer(stage,{move(point){const [x]=unproj(C,point.x??point[0],point.y??point[1],75);wind.t=clamp(x/60,-1,1)*strength;selected=x<0?2:5;read.textContent=x<0?'rooted':'wings';clock.wake();},leave(){wind.t=0;selected=5;read.textContent='rest';clock.wake();}}));
 bag.on(stage,'keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();wind.t=e.key==='ArrowLeft'?-strength:strength;selected=e.key==='ArrowLeft'?2:5;read.textContent=e.key==='ArrowLeft'?'rooted':'wings';clock.wake();}});
 read.textContent='rest';draw();
 return {set(v){strength=v;growth.t=.72+v*.025;clock.wake();},destroy:()=>bag.dispose()};
}
hairline({name:'roots-wings',means:'Strong roots support branches that open like wings and gently follow your hand.',rules:[1,4,5,7,8,10],range:[3,7,12],tour:[[135,130],[260,115],[205,95],null],mount});
