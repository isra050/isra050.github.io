// One continuous outline per layer, including its circular cutout.
(()=>{
const $=s=>document.querySelector(s),stage=$('.stage'),wrap=$('#sculpture'),svg=$('#sculpture svg');
const rot=Math.PI*2, sin=Math.sin,cos=Math.cos,clamp=(x,l=0,r=1)=>Math.max(l,Math.min(r,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,u)=>a+(b-a)*u;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=compact;
let px=0,py=0,dx=0,dy=0,spin=0,turn=0,drag=null,offset=0,anim=0,prev=0,t=0,lastFrame=0;
let width=1,startX=0,startY=0,screenW=1,viewport=1;
const corners=[];
let outline='';
for(let n=0;n<8;n++){
 const a=n*rot/8;
 for(const [x,y] of [[.36,-.149],[1,-.149],[1,.149],[.36,.149]]){
  corners.push([x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]);
  outline+=(outline?'L':'M')+(x*cos(a)-y*sin(a))+' '+(x*sin(a)+y*cos(a))
 }
}
outline+='ZM.133 0A.133 .133 0 1 1 -.133 0A.133 .133 0 1 1 .133 0Z';
// Each layer keeps its own trajectory, depth, angular speed and spring displacement.
const tracks=[
 [.91,.15,.061,.84,.40,.84],[.18,.22,.062,-1.48,.82,.155],
 [.71,.86,.050,1.34,.065,.74],[.42,.24,.034,-1.94,.29,.79],
 [.13,.79,.087,-.66,.12,.22],[.955,.68,.044,1.82,.94,.72],[.38,.805,.052,1.13,.51,.16]
];
const narrowTracks=[
 [.94,.11,.072,.83,.41,.11],[.22,.13,.059,-1.64,.85,.12],
 [.78,.91,.048,1.34,.1,.86],[.018,.35,.049,-1.9,.976,.36],
 [.115,.87,.082,-.68,.14,.14],[.98,.65,.043,2.14,.04,.7],[.44,.91,.051,1.1,.45,.92]
];
const sequence=[.02,.15,.05,.12,.09,.18,0];
const ink='#101010',gold='#ffda00';
const cursor={x:0,y:0,until:0,touch:false};
const NS='http://www.w3.org/2000/svg';

// Samsung Internet also recolors inline SVG gradients. Use a transparent
// canvas for the same projected paths, never a second animation timeline.
const samsung=document.documentElement.hasAttribute('data-samsung');
const normalContrast=matchMedia('screen and (forced-colors:none) and (prefers-contrast:no-preference)');
let ctx=null,basePath=null;
function fitSurface(){
 const active=samsung&&normalContrast.matches&&window.Path2D&&Path2D.prototype.addPath&&window.DOMMatrix;
 if(!active){
   if(ctx){ctx.canvas.remove();ctx=null;svg.style.removeProperty('display')}
   return
 }
 if(!ctx){
   const canvas=document.createElement('canvas');
   ctx=canvas.getContext('2d');
   if(!ctx)return;
   basePath=new Path2D(outline);
   canvas.className='plates';
   canvas.setAttribute('aria-hidden','true');
   canvas.style.position='absolute';
   canvas.style.maxWidth='none';
   wrap.append(canvas);
   svg.style.display='none';
 }
 // Limit the backing store on high-DPI devices. The origin stays at the
 // center of #sculpture so the CSS intro, scroll translation and drag agree.
 const canvas=ctx.canvas,W=screenW,H=viewport;
 const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(3200000/(W*H)));
 const w=Math.ceil(W*scale),h=Math.ceil(H*scale);
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 Object.assign(canvas.style,{width:W+'px',height:H+'px',left:'calc(50% - '+startX+'px)',
   top:'calc(50% - '+startY+'px)',transformOrigin:startX+'px '+startY+'px'});
 ctx.setTransform(w/W,0,0,h/H,startX*w/W,startY*h/H);
}
function projectedPath(matrix){
 const path=new Path2D();
 path.addPath(basePath,new DOMMatrix(matrix));
 return path
}
function paintPath(path,fill,stroke,lineWidth,alpha,wall=false){
 ctx.globalAlpha=alpha;
 ctx.lineJoin=wall?'round':'miter';
 ctx.lineWidth=lineWidth;
 if(fill){ctx.fillStyle=fill;ctx.fill(path,wall?'nonzero':'evenodd')}
 ctx.strokeStyle=stroke;
 ctx.stroke(path)
}
function pathIn(parent,type,d){
 const path=document.createElementNS(NS,'path');
 if(d)path.setAttribute('d',d);
 path.setAttribute('class',type);
 path.setAttribute('fill-rule','evenodd');
 path.setAttribute('vector-effect','non-scaling-stroke');
 parent.append(path);
 return path
}
const trails=document.createElementNS(NS,'g');
svg.append(trails);
const layers=tracks.map(()=>{
 const traces=Array.from({length:3},()=>pathIn(trails,'echo',outline));
 const edge=pathIn(svg,'edge');
 const el=pathIn(svg,'face',outline);
 return {el,edge,traces,history:[],x:0,y:0,vx:0,vy:0}
});
// Project the visible walls of each arm, in the direction of its local normal.
function walls(star,a,b,c,d,x,y,nx,ny,color,alpha){
 if(alpha<=.01||Math.abs(nx)+Math.abs(ny)<.5){
   if(ctx)star.wall=null;
   else star.edge.style.opacity=0;
   return
 }
 const point=(u,v)=>Math.round(u*10)/10+','+Math.round(v*10)/10;
 let shape=ctx?new Path2D():'';
 for(let j=0;j<corners.length;j++){
   const [u,v]=corners[j], [r,s]=corners[(j+1)%corners.length];
   const X=a*u+c*v+x,Y=b*u+d*v+y;
   const R=a*r+c*s+x,T=b*r+d*s+y;
   if((R-X)*ny-(T-Y)*nx>=0)continue;
   if(ctx){
     shape.moveTo(X,Y);shape.lineTo(R,T);shape.lineTo(R+nx,T+ny);shape.lineTo(X+nx,Y+ny);
     shape.closePath();
   }else shape+='M'+point(X,Y)+'L'+point(R,T)+'L'+point(R+nx,T+ny)+'L'+point(X+nx,Y+ny)+'Z';
 }
 if(ctx){star.wall=shape;return}
 const edge=star.edge;
 edge.setAttribute('d',shape);
 edge.style.stroke=edge.style.fill=color;edge.style.opacity=alpha;
}
// Store only recent poses. Time-based spacing keeps the trail consistent at 30/60 Hz.
function trace(star,pose,time,stroke,opacity){
 const {history,traces}=star;
 if(opacity<.005){
   if(history.length){history.length=0;for(const e of traces)e.style.opacity=0}
   return
 }
 history.unshift({pose,time,opacity});
 while(history.length>1&&time-history.at(-1).time>.37)history.pop();
 let k=0;
 for(let i=0;i<traces.length;i++){
   const e=traces[i],age=(i+1)*.092;
   while(k<history.length&&time-history[k].time<age)k++;
   const prev=history[k];
   if(!prev){if(!ctx)e.style.opacity=0;continue}
   const alpha=Math.min(prev.opacity,opacity)*[.41,.24,.115][i];
   if(ctx)paintPath(prev.pose,null,stroke,1.65,alpha);
   else {
     e.setAttribute('transform',prev.pose);e.style.stroke=stroke;
     e.style.opacity=alpha;
   }
 }
}
const tween=(p,a,b)=>smooth((p-a)/(b-a));
let headings=[];
let stops=[0,1,2,3,4],pan=0,stageHeight=0,header=0,panLimit=0;
function pageProgress(y){
 if(cinema.matches)return clamp(y/span*4,0,4);
 if(entering)return progress;
 for(let k=1;k<stops.length;k++)if(y<stops[k])return k-1+clamp((y-stops[k-1])/Math.max(1,stops[k]-stops[k-1]));
 return 4
}
function avoid(star,x,y,radius,amount,dt,now){
 const ax=x-cursor.x,ay=y-cursor.y;
 const dist=Math.hypot(ax,ay),zone=radius+(cursor.touch?94:138);
 const push=now<cursor.until?amount*zone*.82*smooth(1-dist/zone):0;
 const tx=dist<1?push:push*ax/dist,ty=dist<1?0:push*ay/dist;
 const steps=Math.ceil(dt/.016)||1,d=dt/steps;
 for(let i=0;i<steps;i++){
   star.vx+=(150*(tx-star.x)-18*star.vx)*d;
   star.vy+=(150*(ty-star.y)-18*star.vy)*d;
   star.x+=star.vx*d;star.y+=star.vy*d;
 }
}
function draw(time,p,dt,now){
 const desk=cinema.matches,W=screenW,H=viewport,short=Math.min(W,H),portrait=W<H;
 if(ctx)ctx.clearRect(-startX,-startY,W,H);
 if(reduced.matches)p=0;
 const down=tween(p,.08,.42),wide=tween(p,.24,.565);
 const returning=desk?tween(p,3.27,3.96):0;
 const wave=tween(p,1.19,1.61),shift=tween(p,1.25,1.92),third=tween(p,2.12,2.88);
 const atRest=reduced.matches,blackout=desk&&p>1.19&&p<1.61;
 const white=tween(p,2.29,2.71)-tween(p,3.29,3.71)>.5;
 const light=desk?(white||p>.71&&p<1.61):false;
 const loose=p>(desk?.86:.57)&&p<3.68&&!blackout;
 wrap.classList.toggle('free',loose);
 const offsetY=pan;
 const scrollOffset=desk?Math.max(0,scrollY-span):scrollY-pan;
 const source=portrait?narrowTracks:tracks;
 const fade=desk?1:1-tween(p,3.15,3.94);
 const releaseTime=clamp((p-.53)/.4);
 const drift=atRest?0:time;
 const stroke=portrait?1.45:1.9;
 const spinAngle=-.14+drift*.35+.19*sin(drift*1.55)+turn;
 const initial=curtain?width*(.403+.012*sin(drift*2)):width*(.344-.013*(1-cos(drift*1.6))*.5)*(mobile.matches?.97:.91);
 const blockX=mix(initial,curtain?Math.min(W*.437,H*.62):W*.421,wide);
 const blockY=mix(initial,short*(portrait?.29:.307),wide);
 const cx=mix(startX,W*.5,down),cy=mix(startY,curtain?(H+header)/2:H*(portrait?.676:.597),down);
 const clock=drift*.83;
 for(let i=0;i<7;i++){
   const star=layers[i],el=star.el,[sx,sy,m,rounds,ax,ay]=source[i];
   const rank=i-3,delay=sequence[i];
   const release=atRest?0:tween(releaseTime,delay*.7,.72+delay*.45+.075*Math.abs(rounds));
   const free=release*(1-returning);
   const rx=mix(mix(-.36+.18*sin(drift*1.26)+dy*.18,-.165,wide),-1.13+.15*sin(drift),returning);
   const ry=mix(mix(-.67+.21*sin(drift*.91)+dx*.23,-.67,wide),.2+.19*sin(drift*.8),returning);
   const z=rank*mix(.147+.032*sin(drift*1.61),.143,wide);
   const base=mix(spinAngle+rank*(.028+.018*sin(drift*1.4)),.1+.05*sin(drift)+rank*.018,wide);
   const start=mix(base,spinAngle+1.1+rank*.07,returning);
   // Bounded independent spins avoid wrapping when scroll stops mid-release.
   const driftAngle=1.46*sin(drift*(.67+.112*i)+i)+.51*sin(1.6*drift+rank);
   let angle=start+(rot*rounds+driftAngle)*free;
   let tiltX=mix(rx,.57*sin(drift*1.21+rank),free);
   let tiltY=mix(ry,.63*cos(drift*1.34-rank),free);
   const pathX=mix(mix(sx,ax,shift),source[(i+2)%7][0],third);
   const pathY=mix(mix(sy,ay,shift),source[(i+2)%7][1],third);
   const phase=i*2.39996;
   let ex=pathX+.055*sin(clock*(1.01+i*.074)+phase)+.035*cos(clock*1.87+rank);
   let ey=pathY+.064*cos(clock*(1.46+i*.061)-phase)+.044*sin(clock*1.27+rank);
   // A few stars cross an edge, loop out of frame and rejoin the group.
   const excursion=Math.pow(.5+.5*sin(clock*.82+phase),3);
   if(i===0||i===5)ex+=.22*excursion;
   if(i===4)ex-=.31*excursion;
   if(i===1||i===2)ey+=(2*tween(pathY,.32,.68)-1)*.255*excursion;
   let radius=short*m*(portrait?1.24:1.09)*(1+.235*sin(drift*1.74+rank)+.082*cos(2.21*drift+rank));

   const w=mix(blockX,width*.28,returning),h=mix(blockY,width*.28,returning);
   const ox=mix(cx,startX-W*.47,returning)+z*w*sin(ry);
   const oy=mix(cy,startY,returning)-z*h*sin(rx)*cos(ry);
   let x=mix(ox,ex*W,free)+sin(free*Math.PI)*short*.116*cos(rank*1.2);
   let y=mix(oy,ey*H,free)+sin(free*Math.PI)*short*.137*sin(rank*1.9);
   let wx=mix(w*(1+.047*z),radius,free),wy=mix(h*(1+.047*z),radius,free);
   avoid(star,x,y-scrollOffset,radius,loose?free:0,dt,now);
   x+=star.x*free;y+=star.y*free;
   if(blackout&&i===4){
     const size=wx+Math.max(W,H)*4.5*wave**4;
     x=mix(x,W*.5,wave)-.55*size*wave;y=mix(y,H*.5,wave);
     angle=mix(angle,-rot,wave);
     tiltX*=1-wave;tiltY*=1-wave;wx=wy=size;
   }else if(desk){
     const shrink=1-tween(p,1.28+i*.014,1.6)+tween(p,1.61+i*.012,1.92);
     wx*=shrink;wy*=shrink;
   }else if(i===4){
     // The mobile version sweeps the edge while content scrolls naturally.
     const pulse=Math.sin(shift*Math.PI);
     wx*=1+3.2*pulse;wy*=1+3.2*pulse;x-=pulse*W*.11;
   }
   const C=cos(tiltX),S=sin(tiltX),D=cos(tiltY),F=sin(tiltY),U=cos(angle),I=sin(angle);
   const a=D*U*wx,b=(C*I+S*F*U)*wy,c=-D*I*wx,d=(C*U-S*F*I)*wy;
   const matrix=[a,b,c,d,x-startX,y-startY];
   const pose=ctx?projectedPath(matrix):'matrix('+matrix.join(' ')+')';
   let onLight=light;
   if(!desk){
     const sy=y+offsetY;
     onLight=(sy>=stops[1]+header&&sy<stops[2]+header)||(sy>=stops[3]+header&&sy<stops[4]+header)
   }
   const solid=i===6||i===1&&p>=1.61&&free>.9;
   const inverse=onLight&&free>.7;
   const fill=solid?gold:ink,line=inverse?ink:gold;
   const lineWidth=free>.8?stroke:Math.min(2.5,stroke+.3);
   // Let a passing layer recede into the background near the type.
   let alpha=fade;
   if(!desk&&p>.66){
     for(const box of headings){
       const gap=Math.max(Math.abs(x-box.x)-box.hw,Math.abs(y+pan-box.y)-box.hh);
       const near=1-tween(gap,wy*.58,wy+16);
       alpha*=1-.93*near*tween(p,.66,.85);
     }
   }else if(desk&&loose){
     const gap=Math.max(x-W*.5,H*.32-y,y-H*.68);
     alpha*=.1+.9*tween(gap,radius*.6,radius+15)
   }
   if(wx<1)alpha=0;
   const depth=Math.min(12,wx*mix(.055,.215,free));
   const side=inverse?(solid?ink:'#947600'):(solid?'#b28b00':'#826906');
   walls(star,a,b,c,d,x-startX,y-startY,-F*depth,S*D*depth,side,blackout?0:alpha);
   if(ctx)star.front={pose,fill,line,lineWidth,alpha,side};
   else {
     el.setAttribute('transform',pose);
     el.style.fill=fill;el.style.stroke=line;
     el.style.strokeWidth=lineWidth;el.style.opacity=alpha;
   }
   trace(star,pose,time,line,blackout||atRest?0:alpha*tween(free,.12,.8));
 }
 // As in SVG, all echoes sit behind all seven pairs of walls and faces.
 if(ctx)for(const star of layers){
   const {pose,fill,line,lineWidth,alpha,side}=star.front;
   if(star.wall)paintPath(star.wall,side,side,.45,alpha,true);
   if(alpha>0)paintPath(pose,fill,line,lineWidth,alpha);
 }
}
// Original four scenes plus the work in progress. The browser owns all scrolling.
const features=[...document.querySelectorAll('.feature')];
const scenes=[$('.opening'),...features,$('.offer')];
const journey=$('.journey');
const cinema=matchMedia('(min-width:960px) and (min-height:660px) and (prefers-reduced-motion:no-preference)');
const labels=['Explorar portafolio','Ir a propuestas','Ir a avances','Ir a servicios','Ir a contacto'];
let settling=false,idle,chapter=-1, visible=true, span=1, progress=0, unit=1, lastP=-1;
// On compact screens the cover has its own clock, independent of scroll position.
const archive=$('#portafolio');
let curtain=false,entering=false,began=null,played=false;
function cover(active){
 if(entering===active)return;
 if(active)for(const star of layers)trace(star,'',0,ink,0);
 entering=active;began=null;
 stage.classList.toggle('entering',active);
 archive.inert=active;
 if(!active){
   for(const name of ['--iris-top','--iris-bottom','--logo-alpha','--logo-rise','--print-alpha','--frame-scale','--frame-rise'])stage.style.removeProperty(name);
   window.dispatchEvent(new Event('scenechange'));
 }
 refresh()
}
function coverFrame(now){
 if(began===null)began=now;
 const seconds=(now-began)/1000;
 if(seconds>=2.8){cover(false);return 1}
 const reveal=tween(seconds,1.76,2.62);
 const lift=tween(seconds,.85,1.54);
 const center=(viewport+header)*.5;
 const style=stage.style;
 style.setProperty('--iris-top',center*(1-reveal)+'px');
 style.setProperty('--iris-bottom','calc(100% - '+(center+(viewport-center)*reveal)+'px)');
 style.setProperty('--logo-alpha',1-lift);
 style.setProperty('--logo-rise',-lift*viewport*.095+'px');
 style.setProperty('--print-alpha',1-reveal);
 style.setProperty('--frame-scale',.71+.29*reveal);
 style.setProperty('--frame-rise',8*(1-reveal)+'%');
 return .24*tween(seconds,.68,1.38)+.29*tween(seconds,1.28,1.79)+.47*clamp((seconds-1.79)/1.01)
}
function configureCover(){
 curtain=!cinema.matches&&!reduced.matches;
 stage.classList.toggle('curtain',curtain);
 const landing=!location.hash||location.hash==='#inicio';
 if(!curtain||!landing||scrollY>8)cover(false);
 else if(!played)cover(true);
 played=true;
}
function jump(i,smoothly=false){
 if(entering)cover(false);
 const behavior=smoothly&&!reduced.matches?'smooth':'instant';
 if(i===5){$('#contacto').scrollIntoView({block:'start',behavior});return}
 if(!cinema.matches){scenes[i].scrollIntoView({block:'start',behavior});return}
 window.scrollTo({top:i*span/4,behavior});
 if(!smoothly){progress=i;arrange(i);refresh()}
}
window.goToScene=key=>jump({servicios:4,portafolio:1,contacto:5}[key]);
$('.explore-mobile').onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();jump(1,true)};
$('#advance').onclick=()=>jump(chapter+1,true);
function focusScene(i){
 if(chapter===i)return;
 chapter=i;
 scenes.forEach((el,j)=>el.inert=i>=0&&i!==j);

 if(cinema.matches)features.forEach((el,j)=>el.classList.toggle('arrived',i===j+1));
 $('#advance').setAttribute('aria-label',labels[Math.max(i,0)]);
 window.dispatchEvent(new Event('scenechange'))
}
// In document flow, reveal each feature as its heading enters the viewport.
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
   if(cinema.matches)return;
   entries.forEach(({target,isIntersecting})=>target.classList.toggle('arrived',isIntersecting))
 },{rootMargin:'0px 0px -6% 0px'});
 features.forEach(el=>reveal.observe(el))
}
function fitHeadings(){
 const title=$('.opening h1');
 title.style.removeProperty('font-size');
 const widest=Math.max(...Array.from(title.querySelectorAll('b'),el=>el.offsetWidth));
 if(widest>title.clientWidth-3&&title.clientWidth>3){
   title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*(title.clientWidth-3)/widest+'px';
 }
 for(const item of features){
   const heading=item.querySelector('h2');
   const widths=[...heading.querySelectorAll('i')].map(line=>line.offsetWidth);
   if(heading.clientWidth&&Math.max(...widths))heading.style.setProperty('--fit',Math.min(curtain?1.36:1.12,(heading.clientWidth-2)/Math.max(...widths)));
 }
}
document.fonts.ready.then(measure);

