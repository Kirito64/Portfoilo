// React owns the page. This effect owns the Three.js scene and scroll tracking.
export function mountCompanion(page, navigate) {
const controller = new AbortController();
const { signal } = controller;
function listen(target, event, handler, options) {
 target?.addEventListener(event, handler, { ...options, signal });
}
let dispose;
const $=id=>document.getElementById(id), home=document.body.classList.contains('home'),article=document.querySelector('article'),bar=document.querySelector('#paper nav'),motion=bar.querySelector('.motion'),stage=$('stage'),host=$('companion'),note=$('note'),rail=$('index');
const writing=page==='/writing',isWork=page==='/work',projects=page==='/projects';
function followLink(e){
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 const link=e.target.closest('a');
 if(!link)return;
 e.preventDefault();
 const href=link.getAttribute('href');
 navigate(href.startsWith('#/') ? href.slice(1) : href);
}
listen(rail,'click',followLink);
listen(note,'click',followLink);
let parts=[document.querySelector('main'),...document.querySelectorAll(home?'.chapter':article?'article h2':isWork?'main h2,main h3':projects?'main h3':'dt')];
let labels=home?['Hello','Work','Projects','Writing','Contact']:isWork?['Work','Curo','The live tutor','Running Curo','Siemens','Education']:article?['Start',...parts.slice(1).map(n=>n.textContent)]:[projects?'Projects':'Writing',...parts.slice(1).map(el=>el.dataset.label||el.textContent)];
if(writing)rail.setAttribute('aria-label','Essays');
let links=parts.map((el,i)=>{
 if(!el.id)el.id='section-'+i;
 let a=document.createElement('a');a.href=writing&&i?el.nextElementSibling.querySelector('a').getAttribute("href"):i?'#'+el.id:'#top';a.textContent=labels[i];a.title=a.textContent;rail.append(a);return a
});
let current=-1,progress=1,wide=false,mini=false,lastY=scrollY,lean=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,inspecting=false;
const world=$('world'),globe=$('globe'), rad=Math.PI/180;
function earth(){
 const project=(lon,lat)=>{
 let x=(lon-31)*rad,a=lat*rad,k=20*rad,r=200*Math.cos(a);
 return [(r*Math.sin(x)).toFixed(2),(r*Math.cos(x)*Math.sin(k)-200*Math.sin(a)*Math.cos(k)).toFixed(2),r*Math.cos(x)*Math.cos(k)+200*Math.sin(a)*Math.sin(k)]
 };
 let grid='';
 function curve(f){let d='',moving=false;
 for(let n=-180;n<=180;n+=2){let [x,y,z]=f(n);if(z>=0){d+=(moving?'L':'M')+x+' '+y;moving=true}else moving=false}
 grid+=d}
 for(let i=-150;i<=210;i+=15)curve(n=>project(i,n/2));
 for(let i=-75;i<=75;i+=15)curve(n=>project(n,i));
 let land=[[68,23],[70,24],[69,26],[74,31],[75,33],[74,35],[77,36],[80,34],[79,31],[81,30],[80,29],[85,26.5],[88,26],[89,27],[92,26],[94,28],[97,28],[95,25],[93,22],[92,24],[90,25],[88,25],[89,22],[86,21],[84,18],[81,16],[80,13],[79,10],[77.5,8],[76,9],[74,14],[73,19],[72,21],[71,20],[69,21],[71,22]].map(t=>project(...t).slice(0,2).join(',')).join(' ');
 let [x,y]=project(77.59,12.97);
 globe.innerHTML='<defs><radialGradient id="paperLight"><stop stop-color="white"/><stop offset=".88" stop-color="#fdfdfd"/><stop offset="1" stop-color="#f4f4f4"/></radialGradient></defs><circle r="200" fill="url(#paperLight)"/><path d="'+grid+'" fill="none" stroke="#ddd" stroke-width=".36"/><polygon points="'+land+'" fill="#eeefed" stroke="#babeba" stroke-width=".45"/><g transform="translate('+x+' '+y+')"><circle r="9" fill="#395743" opacity=".14"/><path d="M0 3 Q-10 -9 0 -10 Q10 -9 0 3" fill="#222"/><circle cy="-5" r="2" fill="white"/></g>';
}
earth();
let finale=0, inFooter=false;
const lines=world.querySelector('.scriptLines');
for(const row of lines.children){
 const words=row.textContent+' · ';
 row.textContent='';
 for(let i=0;i<4;i++){const span=document.createElement('span');span.textContent=words;row.append(span)}
}
const footerMotion=motion.cloneNode(false);
footerMotion.className='footerMotion';world.append(footerMotion);
footerMotion.onclick=()=>motion.click();

function position(){
 const view=window.visualViewport,doc=document.documentElement;
 const w=Math.min(doc.clientWidth,view?.width||innerWidth),h=Math.min(innerHeight,view?.height||innerHeight);
 const edge=doc.clientWidth-w;
 const room=w-document.querySelector('main').getBoundingClientRect().right;
 wide=w>=940&&room>=174&&h>=365;
 const gutter=Math.min(222,Math.floor(room)-8);
 const inset=Math.max(18,Math.floor(gutter*.12));
 const usable=gutter-2*inset;
 const dockX=w-gutter/2;
 note.style.right=(edge+inset)+'px';
 note.style.maxWidth=Math.max(0,Math.min(168,usable-6))+'px';
 const rect=stage?.getBoundingClientRect();
 const frac=rect?Math.min(1,Math.max(0,scrollY/(rect.height+60))):1;
 progress=frac*frac*(3-2*frac);
 const small=w<=390?43:60;
 let H=rect?rect.height:0,top=rect?rect.top+scrollY:0;
 const endSize=wide?Math.min(180,Math.floor(usable*420/386),h*.41):small;
 note.style.bottom=(endSize+22)+'px';
 let shrink=Math.min(1,frac*1.65);
 shrink=shrink*shrink*(3-2*shrink);
 let size=H+(endSize-H)*shrink;
 let horizontal=wide?Math.max(0,Math.min(1,home?(frac-.24)/.48:(frac-.08)/.46)):Math.min(1,frac/.65);
 horizontal=horizontal*horizontal*(3-2*horizontal);
 let x=w/2+((wide?dockX:Math.min(w/2+279,w-16-small/2))-w/2)*horizontal;
 x=Math.min(x,Math.max(w/2,w-size*193/420-12));
 let y=wide?top+(h-endSize-16-top)*Math.max(0,(progress-.755)/.245):top+(32-small/2-top)*Math.max(0,(progress-.60)/.40);
 if(wide&&rect){
  const clearance=Math.max(0,Math.min(1,(horizontal-.62)/.32));
  const safe=Math.max(0,Math.min(y,rect.bottom-size+6));
  y=safe+(y-safe)*clearance;
 }
 if(!wide&&rect)y=Math.min(y,Math.max(32-small/2,rect.bottom-size));
 if(paused&&rect&&!inspecting){x=w/2;y=rect.top;size=H}
 if(inspecting){size=Math.min(w*.94,h*.68,540);x=w/2;y=(h-size)/2-12}
 const foot=world.getBoundingClientRect(),enter=Math.max(0,Math.min(1,(h-foot.top)/foot.height));
 finale=inspecting?0:paused?(enter>0?1:0):enter*enter*(3-2*enter);
 host.style.opacity=wide||paused||inspecting||!enter?1:Math.min(1,Math.abs(enter-.16)/.16);
 if(finale>0&&(wide||enter>.16||paused)){
 const big=w<=680?Math.min(w*1.065,foot.height*.84):Math.min(795,w*1.04,foot.height*1.28);
 size+=(big-size)*finale;
 x+=(w*.5-x)*(wide?finale:Math.min(1,finale*2));
 const dest=w<=680?foot.bottom-big+3:foot.top+foot.height*.22;
 y=wide?y+(dest-y)*finale:dest;
 }
 host.classList.toggle('portrait',finale>.25);rail.style.visibility=enter>.45?'hidden':'visible';
 inFooter=finale>0;
 host.classList.toggle('following',inFooter);
 $('jatin').tabIndex=inFooter||motion.hidden?-1:0;
 world.classList.toggle('alive',inFooter&&!paused&&!document.hidden);
 
 host.style.transform='translate3d('+(x-size*193/420)+'px,'+y+'px,0) scale('+(size/420)+')';
 mini=frac>.97;
 bar.classList.toggle('compact',frac>.12);
 let active=0;
 parts.forEach((el,i)=>{if(el.getBoundingClientRect().top<h*.33)active=i});
 if(foot.top<h*.80)active=parts.length-1;
 if(writing||scrollY<2)active=0;
 if(active!==current){
 current=active;links.forEach((l,i)=>i===active?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));
 const next=links[active+1];
 note.href=next?next.getAttribute("href"):'#top';
 note.textContent=writing?'Try the first experiment →':next?'Next · '+next.textContent+'\u00a0↓':'Back to the start ↑';
 }
 note.hidden=motion.hidden||!mini||enter>.02||!wide||inspecting||paused;
 if(!paused&&!inspecting)lean=Math.max(-1,Math.min(1,lean+(scrollY-lastY)*.015));
 lastY=scrollY
}
listen(window,'scroll',position,{passive:true});listen(window,'resize',position);listen(window,'pageshow',position);listen(window.visualViewport,'resize',position);
document.fonts.ready.then(()=>{if(!signal.aborted)position()});position();
listen(document,'visibilitychange',position);
function pauseUI(){
 document.body.classList.toggle('still',paused);
 footerMotion.hidden=motion.hidden;
 footerMotion.textContent=paused?'Play motion':'Pause motion';
 footerMotion.setAttribute('aria-pressed',String(paused));
 motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Play motion':'Pause motion';motion.setAttribute('aria-label',motion.textContent);position();
}
motion.onclick=()=>{paused=!paused;pauseUI()};
listen(matchMedia('(prefers-reduced-motion: reduce)'),'change',e=>{paused=e.matches;pauseUI()});
// Without WebGL the still image sways in CSS, and the same button pauses it.
function useStill(value){
 document.body.classList.toggle('companion-still',value);
 motion.hidden=false;
 pauseUI();
}