function arrange(p){
 const desk=cinema.matches;
 pan=desk||reduced.matches?0:clamp(scrollY,0,panLimit);
 wrap.style.transform=desk?'none':'translate3d(0,'+pan+'px,0)';
 wrap.style.pointerEvents=!curtain&&p<.035?'auto':'none';
 if(!desk)return;
 scenes.forEach((el,i)=>{
   const q=clamp(i-p,-1,1);
   let d=tween(Math.abs(q),.26,.64);
   if(i===0)d=tween(p,.1,.345);
   if(i===1)d=p<1?1-tween(p,.68,.91):tween(p,1.49,1.6);
   if(i===2&&p<2)d=1-tween(p,1.61,1.88);
   el.style.opacity=1-d;el.style.visibility=d>.998?'hidden':'visible';
   el.style.transform='translate3d(0,'+Math.sign(q)*d*145+'px,0) rotate('+q*d*3+'deg)';
 });
 const yellow=p<1.61?1:0;
 const ivory=tween(p,2.29,2.71)-tween(p,3.29,3.71);
 stage.style.setProperty('--cover',100*(1-tween(p,.606,.904))+'%');
 stage.style.setProperty('--phase',yellow);stage.style.setProperty('--last',ivory);
 stage.classList.toggle('yellow',(yellow&&p>.73)||ivory>.5);
 focusScene(p<.68?0:p<1.61?1:Math.round(p))
}
function refresh(){if(!anim&&visible&&!document.hidden&&!$('#inicio').hidden)anim=requestAnimationFrame(run)}
function run(now){
 anim=0;
 if(!visible||$('#inicio').hidden||document.hidden)return;
 const dt=clamp((now-prev)/1000,.001,.05);prev=now;
 const position=entering?coverFrame(now):pageProgress(scrollY);
 const target=cinema.matches&&settling&&position>.61?Math.round(position):position;
 const weight=reduced.matches?1:1-Math.exp(-dt*(position<1.15?8:13));
 progress=cinema.matches?mix(progress,target,weight):target;
 if(Math.abs(progress-target)<.001)progress=target;
 if(!reduced.matches)t+=dt;
 dx+=(px-dx)*weight;dy+=(py-dy)*weight;turn+=(spin-turn)*(mobile.matches?1:weight);
 const changing=progress!==lastP;
 if(changing||!cinema.matches&&pan!==Math.min(scrollY,panLimit)){arrange(progress);lastP=progress}
 const active=cinema.matches||progress<3.95;
 if(now-lastFrame>=(mobile.matches?30:15)||(changing&&!entering)||drag||reduced.matches){
   draw(t,progress,clamp((now-lastFrame)/1000,.001,.055),now);lastFrame=now
 }
 if(!reduced.matches&&(active||progress!==target))refresh()
}
function measure(){
 if($('#inicio').hidden)return;
 configureCover();
 span=Math.max(1,journey.offsetHeight-stage.offsetHeight);
 unit=Math.max(1,$('.opening').offsetHeight);
 stageHeight=stage.clientHeight;screenW=stage.clientWidth;
 viewport=cinema.matches?stageHeight:Math.min(innerHeight,unit);
 header=$('.masthead').offsetHeight;
 panLimit=Math.max(0,stageHeight-viewport);
 stage.style.setProperty('--hero-height',unit+'px');
 startX=wrap.offsetLeft;startY=wrap.offsetTop;
 width=Math.max(1,wrap.clientWidth);
 if(samsung)fitSurface();
 svg.setAttribute('viewBox',[-width/2,-width/2,width,width].join(' '));
 fitHeadings();
 for(const star of layers)trace(star,'',0,ink,0);
 if(!cinema.matches){
   scenes.forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('visibility');el.style.removeProperty('opacity')});
   stage.classList.remove('yellow');focusScene(-1);
   stops=[0,...scenes.slice(1).map(el=>el.offsetTop-header)];
   headings=features.map((feature,index)=>{
     const title=feature.querySelector('h2');
     let left=0,top=0;
     for(let el=title;el&&el!==stage;el=el.offsetParent){left+=el.offsetLeft;top+=el.offsetTop}
     const hw=title.offsetWidth/2,hh=title.offsetHeight/2;
     return {x:left+hw,y:top+hh,hw,hh}
   });
 }
 progress=pageProgress(scrollY);lastP=-1;lastFrame=-100;arrange(progress);refresh()
}
function pauseStar(){if(!visible&&anim){cancelAnimationFrame(anim);anim=0}}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;pauseStar();refresh()});
 function watch(){observer.disconnect();observer.observe(cinema.matches?stage:journey)}
 watch();cinema.addEventListener('change',watch)
}
if('ResizeObserver' in window)new ResizeObserver(measure).observe(wrap);
const positionDelay=()=>scrollY<span/4?420:165;
// Finish a transition when a wheel or trackpad gesture stops between scenes.
window.addEventListener('scroll',()=>{
 if(entering&&scrollY>8)cover(false);
 if(cinema.matches){
   settling=false;clearTimeout(idle);
   idle=setTimeout(()=>{settling=true;refresh()},positionDelay())
 }
 refresh()
},{passive:true});
window.addEventListener('resize',measure);
cinema.addEventListener('change',measure);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pageshow',measure);
reduced.addEventListener('change',measure);
if(samsung)normalContrast.addEventListener('change',measure);
window.addEventListener('viewchange',()=>{
 if(entering)cover(false);
 if(location.hash==='#inicio')played=false;
 measure()
});
function locate(e){
 if(reduced.matches)return;
 cursor.x=e.clientX;cursor.y=e.clientY;cursor.touch=e.pointerType==='touch';
 cursor.until=cursor.touch?performance.now()+520:Infinity;
 refresh()
}
document.addEventListener('pointerdown',locate,{passive:true});
document.addEventListener('pointermove',e=>{
 locate(e);
 if(e.pointerType==='mouse'&&!reduced.matches){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;
 let cursor=$('#pointer');cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';cursor.classList.add('awake');cursor.classList.toggle('hot',!!e.target.closest('a,button,summary'))}
 if(drag!==null&&e.pointerId===drag.pointer){
   const shift=e.clientX-drag.x;
   if(mobile.matches&&!drag.started){
     if(Math.abs(shift)<8||Math.abs(shift)<Math.abs(e.clientY-drag.y))return;
     drag.started=true
   }
   spin=offset+shift/(mobile.matches?92:130);refresh()
 }
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{$('#pointer').classList.remove('awake');px=py=0;cursor.until=0});
wrap.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag={x:e.clientX,y:e.clientY,pointer:e.pointerId,started:false};
 offset=spin;wrap.setPointerCapture(e.pointerId);pauseStar()
};
wrap.onlostpointercapture=e=>{
 if(!drag||e.pointerId!==drag.pointer)return;
 drag=null;pauseStar();
 if(!mobile.matches)spin=Math.round(spin/rot)*rot;
 refresh()
};

measure();
if(['#servicios','#portafolio','#contacto'].includes(location.hash))window.goToScene(location.hash.slice(1))
})();