import('three').then(T=>{
if(signal.aborted)return;

const canvas=$('jatin');
let r;
try {
 // Retain the most recent frame when the tab is occluded or motion is paused.
 r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
} catch (error) {
 console.warn("Using the still companion because WebGL is unavailable.",error);
 useStill(true);
 return;
}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,60);
r.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2));
const {sin,cos,PI}=Math,V=T.Vector3,mat=new Map();
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...xyz){return add(p,new T.Group(),...xyz)}
function mesh(p,g,c,...xyz){
 if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.78,side:T.DoubleSide}));
 return add(p,new T.Mesh(g,mat.get(c)),...xyz)
}
function oval(p,c,x,y,z,w,h,d,n=16){let m=mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.72)),c,x,y,z);m.scale.set(w,h,d);return m}
function geo(p,c,pts,idx){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c)}
// Cross sections [height, half-width, depth, forward, sideways]
function loft(p,c,rows,n=16,power=1,cut=0){
 let a=[],f=[],sp=t=>Math.sign(t)*Math.pow(Math.abs(t),power);
 rows.forEach(([y,w,d,z=0,x=0],j)=>{for(let i=0;i<=n;i++){
 let t=cut+(2*PI-2*cut)*i/n,k=a.length/3;
 a.push(x+w*sp(sin(t)),y,z+d*sp(cos(t)));
 if(i&&j)f.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }});
 if(!cut)for(let i=1,b=(rows.length-1)*(n+1);i<n;i++)f.push(0,i+1,i,b,b+i,b+i+1);
 return geo(p,c,a,f)
}
function line(p,c,rad,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),12,rad,7,false),c)}
function light(x,y,z,c,k){add(scene,new T.DirectionalLight(c,k),x,y,z)}
// Warm front key, peach bounce and a restrained rim for the hair.
scene.add(new T.HemisphereLight(0xfff5ef,0xffd5d8,1.55));
light(-3.8,4.5,7.6,0xffefd9,2.88);
light(3.7,1,4,0xffebe5,.46);
light(-3,4,-4,0xffedd6,1.88);
light(4,3,-5,0xdcdafa,1.26);
const skin=0xdda078,skin2=0xc57756,hair=0x221b21,beard=0x462b29,coat=0x292937,trim=0x414254,pants=0x262532,white=0xfff9ef,sole=0xd5c8bb,ink=0x18141a;
const root=group(scene),body=group(root,0,1.93),neck=group(body,0,1.49),head=group(neck,0,.777);
head.scale.set(.862,.924,.896);
const contours=[[-.95,.215,.295,.16],[-.883,.402,.452,.148],[-.739,.653,.57,.11],[-.627,.755,.641,.088],[-.34,.834,.764,.039],[-.142,.865,.805,.014],[.09,.88,.82],[.52,.859,.76],[.8,.58,.54],[.94,.2,.2]];
let face=loft(head,skin,contours,40,.86);
face.material=face.material.clone();
face.material.onBeforeCompile=shader=>{
shader.vertexShader='varying vec3 vFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=position;');
shader.fragmentShader='varying vec3 vFace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
float cheek=length((vec2(abs(vFace.x),vFace.y)-vec2(.54,-.298))*vec2(4.,7.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.211,.125),.46*(1.-smoothstep(.1,1.,cheek))*step(.3,vFace.z));
`);
};
// The beard is a separate tapered shell following the cheekbones.
function surface(y,t,pad){
 let j=1;while(j<contours.length-1&&contours[j][0]<y)j++;
 let lo=contours[j-1],hi=contours[j],u=Math.max(0,(y-lo[0])/(hi[0]-lo[0]));
 const at=k=>(lo[k]||0)+u*((hi[k]||0)-(lo[k]||0)),pow=v=>Math.sign(v)*Math.abs(v)**.86;
 return [(at(1)+pad)*pow(sin(t)),y,at(3)+(at(2)+pad)*pow(cos(t))]
}
function interp(tab,t){
 for(let i=1;i<tab.length;i++)if(t<=tab[i][0]){
 const [x,y]=tab[i-1],[X,Y]=tab[i];return y+(Y-y)*(t-x)/(X-x)
 }return tab.at(-1)[1]
}
{
 let pts=[],idx=[],N=112;
 let edge=[[0,-.706],[.124,-.73],[.205,-.706],[.273,-.622],[.318,-.559],[.42,-.553],[.68,-.511],[.927,-.399],[1.13,-.268],[1.25,-.073],[1.375,-.057],[1.47,-.411],[1.62,-.649],[1.89,-.786],[2.22,-.881],[PI,-.905]];
 for(let j=0;j<15;j++)for(let i=0;i<=N;i++){
 let t=2*PI*(i/N-.5),q=Math.abs(t),top=interp(edge,q),rear=Math.max(0,Math.min(1,(q-1.38)/.89)),scale=1-rear*.95;
 let ys=[-.972,-.954,-.897,-.842,-.778,...Array.from({length:8},(_,m)=>-.778+(top+.778)*(m+1)/9),top,top-.007];
 let y=ys[j],p=surface(y,t,[.006,.041,.046,.045,.042,.04,.04,.04,.038,.036,.033,.031,.029,.018,-.014][j]*scale);
 if(j===0){p[0]*=.05;p[2]=.16+(p[2]-.16)*.05}
 if(j<3)p[1]+=rear*.041;
 if(q>1.62){
 let fade=Math.min(1,(q-1.62)/.5);
 p[0]*=1-.29*fade;p[2]=.16+(p[2]-.16)*(1-.5*fade);p[1]+=.091*fade;
 }
 let k=pts.length/3;pts.push(...p);if(i&&j)idx.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
 }
 const jaw=geo(head,0x412e2b,pts,idx);
}
oval(head,0x47302d,0,-.695,.714,.055,.034,.026,10);
const eyes=[];
for(let s of [-1,1]){
 oval(head,skin,s*.879,-.19,0,.2,.25,.145);
 oval(head,skin2,s*.963,-.19,.108,.087,.136,.04);
 let e=group(head,s*.341,-.137,.781);eyes.push(e);e.rotation.y=s*.21;
 oval(e,ink,0,0,0,.092,.163,.042,12);
 oval(e,white,-.024,.065,.04,.026,.031,.012,8);
 let brow=group(head,s*.36,.133+(s<0?.044:0),.79);brow.rotation.y=s*.33;brow.rotation.z=s<0?.128:-.067;
 loft(brow,hair,[[-.054,.155,.03],[.025,.192,.042],[.087,.107,.029,0,-s*.036]],9,.5);
 for(let j=0;j<3;j++)line(head,0xc5755a,.007,[s*(.469+j*.044),-.306,.718-j*.025],[s*(.493+j*.044),-.265,.713-j*.025]);
}
oval(head,skin,-.005,-.294,.81,.087,.069,.078,8);
for(let s of [-1,1]){
 let st=oval(head,0x352425,.125*s,-.445,.784,.142,.042,.032,14);st.rotation.z=-s*.265;st.rotation.y=s*.19;
 line(head,0x382628,.021,[.201*s,-.46,.762],[.254*s,-.501,.743],[.288*s,-.559,.717]);
}
let grin=group(head,.015,-.543,.766);grin.rotation.z=.116;grin.rotation.x=.29;
function smileBand(color,w,top,bottom,z){
 let a=[],f=[];
 for(let i=0;i<=16;i++){
 let x=i/8-1,k=i*2;
 for(let y of [top,bottom])a.push(w*x,y+(.058-y)*x*x,z-.016*x*x);
 if(i)f.push(k-2,k-1,k,k,k-1,k+1)
 }
 geo(grin,color,a,f)
}
smileBand(0x562729,.201,.012,-.109,.019);
smileBand(white,.173,-.001,-.05,.023);
oval(grin,0xe68e7e,.004,-.084,.022,.069,.016,.007,12);
// Contoured hairline with an offset part, tapered temples and nape.
{
 const n=64,pts=[],idx=[];
 for(let j=0;j<=13;j++)for(let i=0;i<=n;i++){
 let t=(i/n-.5)*2*PI,q=Math.abs(t);
 let base=interp([[0,.533],[.43,.58],[.735,.487],[.93,.322],[1.08,.169],[1.202,-.118],[1.37,-.133],[1.441,.03],[1.71,.047],[1.885,-.178],[2.15,-.481],[2.6,-.751],[PI,-.785]],q);
 let pt;
 if(j<6){
 let y=base+(.607-base)*[0,.032,.14,.39,.72,1][j];
 pt=surface(y,t,[-.018,.031,.058,.074,.111,.174][j]);pt[2]-=.036*j/5;
 }else{
 let [y,w,d,z]=[[.742,.853,.786,-.08],[.856,.785,.686,-.084],[.96,.659,.586,-.088],[1.037,.537,.489,-.087],[1.096,.405,.373,-.074],[1.133,.257,.237,-.065],[1.15,.124,.11,-.056],[1.156,0,0,-.056]][j-6];
 pt=[w*sin(t),y,d*cos(t)+z]
 }
 let k=pts.length/3;pts.push(...pt);if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 geo(head,0x211c21,pts,idx)
}
// Broad swept locks, each with a curved crest, fluted surface and tapered tip.
function sweep(c,width,depth,pts,axis=[0,0,1]){
 let curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),a=[],f=[],N=18;
 for(let j=0;j<=22;j++){
 let t=j/22,center=curve.getPoint(t),dir=curve.getTangent(t),across=new V().crossVectors(new V(...axis),dir).normalize(),out=new V().crossVectors(dir,across);
 let radius=.006+Math.pow(sin(PI*t),.63)*(1.23-.57*t);
 for(let i=0;i<=N;i++){
 let angle=(i/N-.5)*2*PI,k=a.length/3;
 let ridge=1+.039*cos(6*angle+.75*t)+.016*sin(9*angle);
 a.push(...center.clone().addScaledVector(across,sin(angle)*radius*width).addScaledVector(out,cos(angle)*radius*depth*ridge).toArray());
 if(i&&j)f.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
 }}
 let lock=geo(head,c,a,f);lock.material.roughness=.86
}
sweep(0x282129,.24,.164,[[-.653,.63,.378],[-.501,.954,.324],[-.097,1.125,.252],[.407,1.026,.217],[.795,.727,.094],[.908,.462,-.109]]);
sweep(0x332a30,.178,.152,[[-.565,.683,.413],[-.342,1.014,.493],[.132,1.062,.469],[.591,.838,.409],[.861,.485,.263],[.928,.313,.013]]);
sweep(0x251f27,.219,.151,[[-.532,.581,.566],[-.314,.869,.698],[.082,.927,.683],[.599,.721,.546],[.855,.463,.291],[.951,.422,.003]]);
sweep(0x30272c,.163,.116,[[-.512,.567,.592],[-.287,.758,.817],[.137,.724,.849],[.571,.548,.68],[.799,.561,.391]]);
sweep(0x251e24,.117,.094,[[-.46,.618,.696],[-.272,.671,.832],[.027,.559,.879],[.327,.465,.797],[.577,.464,.634]]);
sweep(0x33292c,.062,.052,[[-.392,.654,.704],[-.254,.581,.811],[-.071,.471,.847],[.126,.446,.823]]);
sweep(0x292227,.156,.125,[[-.453,.646,.575],[-.587,.759,.558],[-.77,.666,.448],[-.884,.43,.243],[-.966,.248,-.026]]);
sweep(0x342a2e,.098,.082,[[-.455,.629,.617],[-.587,.648,.645],[-.759,.513,.544],[-.894,.376,.316]]);
for(let s of [-1,1]){
 sweep(0x271f24,.114,.085,[[s*.657,.617,.376],[s*.847,.478,.297],[s*.932,.287,.101],[s*.944,.164,-.159],[s*.829,-.05,-.445]],[s,0,.34]);
 sweep(0x211a20,.087,.069,[[s*.796,.402,.384],[s*.864,.25,.317],[s*.86,.081,.294],[s*.831,-.156,.272]],[s,0,.25]);
}
// Follow the crown back into the short sides.
for(let s of [-1,1]){
 sweep(0x262027,.108,.065,[[s*.707,.718,.061],[s*.901,.532,-.041],[s*.918,.376,-.317],[s*.77,.228,-.598],[s*.575,.165,-.714]],[s,0,-.36]);
 sweep(0x29232a,.099,.047,[[s*.36,1.029,-.213],[s*.647,.864,-.355],[s*.792,.67,-.47],[s*.757,.469,-.6],[s*.591,.317,-.739]],[s,.42,-.56]);
}
loft(body,skin,[[1.085,.21,.22],[1.54,.233,.23]]);
// Continuous fabric panels. Closed rings share vertices around the back seam.
function cloth(p,c,rows,n,power,cut=0,part='',sign=1){
 const a=[],f=[],N=48,stride=cut?N+1:N,steps=(rows.length-1)*5;
 const sp=v=>Math.sign(v)*Math.abs(v)**power;
 const bell=x=>Math.exp(-x*x);
 for(let j=0;j<=steps;j++){
  const k=Math.min(rows.length-2,Math.floor(j/5)),u=j/5-k;
  function sample(m){
   const val=i=>rows[Math.max(0,Math.min(rows.length-1,i))][m]||0;
   let A=val(k),B=val(k+1),d=(B-val(k-1))*.42,e=(val(k+2)-A)*.42;
   return A+(B-A)*u*u*(3-2*u)+u*(1-u)*((1-u)*d-u*e)
  }
  let y=sample(0),rx=sample(1),rz=sample(2),z=sample(3),x=sample(4);
  let envelope=sin(PI*j/steps);
  for(let i=0;i<stride;i++){
   let t=cut+(2*PI-2*cut)*i/N,s=sin(t),b=cos(t),dy=0,fold=0;
   if(part==='leg'){
    let v=y+(sign>0?1.15:1.19);
    dy=envelope*(.078*s*sign*cos(5*y)+.032*sin(2*t+4*y));
    fold=.014*sin(5*t+1.7*y)*envelope-.024*bell((v+.065*s*sign)/.047)
      +.018*bell((v+.086-.045*s*sign)/.059)+.012*sin(t*8+.5)*bell((v+.23)/.105);
   }else if(part==='sleeve'){
    dy=envelope*(.039*s*sign+.024*cos(2*t+7*y));
    fold=envelope*(.021*cos(6*t+4*y)+.009*sin(3*t-5*y)-.024*bell((y+.19+.115*s*sign)/.049));
   }else if(part==='jacket'){
    fold=envelope*(.017*sin(t*7+y*1.8)+.012*cos(5*t-3*y))*(1-.7*Math.max(0,b));
    dy=envelope*(.032*cos(t*3+3*y)+.018*sin(2*t));
   }else if(part==='tee')fold=.011*envelope*sin(t*9+1.9*y);
   a.push(x+(rx+fold)*sp(s),y+dy,z+(rz+fold)*sp(b));
   if(j&&i<N){
    let q=j*stride+i,r=q+1-(i===N-1&&!cut?N:0);
    f.push(q-stride,r-stride,r,q-stride,r,q);
   }
  }
 }
 if(!cut)for(let end of [0,steps]){
  const base=a.length/3;
  for(let i=0;i<N;i++){let q=(end*N+i)*3;a.push(a[q],a[q+1],a[q+2])}
  for(let i=1;i<N-1;i++)end?f.push(base,base+i,base+i+1):f.push(base,base+i+1,base+i);
 }
 let m=geo(p,c,a,f);
 if(c===white)m.material=m.material.clone();
 m.material.flatShading=false;if(m.material.isMeshStandardMaterial)m.material.roughness=.85;
 return m
}
// Folded collar and lapel cut from gently convex panels with rolled edges.
function panel(p,c,points){
 const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)),true,'catmullrom',.18);
 const center=path.getPoints(40).reduce((v,q)=>v.add(q),new V()).multiplyScalar(1/41);
 const a=[],f=[],n=48;
 for(let [scale,dz] of [[1,-.025],[1,0],[.94,.012],[.72,.024],[.38,.032],[.001,.035]]){
  const base=a.length/3;
  for(let i=0;i<n;i++){
   const v=center.clone().lerp(path.getPoint(i/n),scale);
   a.push(v.x,v.y,v.z+dz);
   if(base){let q=base+i,r=base+(i+1)%n;f.push(q-n,r-n,r,q-n,r,q)}
  }
 }
 weave(geo(p,c,a,f));
}


cloth(body,white,[[-.036,.486,.335],[.08,.517,.35],[.804,.482,.345],[1.137,.49,.32],[1.28,.242,.245]],20,.84,0,'tee');
// Cotton twill: diffuse light only, with a fine, mipmapped diagonal weave.
const twill=new Uint8Array(256*256*4);
let seed=331;
for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 const v=Math.min(255,225+16*cos((x+y)*PI/4)+8*cos(y*PI/2)+30*(seed/4294967296-.5));
 twill.set([v,v,v,255],4*(y*256+x))
}
const fabricMap=new T.DataTexture(twill,256,256);
fabricMap.wrapS=fabricMap.wrapT=T.RepeatWrapping;
fabricMap.generateMipmaps=true;fabricMap.minFilter=T.LinearMipmapLinearFilter;fabricMap.magFilter=T.LinearFilter;fabricMap.needsUpdate=true;
const pocketColor=0x38394b,thread=0x545366;
for(const tone of [coat,trim,pocketColor,thread]){
 const fabric=new T.MeshLambertMaterial({color:tone,side:T.DoubleSide});
 if(tone!==thread)fabric.map=fabricMap;
 mat.set(tone,fabric);
}
function weave(m){
 const g=m.geometry,pos=g.attributes.position,uv=[];
 for(let i=0;i<pos.count;i++)uv.push((pos.getX(i)+pos.getZ(i)*.56)*1.22,(pos.getY(i)-pos.getZ(i)*.41)*1.22);
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return m
}
// A drop-shoulder overshirt, open at the waist to clear the buckle.
function fabricPatch(parent,tone,point,n=24,m=12){
 const a=[],idx=[],uv=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const k=a.length/3;a.push(...point(i/n,j/m));
  if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
 }
 return weave(geo(parent,tone,a,idx))
}
function jacketPoint(t,h,offset=0){
 const s=sin(t),b=cos(t),front=Math.max(0,b);
 const cap=Math.max(0,(h-.785)/.215),ease=cap*cap;
 const drape=(.024*cos(9*t+1.8*h)+.015*sin(6*t-h*3)+.011*sin(14*t+h*4))*(1-ease);
 const w=.847-.05*h+.028*cos(2*PI*h)-.506*ease;
 const d=.543-.051*h-.214*ease;
 const hem=-.196+.23*Math.pow(front,5)+.023*sin(4*t);
 const fold=.014*sin(5*t+h*4)*sin(PI*h);
 return [(w+drape+offset)*s,hem+(1.316-hem)*h+fold,(d+drape+offset)*b]
}
const edge=h=>.425-.084*sin(PI*h)+.095*h**5;
const J=(s,u,v,d=0)=>jacketPoint(s*(edge(v)+u),v,d);
fabricPatch(body,coat,(u,v)=>jacketPoint(edge(v)+u*(2*PI-2*edge(v)),v),104,40);
fabricPatch(body,pocketColor,(u,v)=>{let h=.048*v;return jacketPoint(edge(h)+u*(2*PI-2*edge(h)),h,.006)},100,3);
line(body,thread,.006,...Array.from({length:25},(_,i)=>jacketPoint(2.09+i*.0875,.739,.017)));
line(body,0xd5c4b4,.022,[-.245,1.23,.175],[0,1.121,.327],[.245,1.23,.175]);
for(let s of [-1,1]){
 let flip=(...p)=>p.map(([x,y,z])=>[s*x,y,z]);
 fabricPatch(body,pocketColor,(u,v)=>J(s,.097*u,v,.009+.008*sin(PI*u)),6,38);
 line(body,trim,.005,...Array.from({length:10},(_,i)=>J(s,.088,i*.097,.023)));
 // Patch pockets with a folded top edge and stitched sides.
 const patch=(u,v,extra=0)=>J(s,.151+.455*u,.456+v*.244+.012*(2*u-1)**4*(1-v),.013+.026*sin(PI*u)*sin(PI*v)+extra);
 fabricPatch(body,pocketColor,patch,16,12);
 fabricPatch(body,trim,(u,v)=>patch(u,.845+.155*v,.009),16,3);
 for(let a of [.043,.957])line(body,thread,.004,...[.04,.3,.6,.87].map(v=>patch(a,v,.006)));
 line(body,thread,.004,...[.04,.33,.66,.96].map(u=>patch(u,.043,.006)));
 for(let h of [.135,.352,.569,.786]){
  const [x,y,z]=J(s,.048,h,.029);
  if(s<0){
   oval(body,0x212b29,x,y,z,.029,.029,.012,16);
   oval(body,0xd6c6a7,x,y,z+.01,.02,.02,.007,12)
  }else line(body,trim,.007,[x,y-.024,z],[x,y,z],[x,y+.024,z]);
 }
 panel(body,trim,flip([.136,1.245,.34],[.282,1.358,.21],[.563,1.17,.44],[.518,.951,.505],[.265,1.092,.516]));
 line(body,thread,.006,...flip([.274,1.106,.533],[.401,1.028,.543],[.508,.97,.522]));

 let leg=group(root,s*.304,1.971);leg.rotation.z=s*.102;
 cloth(leg,pants,s>0?[[-1.615,.238,.24],[-1.492,.263,.272],[-1.384,.371,.342,0,.037],[-1.231,.392,.361,.002,.01],[-1.148,.326,.32,.019,-.021],[-1.044,.35,.345,.035],[-.85,.332,.312,.032],[-.775,.356,.345,.017,.011],[-.594,.328,.347],[-.252,.354,.37],[.018,.325,.323]]:[[-1.615,.238,.24],[-1.502,.265,.279],[-1.437,.363,.352,0,s*.019],[-1.305,.397,.371,0,s*.026],[-1.183,.343,.33,.01],[-1.013,.36,.352,.021],[-.773,.324,.305,.028],[-.682,.35,.351,.019],[-.56,.327,.343],[-.28,.352,.371],[.018,.325,.323]],12,.68,0,'leg',s);
 cloth(leg,0x1c1b28,[[-1.583,.257,.26],[-1.48,.287,.283]],14,.67);
 let pocket=group(leg,s*.325,-.728,.248);pocket.rotation.y=s*.83;
 if(s>0){pocket.position.y-=.106;pocket.rotation.z=-.094;pocket.scale.set(.93,.85,1)}
 else {pocket.rotation.z=.046;pocket.position.y+=.031}
 cloth(pocket,0x302f3e,[[-.198,.128,.035],[-.167,.166,.063],[-.097,.18,.07],[.14,.177,.064],[.177,.16,.052]],10,.53);
 cloth(pocket,0x393745,[[.049,.153,.063],[.067,.181,.087],[.15,.185,.082],[.181,.168,.066]],10,.5);
 oval(pocket,ink,0,.112,.086,.031,.031,.014);
 let shoe=group(root,s*.463,0,.078);shoe.rotation.y=s*.19;shoe.scale.set(1.163,1.143,1.17);
 loft(shoe,sole,[[.012,.272,.432,.068],[.045,.304,.479,.072],[.15,.302,.478,.073]],16,.58);
 loft(shoe,white,[[.069,.305,.481,.072],[.157,.304,.481,.073]],16,.58);
 loft(shoe,0xdfd3c2,[[.158,.296,.471,.073],[.241,.282,.442,.059],[.287,.268,.398,.034],[.375,.226,.273,-.064],[.438,.212,.234,-.073]],16,.69);
 loft(shoe,white,[[.153,.285,.196,.329],[.235,.266,.172,.32],[.279,.221,.128,.294]],16,.7);
 oval(shoe,0x635e60,0,.345,.228,.148,.056,.169).rotation.x=.54;
 for(let i=0;i<3;i++)line(shoe,white,.022,[-.133,.318+i*.035,.343-i*.066],[0,.348+i*.035,.362-i*.066],[.133,.318+i*.035,.343-i*.066]);
}
const arms=[];
for(let s of [-1,1]){
 let up=group(body,s*.562,1.05,0),lo=group(up,0,-.58,0),hand=group(lo,0,-.519,0);
 arms.push({up,lo,hand,s});hand.scale.setScalar(1.085);
 // Loose upper sleeve and gathered fabric above a narrow turned cuff.
 weave(cloth(up,coat,[[-.676,.239,.235],[-.565,.295,.295],[-.427,.303,.307],[-.313,.326,.329],[-.189,.351,.337],[-.089,.36,.345],[.041,.313,.314],[.154,.218,.229],[.202,.108,.11]],12,.83,0,'sleeve',s));
 weave(oval(lo,coat,0,0,0,.288,.272,.282,32));
 weave(cloth(lo,coat,[[-.409,.176,.175],[-.366,.243,.237],[-.30,.283,.28],[-.226,.286,.293],[-.142,.265,.274],[-.074,.291,.294],[.012,.269,.257]],12,.87,0,'sleeve',s));
 weave(cloth(lo,pocketColor,[[-.52,.163,.162],[-.5,.188,.177],[-.385,.204,.199],[-.362,.19,.187]],14,1));
 weave(cloth(lo,trim,[[-.519,.174,.169],[-.499,.191,.18]],14,1));
 oval(lo,0xd5c5ab,s*.131,-.435,.145,.021,.022,.012);
 
// Broad palm, three graphic fingers and an opposed thumb
 loft(hand,skin,[[-.314,.158,.055],[-.254,.193,.088],[-.144,.183,.106],[-.048,.119,.091],[.04,.127,.109]],12,.69);
 for(let i=0;i<3;i++){
 let finger=group(hand,s*(i-1)*.124,-.249,.004);
 finger.rotation.z=s*(i-1)*.215;
 finger.rotation.x=.055+i*.059;
 let h=[.218,.278,.254][i];
 loft(finger,skin,[[-h,.036,.036],[-h+.027,.056,.055],[-h+.101,.062,.063],[0,.066,.07]],9,.74)
 }
 let thumb=group(hand,s*.126,-.112,.038);thumb.rotation.z=s*.84;
 loft(thumb,skin,[[-.234,.029,.036],[-.211,.056,.057],[-.114,.069,.069],[0,.078,.066]],9,.74);
}
// Leather utility belt with an plain enamel shield and one clip-on puzzle.
const belt=group(root,0,1.826,0), brass=0xd9ab5e, glint=0xffdc92, leather=0x30232a, deep=0x18151e;
belt.rotation.z=-.031;
loft(belt,deep,[[-.12,.694,.439],[-.09,.728,.463],[.092,.735,.466],[.117,.706,.436]],36,.78);
loft(belt,leather,[[-.082,.731,.469],[.08,.738,.474]],36,.78);
function block(parent,color,x,y,z,a,b,c){
 return mesh(parent,new T.BoxGeometry(a,b,c),color,x,y,z)
}
function hoop(parent,color,x,y,z,r,wire){
 return mesh(parent,new T.TorusGeometry(r,wire,7,22),color,x,y,z)
}
function badgePlate(parent,color,z,scale){
 const shape=new T.Shape();
 shape.moveTo(-.151,.111);shape.lineTo(0,.155);shape.lineTo(.151,.111);
 shape.lineTo(.139,-.021);shape.quadraticCurveTo(.134,-.099,0,-.161);
 shape.quadraticCurveTo(-.134,-.099,-.139,-.021);shape.closePath();
 const m=mesh(parent,new T.ExtrudeGeometry(shape,{depth:.017,bevelSize:.009,bevelThickness:.008,bevelSegments:2,curveSegments:5}),color,0,0,z);
 m.scale.set(scale,scale,1)
}
const shield=group(belt,0,.003,.49);
badgePlate(shield,brass,0,1.04);badgePlate(shield,0x192538,.025,.86);
for(let s of [-1,1]){
 for(let i=0;i<2;i++){
 const keeper=group(belt,s*(i?.677:.215),0,i?.229:.468);keeper.rotation.y=s*(i?.91:.174);
 block(keeper,deep,0,0,0,.081,.242,.049);
 oval(keeper,brass,0,.047,.028,.016,.016,.009,8)
 }
}
const charms=[],collection=[];
const hangingScale=.6;
function charm(x,z,length,side,n,rot,colors,base,accent){
 const tab=group(belt,x,0,z);tab.rotation.y=x*.72;
 block(tab,0x211a22,0,.002,0,.095,.222,.051);
 oval(tab,brass,0,.049,.031,.023,.023,.014,10);
 hoop(tab,brass,0,-.094,.038,.05,.013);
 let chain=group(tab,0,-.119,.055);
 charms.push(chain);
 const links=Math.round(length/.052);
 for(let i=0;i<links;i++){
 let ring=hoop(chain,i%2?brass:glint,0,-i*length/links-.023,.018+i*.013,.031,.009);
 ring.scale.y=1.29;ring.rotation.y=i%2?1.08:.15
 }
 let gem=group(chain,0,-length,.018+links*.013);
 gem.rotation.set(.29,rot,x<0?.185:-.17,'ZXY');
 let tile=group(gem,0,-side*.59*hangingScale,0);
 tile.scale.setScalar(hangingScale);
 collection.push({tile,gem,side,n,home:tile.position.clone(),index:collection.length});
 hoop(tile,brass,0,side*.55,0,.026,.008);
 block(tile,base,0,0,0,side,side,side);
 // Six fully tiled faces share one geometry, including the small corner chamfers.
 const points=[],rgb=[],tri=[],step=side/n,r=step*.427,k=r*.22;
 const outline=[[-r+k,-r],[r-k,-r],[r,-r+k],[r,r-k],[r-k,r],[-r+k,r],[-r,r-k],[-r,-r+k]];
 for(let face=0;face<6;face++){
 let q=new T.Quaternion().setFromEuler(new T.Euler(face===1?-PI/2:face===4?PI/2:0,[0,0,PI/2,-PI/2,0,PI][face],0));
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
 let start=points.length/3,color=new T.Color(colors[face]);
 for(const [dx,dy] of outline){
 let v=new V((a-(n-1)/2)*step+dx,(b-(n-1)/2)*step+dy,side*.5+.0016).applyQuaternion(q);
 points.push(...v.toArray());rgb.push(color.r,color.g,color.b)
 }
 for(let j=1;j<7;j++)tri.push(start,start+j,start+j+1)
 }}
 let tiles=geo(tile,white,points,tri);tiles.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 tiles.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.39});
}
charm(.262,.467,.19,.188,2,-.56,[0xf28aaf,0xffedb9,0x36c8b5,0xa183ed,0x6594ee,0xff7646],0x361f38,glint);
mat.get(brass).metalness=.24;mat.get(brass).roughness=.38;
// Soft contact shadows
// Build the same radial shadow directly in memory. No cross-canvas upload.
const shade=new Uint8Array(128*128*4);
for(let j=0;j<128;j++)for(let i=0;i<128;i++){
 const radius=Math.hypot(i-63.5,j-63.5)/64;
 const alpha=radius<.5 ? 255-302*radius : Math.max(0,208*(1-radius));
 shade.set([48,33,59,alpha],4*(j*128+i));
}
const tex=new T.DataTexture(shade,128,128);
tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
tex.generateMipmaps=true;tex.needsUpdate=true;
for(let s of [-1,0,1]){let sh=add(scene,new T.Mesh(new T.PlaneGeometry(s?1.1:3.7,s?1.6:2.5),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:s?.32:.18,depthWrite:false})),s*.463,0,.108);sh.rotation.x=-PI/2}
// A depth-aware ink pass keeps facial details clean at small sizes.
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:0});
const post=new T.Scene(),orth=new T.OrthographicCamera(-1,1,1,-1,0,1);
let inkPass=new T.ShaderMaterial({
 uniforms:{isolate:{value:0},pic:{value:target.texture},dep:{value:target.depthTexture},stepPx:{value:new T.Vector2()}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v; uniform float isolate; uniform sampler2D pic,dep; uniform vec2 stepPx;
 void main(){
 vec4 c=texture2D(pic,v);
 float d=texture2D(dep,v).r, edge=0., occ=0.;
 for(int i=0;i<8;i++){
 float theta=float(i)*.785398;
 vec2 dir=stepPx*vec2(cos(theta),sin(theta));
 float dd=(d-texture2D(dep,v+dir).r)*59.9;
 edge+=smoothstep(.115,.42,dd);
 float ao=(d-texture2D(dep,v+dir*4.).r)*59.9;
 occ+=smoothstep(.04,.25,ao)*(1.-smoothstep(.42,1.2,ao));
 }
 float a=min(1.,edge*.31)*(d>.96?.94:.59);
 vec3 rgb=c.rgb/max(.001,c.a);
 rgb*=1.-occ*.051;
 float alpha=c.a+(1.-c.a)*a;
 gl_FragColor=vec4(mix(rgb,vec3(.035,.014,.019),a),alpha);
 #include <colorspace_fragment>
 gl_FragColor.rgb*=alpha;
 if(d>.132)gl_FragColor*=1.-isolate;
 }`
});
add(post,new T.Mesh(new T.PlaneGeometry(2,2),inkPass));
let ready=false, direct=false;
function setReady(value){
 if(!value&&selected){
  returning=true;lift=0;liftPendant(0);
 }
 ready=value;
 document.body.classList.toggle('companion-ready',value);
 if(cubeButton)cubeButton.disabled=!value;
 canvas.tabIndex=value&&!inFooter?0:-1;
 useStill(!value);
}
// Probe the opaque centre of the model once at startup or after context recovery.
// A working WebGL context alone does not guarantee that the ink pass drew pixels.
function painted(){
 const gl=r.getContext();
 const pixel=new Uint8Array(4);
 gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 return pixel[3]>0;
}
function draw(){
 const w=canvas.width,h=canvas.height;
 if(w!==target.width||h!==target.height){target.setSize(w,h);inkPass.uniforms.stepPx.value.set(1.04*r.getPixelRatio()/w,1.04*r.getPixelRatio()/h)}
 if(!direct){
  r.setRenderTarget(target);r.render(scene,cam);r.setRenderTarget(null);r.render(post,orth);
  if(!ready&&!painted())direct=true;
 }
 if(direct){
  // Keep the animated mesh and cube interaction if the depth pass is unsupported.
  root.visible=inkPass.uniforms.isolate.value<.5;
  r.render(scene,cam);
  if(!ready&&!painted()){setReady(false);return false}
 }
 if(!ready)setReady(true);
 return true;
}

[coat,trim,0x38394b,0x545366].forEach((c,i)=>mat.get(c).color.setHex([0x485d4c,0x667c61,0x586f58,0x8a9d77][i]));
let restoreFocus, yaw=0,pitch=.06,zoom=1,drag=null,time=paused?4.2:.4,last=performance.now(),px=0,py=0,detail=false;
host.hidden=false;
function layout(){let w=canvas.clientWidth,h=canvas.clientHeight;r.setSize(w,h,false);cam.left=-3.04*w/h;cam.right=-cam.left;cam.top=3.04;cam.bottom=-3.04;cam.updateProjectionMatrix()}
layout();
function wave(){if(paused)return;time=0}
let targetX=0,targetY=0,lookX=0,lookY=0;
function follow(e){
 if(!inFooter||paused)return;
 const box=canvas.getBoundingClientRect();
 targetX=clamp((e.clientX-box.left-box.width*.5)/(innerWidth*.48),-1,1);
 targetY=clamp((e.clientY-box.top-box.height*.39)/(innerHeight*.41),-1,1);
}
function release(){targetX=targetY=0}
listen(window,'pointermove',follow,{passive:true});
listen(window,'pointerdown',follow,{passive:true});
listen(document.documentElement,'pointerleave',release);
listen(window,'blur',release);
listen(window,'pointercancel',release);
listen(window,'pointerup',e=>{if(e.pointerType==='touch')release()});
function spin(){}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
canvas.onpointerdown=e=>{if(inFooter){drag=null;return}if(drag)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId,e.clientX,e.clientY,pickSafe(e)];if(!selected)px=py=0};
function pickSafe(e){return selected?null:pick(e)}
canvas.onpointermove=e=>{if(inFooter){drag=null;return}
 if(drag&&drag[4]!==e.pointerId)return;
 if(drag){
 if(selected){rotate((e.clientX-drag[5])*.012,(e.clientY-drag[6])*.012);drag[5]=e.clientX;drag[6]=e.clientY;return}
 if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)return;
 drag[7]=null;spin(false);yaw=drag[2]-(e.clientX-drag[0])*.011;pitch=clamp(drag[3]+(e.clientY-drag[1])*.008,-.33,1.15)}
 else if(!selected&&e.pointerType==='mouse'){canvas.style.cursor=pick(e)?'pointer':'grab';px=e.offsetX/canvas.clientWidth-.5;py=e.offsetY/canvas.clientHeight-.5}};
canvas.onpointerleave=()=>px=py=0;
canvas.onpointerup=e=>{if(inFooter){drag=null;return}if(!drag||e.pointerId!==drag[4])return;const d=drag;drag=null;if(!selected&&Math.hypot(e.clientX-d[0],e.clientY-d[1])<5){if(d[7])inspect(d[7]);else wave()}};
canvas.onpointercancel=()=>drag=null;
canvas.onwheel=e=>{if(!selected)return;e.preventDefault();if(selected){size=clamp(size*Math.exp(-e.deltaY*.001),.55,1.18);return}zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.66,2.2)};
canvas.onkeydown=e=>{if(inFooter)return;if(selected){if(e.key.startsWith('Arrow')){e.preventDefault();rotate(.2*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),.2*((e.key==='ArrowDown')-(e.key==='ArrowUp')))}return}if(e.key==='Enter')wave();if(e.key.startsWith('Arrow')){e.preventDefault();spin(false);yaw+=.16*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch=clamp(pitch+.1*((e.key==='ArrowUp')-(e.key==='ArrowDown')),-.33,1.15)}};
// Keep each pendant's original socket so the same mesh can return to its chain.

const reduced=matchMedia('(prefers-reduced-motion: reduce)'), ray=new T.Raycaster();
let selected=null, lift=0, returning=false, twist=new T.Quaternion(),size=1;
function pick(e){
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 ray.setFromCamera(new T.Vector2(x/rect.width*2-1,1-y/rect.height*2),cam);
 const hit=ray.intersectObject(root,true)[0];
 if(hit){
  for(let obj=hit.object;obj;obj=obj.parent){
   const item=collection.find(c=>c.tile===obj);
   if(item)return item;
  }
 }
 // Expand the touch target for tiny charms without picking through the body.
 let nearest=null,distance=e.pointerType==='touch'?23:15;
 for(const c of collection){
  const world=c.tile.getWorldPosition(new V()),screen=world.clone().project(cam);
  const gap=Math.hypot((screen.x+1)*rect.width*.5-x,(1-screen.y)*rect.height*.5-y);
  if(gap>=distance)continue;
  ray.setFromCamera(new T.Vector2(screen.x,screen.y),cam);
  if(ray.intersectObject(root,true)[0]?.object.parent===c.tile){nearest=c;distance=gap}
 }
 return nearest;
}
function inspect(c){
 if(selected||!ready)return;
 selected=c;returning=false;size=1;drag=null;canvas.style.cursor='grab';
 scene.attach(c.tile);
 twist.setFromEuler(new T.Euler(.38,-.57,-.06,'XYZ'));

 restoreFocus=document.activeElement;inspecting=true;
 $('inspectBar').hidden=false; $('paper').inert=true;rail.inert=true;
 document.body.classList.add('inspect');position();
 canvas.focus({preventScroll:true});
}
function putBack(){
 if(!selected)return;
 returning=true;drag=null;
}
function rotate(dx,dy){
 const axis=new V(dy,dx,0),len=axis.length();
 if(len)twist.premultiply(new T.Quaternion().setFromAxisAngle(axis.normalize(),len)).normalize()
}
$('back').onclick=putBack;
const cubeButton=document.querySelector('.puzzle');
if(cubeButton)cubeButton.onclick=()=>inspect(collection[0]);
listen(document,'keydown',e=>{
 if(e.key==='Escape')putBack();
 if(!document.querySelector('dialog[open]')&&!selected&&e.key==='1')inspect(collection[0])
});
function liftPendant(dt){
 const {tile,gem,side,home}=selected;
 lift=paused||reduced.matches?(returning?0:1):clamp(lift+dt*(returning?-3.4:2.8),0,1);
 const u=smooth(lift),goal=cam.localToWorld(new V(0,0,-4.9));
 const start=gem.localToWorld(home.clone());
 tile.position.lerpVectors(start,goal,u);
 const initial=gem.getWorldQuaternion(new T.Quaternion());
 tile.quaternion.copy(initial).slerp(cam.quaternion.clone().multiply(twist),u);
 const width=Math.min(cam.right,cam.top)*2/cam.zoom;
 tile.scale.setScalar(hangingScale+u*(width*.445*size/side-hangingScale));
 inkPass.uniforms.isolate.value=smooth((u-.36)/.64);
 if(returning&&lift===0){
  gem.add(tile);tile.position.copy(home);tile.quaternion.identity();tile.scale.setScalar(hangingScale);
  selected=null;returning=false;inspecting=false;$('inspectBar').hidden=true;$('paper').inert=false;rail.inert=false;document.body.classList.remove('inspect');position();
  (restoreFocus===cubeButton?cubeButton:canvas).focus({preventScroll:true});frame.lastKey=null;
 }
}
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
let animation;
function frame(now){
 if(now>0&&(document.hidden||(!selected&&now-last<30))){animation=requestAnimationFrame(frame);return}
 let dt=Math.max(0,Math.min(.1,(now-last)*.001));last=now;
 if(!paused&&!selected){time+=dt}
 if(!inFooter)release();
 if(inFooter)drag=null;
 const ease=1-Math.exp(-dt*9);
 lookX+=(targetX-lookX)*ease;lookY+=(targetY-lookY)*ease;
 lean*=Math.exp(-dt*5);
 let t=time%15,w=inFooter?0:smooth(t/.62)*smooth((3.42-t)/.7),b=sin(time*2.65),sweep=sin((t-.5)*9.6);
 if((!paused&&!selected)||now===0){
 body.position.y=1.93+.016*b+.038*w;
 body.rotation.z=(.094*lean-.008-.024*w+.012*sin(time*1.74))*(1-finale);
 body.rotation.y=.045*sin(time*1.65)-.075*w;
 neck.rotation.z=(-.059+.05*sin(time*1.85)-.046*w)*(1-.78*finale);
 neck.rotation.y=-.16*progress*(1-finale)+.083*sin(time*1.32)+.29*px*(1-finale)+.063*w+.42*lookX*finale;
 neck.rotation.x=.16*lean+.02+.042*sin(time*2.9)+.18*py*(1-finale)+.23*lookY*finale;
 let blink=.93*Math.exp(-1*(((time+.3)%3.67-2.95)/.087)**2);
 eyes[0].scale.y=1-blink;
 let wink=smooth((t-1.61)/.095)*smooth((2.045-t)/.12);
 eyes[1].scale.y=1-Math.max(blink,.88*wink);eyes[1].rotation.z=.21*wink;
 grin.scale.setScalar(1+.099*wink);
 charms.forEach(c=>{
 const i=1;
 c.rotation.z=.025*sin(time*2.6+i)+w*(.105+i*.018)*sin(time*6.15-i*.45);
 c.rotation.y=.11*sin(time*2.1+i*.93);
 c.rotation.x=-.11-.035*cos(time*3.15+i);
 });
 }
 // Keep the greeting at the top and relax the shoulders for the footer portrait.
 if(!selected){
 for(let {up,lo,hand,s} of arms){
 let a=s<0?w:0;
 up.rotation.z=s*(1.153-.84*finale+.041*b+(s>0?.066:.238)*w);
 up.rotation.x=-.126-.062*w;
 lo.rotation.z=s*(.027+a*(.935+.163*sweep));
 lo.rotation.x=-.18-.123*w;
 hand.rotation.z=s*(-.085+a*(.619+.316*sin((t-.59)*9.6)));
 hand.rotation.y=s*(1-a)*.612;
 hand.rotation.x=.145*(1-a);
 }}
 const closeup=1+finale*((innerWidth<=680?1.23:Math.min(2.16,1220/Math.min(795,innerWidth*1.04,world.offsetHeight*1.28)))-1);
 const center=2.69+3.04*(1-1/closeup),viewPitch=pitch*(1-finale)+.06*finale,angle=yaw*(1-finale)+(paused?0:.63*sin(PI*progress)+.12*progress)*(1-finale);
 cam.position.set(11*sin(angle)*cos(viewPitch),center+11*sin(viewPitch),11*cos(angle)*cos(viewPitch));cam.lookAt(0,center,0);cam.zoom=closeup*zoom*(detail?Math.min(4.1,cam.right/1.12,cam.top/.77):1);cam.updateProjectionMatrix();let key=[closeup,yaw,pitch,zoom,angle,detail,canvas.width,canvas.height].join();if(selected)liftPendant(dt);if(selected||!paused||key!==frame.lastKey||!ready){
  try {
   if(!draw())return;
  } catch(error) {
   setReady(false);
   console.warn("Using the still companion after a render failure.",error);
   return;
  }
 }
 frame.lastKey=key;
 animation=requestAnimationFrame(frame);
}
listen(canvas,'webglcontextlost',()=>{
 cancelAnimationFrame(animation);
 setReady(false);
});
listen(canvas,'webglcontextrestored',()=>{
 direct=false;root.visible=true;layout();position();frame(0);
});
dispose=()=>{
 cancelAnimationFrame(animation);
 for(const group of [scene,post])group.traverse(obj=>{
  obj.geometry?.dispose();
  obj.material?.map?.dispose();
  obj.material?.dispose();
 });
 target.dispose();
 r.dispose();
 r.forceContextLoss();
};
frame(0);
}).catch(error=>{
 console.warn("Using still companion",error);
 if(!signal.aborted)useStill(true);
});
return ()=>{
 controller.abort();
 dispose?.();
 document.body.classList.remove('companion-ready','companion-still','still','inspect');
};
}
