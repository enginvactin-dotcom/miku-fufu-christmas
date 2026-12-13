import * as T from './three.js';
// Distances are expressed in seated doll heights. Origin between the feet, +Z looks at the viewer.
const styles=[
 {key:'classic',name:'经典初音',ref:'01',caption:'青绿色双马尾、玫红耳机和标志性的 01 刺绣。',accent:'#1cacae',height:1},
 {key:'santa',name:'圣诞初音',ref:'01',caption:'经典款戴上金星软帽，坐在树尖上。',accent:'#d3384b',height:1.23},
 {key:'berry',name:'草莓甜心',ref:'11',caption:'红格子蝴蝶结、泡泡袖和一颗别在绿丝带上的草莓。',accent:'#d84051',height:1.02},
 {key:'snow',name:'雪未来 · 灯彩圣歌',ref:'06',caption:'冰蓝的发梢，藏青色蝴蝶结，刘海上绣着六瓣雪花。',accent:'#3676d4',height:1.02},
 {key:'sakura',name:'樱花初音',ref:'04',caption:'头上开了樱花，耳边还挂着两对圆圆的樱桃。',accent:'#d75084',height:1},
 {key:'cat',name:'招财猫初音',ref:'19',caption:'一对猫耳，两个弯弯的眼睛，红领结上藏着小金铃。',accent:'#dc4939',height:1.09},
 {key:'panda',name:'熊猫馒头',ref:'14',caption:'一黑一白的圆耳朵，细细的红丝绳缀在双马尾上。',accent:'#555682',height:1.04},
 {key:'sailor',name:'雪未来 · 海上船长',ref:'07',caption:'白色船长帽配深蓝外套，发尾各系一团白雪。',accent:'#5573a4',height:1.13},
 {key:'violet',name:'闪耀紫',ref:'12',caption:'白褶发箍、紫色领结和亮绿色腰带。还绣了个眨眼的表情。',accent:'#9063b4',height:1.04}
];
const TAU=Math.PI*2;
const dark='#602f32',milk='#fff9ec',ruby='#f33146',gold='#ffc458',blue='#213779';
const core={
 sea:'#28c4c4',nap:'#24babe',hem:'#13979f',turq:'#27cccc',tie:'#37e4d8',stitch:'#60f4ed',
 ivory:'#ffe4d5',shirt:'#d3d2db',collar:'#e9e9ed',foot:'#35cdc8',slate:'#333547',ear:'#3b354c',
 loop:'#36384c',ribbon:'#ff3675',pink:'#ff4082',eye:'#623331',rim:'#522637',smile:'#fb7992',
 red:'#d72f4a',shadow:'#28253f',dimple:'#33849d',lining:'#392b48',edge:'#a2ccd7',skin_seam:'#eda288'
};
const palettes={
 classic:{},
 santa:{sea:'#20c6c2',nap:'#12adac',loop:ruby,ribbon:milk,pink:ruby,ear:'#793044',shirt:'#d91d38',collar:milk,stitch:gold,slate:'#ce213d',foot:'#5c3646',turq:milk,hem:'#fff4dc',tie:'#fab143'},
 berry:{sea:'#33cfca',nap:'#2cc4c9',shirt:'#fff8ee',stitch:milk,slate:'#f03a46',turq:milk,hem:milk,foot:'#ec2135',tie:'#f4273d',collar:'#fcfffe'},
 snow:{sea:'#87d5ff',nap:'#72bffa',hem:'#588ad5',loop:blue,shirt:'#f4f9ff',slate:'#eef4ff',turq:gold,collar:'#ecf0ff',tie:blue,stitch:gold,foot:blue},
 sakura:{sea:'#ffbadc',nap:'#ffa7cd',hem:'#ed619e',turq:'#ff6ca6',tie:'#fa73a5',stitch:'#ff6a90',shirt:'#fff7ff',collar:'#fff8fe',slate:'#ec6494',foot:milk,ear:'#62374c',pink:'#ea3275'},
 cat:{sea:'#26c8c4',nap:'#12b9bc',hem:'#47babd',turq:gold,slate:'#ffefea',foot:ruby,shirt:'#fff5ef',collar:'#ffd5e0',stitch:'#eb6f9a',tie:ruby},
 panda:{sea:'#3ac7c6',nap:'#27b7bd',shirt:'#492f49',collar:'#ee8494',tie:'#f96375',slate:'#302c40',foot:'#26293f',hem:milk,stitch:'#fff5e1',turq:milk},
 sailor:{sea:'#b0d4ee',nap:'#9bc7e7',hem:'#769ac4',shirt:'#f4f7ff',collar:milk,slate:'#283456',foot:milk,turq:'#e5ecff',stitch:'#e34b54',tie:ruby},
 violet:{sea:'#32cecb',nap:'#18b8bd',shirt:'#a653b6',slate:'#704082',turq:milk,hem:'#784fac',foot:'#474368',collar:'#ebe4ff',tie:'#593574',stitch:'#fff2fc'}
};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substring(i,i+2),16)/255);
function createWardrobe(T,metadata,bytes){
 const bin=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const banks=metadata.levels.map(({list})=>list.map(({id,color,offset,nv,ni})=>{
  const pos=new Float32Array(nv*3),normal=new Float32Array(nv*3),tint=new Float32Array(nv*3),index=new Uint16Array(ni);
  let j=offset;
  for(let i=0;i<nv;i++){
   for(let k=0;k<3;k++){pos[3*i+k]=bin.getInt16(j,true)/31200;j+=2}
   for(let k=0;k<3;k++)normal[3*i+k]=bin.getInt8(j++)/127;
   for(let k=0;k<3;k++)tint[3*i+k]=bin.getUint8(j++)/255;
  }
  for(let i=0;i<ni;i++){index[i]=bin.getUint16(j,true);j+=2}
  return {id,color,pos,normal,tint,index};
 }));
 // Surface projection keeps embroidery attached to the curved fabric, including the cat's small smile.
 function surface(x,y,hair=false){
  let z=-10;
  for(const a of banks[1]){
   if(Array.isArray(hair)?!hair.includes(a.id):a.id!==0&&!(hair&&a.id>=13&&a.id<=18))continue;
   const p=a.pos,f=a.index;
   for(let i=0;i<f.length;i+=3){
    const i0=f[i]*3,i1=f[i+1]*3,i2=f[i+2]*3;
    const ax=p[i0],ay=p[i0+1],bx=p[i1],by=p[i1+1],cx=p[i2],cy=p[i2+1];
    if(x>Math.max(ax,bx,cx)||x<Math.min(ax,bx,cx)||y>Math.max(ay,by,cy)||y<Math.min(ay,by,cy))continue;
    const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(Math.abs(d)<1e-10)continue;
    const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d;
    if(u>=0&&v>=0&&1-u-v>=0)z=Math.max(z,p[i0+2]*u+p[i1+2]*v+p[i2+2]*(1-u-v));
   }
  }
  return z<0?.13:z;
 }
 function make(which,high=false){
  const style=styles[which],key=style.key,c={...core,...palettes[key]};
  const P=[],N=[],C=[],F=[],D=[],I=[];
  function add(p,n,f,col,finish=0,tint=null){
   const base=P.length/3,sw=rgb(col);
   for(let j=0;j<p.length;j+=3){
    P.push(p[j],p[j+1],p[j+2]);N.push(n[j],n[j+1],n[j+2]);
    for(let k=0;k<3;k++)C.push(sw[k]*(tint?Math.pow(Math.max(.01,tint[j+k]),.57):1));
    F.push(finish);
    D.push(tint?Math.max(0,tint[j]-tint[j+1]):0);
   }
   for(const x of f)I.push(x+base);
  }
  const skip=new Set();
  if(!['classic','santa','sakura'].includes(key))for(const i of [18,19,20,21,23,24,25,45,46,47])skip.add(i);
  if(['cat','sailor','sakura','violet'].includes(key))for(const i of [10,11])skip.add(i);
  if(key==='cat')for(const i of [2,3,5,6,7,9])skip.add(i);
  if(key==='violet')for(const i of [6,7])skip.add(i);
  if(['sakura','santa'].includes(key))for(const i of [21,25])skip.add(i);
  if(['santa','panda','cat','sailor','violet'].includes(key))for(const i of [35,36])skip.add(i);
  for(const a of banks[+high]){
   const {id,color,pos,normal,tint,index}=a;
   if(skip.has(id))continue;
   let col=c[color],finish=0;
   if(color==='ivory')finish=id===0?1:6;
   if(color==='sea'||color==='nap')finish=2;
   if(['rim','eye','smile','red'].includes(color))finish=3;
   if(id===38||id===44){
    if(['berry','panda'].includes(key))col=milk;
    if(key==='cat')col=color==='slate'?'#fff5ee':'#fdadbf';
    if(key==='snow')col=color==='slate'?'#f0f7ff':blue;
   }
   if(key==='santa'){
    if([39,48].includes(id))col=color==='turq'?milk:'#543145';
    if(id===37||id===43)col='#f62643';
    if(id===18||id>=13&&id<18)col=color==='sea'?c.sea:'#119ba9';
   }
   if(key==='sakura'&&(id===21||id===25))continue;
   if(key==='berry'&&(id===39||id===48)&&color==='slate')col=milk;
   if(key==='panda'&&id===28)col=milk;
   if(key==='sailor'&&[37,43].includes(id))col='#273560';
   // Differing lengths and compression of the bag-shaped ponytails.
   let p=pos,n=normal;
   if([22,26].includes(id)&&key!=='classic'){
    p=pos.slice();n=normal.slice();
    const bend=({santa:.05,berry:.04,snow:-.06,sakura:-.09,cat:.085,panda:-.07,sailor:.04,violet:.06})[key]||0;
    for(let j=0;j<p.length;j+=3){
     const t=Math.max(0,1-p[j+1]/.83),sign=p[j]>0?1:-1;
     p[j]+=bend*t*sign;
     p[j+2]+=Math.abs(bend)*t*.85;
     if(key==='snow'||key==='violet')p[j+1]+=.009*Math.sin(t*22)*Math.sin(t*3.14);
    }
   }
   let clothTint=tint;
   if(id===0&&color==='ivory'&&skip.has(10)){
    // The GLB holds contact shading from the master's raised mouth and two eyes.
    // Undo just that old embroidery before adding a new expression.
    clothTint=tint.slice();
    for(let j=0;j<p.length;j+=3){
     const x=p[j],y=p[j+1];
     if(p[j+2]<.139)continue;
     const mouth=Math.abs(x)<.09&&Math.abs(y-.515)<.054;
     const eye=(key==='cat'||key==='violet'&&x>0)&&Math.abs(Math.abs(x)-.134)<.048&&Math.abs(y-.616)<.068;
     if(mouth||eye){
      const v=Math.max(.15,tint[j]);
      for(let k=0;k<3;k++)clothTint[j+k]=Math.min(1,tint[j+k]/v);
     }
    }
   }
   add(p,n,index,col,finish,clothTint);
  }
  const v=p=>new T.Vector3(...p),m=new T.Matrix4(),qr=new T.Quaternion();
  function put(geom,at,size,col,r=[0,0,0],finish=0){
   qr.setFromEuler(new T.Euler(...r,'ZXY'));m.compose(v(at),qr,v(size));geom.applyMatrix4(m);
   const {position,normal}=geom.attributes;
   add(position.array,normal.array,geom.index?geom.index.array:Array.from({length:position.count},(_,i)=>i),col,finish);
   geom.dispose();
  }
  function ball(at,size,col,r=[0,0,0],finish=0,detail=0){
   const u=(high?18:10)+(detail?high?14:6:0);
   put(new T.SphereGeometry(1,u,Math.floor(u*.67)),at,size,col,r,finish);
  }
  function line(points,r,col,finish=0,smooth=true){
   const curve=new T.CatmullRomCurve3(points.map(v));
   const geom=new T.TubeGeometry(curve,smooth?Math.max(6,(points.length-1)*(high?6:3)):points.length-1,r,high?8:5,false);
   put(geom,[0,0,0],[1,1,1],col,[0,0,0],finish);
  }
  function poly(pts,at,size,col,r=[0,0,0],finish=0,thick=.11){
   const s=new T.Shape(pts.map(a=>new T.Vector2(...a)));
   const g=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelSize:.065,bevelThickness:.06,bevelSegments:high?3:1,steps:1});
   put(g,at,[size,size,size],col,r,finish);
  }
  function star(at,r,co,rot=0){
   const pts=Array.from({length:10},(_,i)=>{let a=i*Math.PI/5,d=i%2?.48:1;return [Math.sin(a)*d,Math.cos(a)*d]});
   poly(pts,at,r,co,[0,0,rot],5,.21);
  }
  function bow(x,y,z,w,a,col,knot,tails=false,finish=0){
   const p=(u,b,d)=>[x+(u*Math.cos(a)-b*Math.sin(a))*w,y+(u*Math.sin(a)+b*Math.cos(a))*w,z+d*w];
   for(const s of [-1,1]){
    const oval=new T.SphereGeometry(1,high?20:10,high?14:7),pos=oval.attributes.position;
    for(let i=0;i<pos.count;i++){
     const xx=pos.getX(i),yy=pos.getY(i);
     pos.setY(i,yy*(.95+.53*xx*s));pos.setZ(i,pos.getZ(i)*(.82+.28*xx*s));
    }
    oval.computeVertexNormals();
    put(oval,p(s*.48,.035,0),[.53*w,.44*w,.26*w],col,[0,0,a+s*.19],finish);
    if(tails)poly([[-.22,.09],[.22,.09],[.28,-.93],[0,-.77],[-.28,-.94]],p(s*.08,-.04,-.063),w,col,[-.33,0,a+.40*s],finish,.048);
   }
   ball(p(0,0,.145),[w*.237,w*.283,w*.257],knot,[0,0,a],knot===gold?5:finish);
  }
  function flower(at,r,col,tilt=0){
   for(let j=0;j<5;j++){
    const a=j*TAU/5+.1;
    ball([at[0]-Math.sin(a)*.52*r,at[1]+Math.cos(a)*.52*r,at[2]+tilt*Math.sin(a)*r*.52],[r*.33,r*.52,r*.135],col,[0,tilt,a]);
   }
   ball([at[0],at[1],at[2]+.01],[r*.245,r*.245,r*.2],gold,undefined,5);
  }
  function flake(at,r){
   for(let j=0;j<3;j++)ball(at,[r*.089,r,.004],milk,[0,0,j*TAU/6+.12]);
   ball(at,[r*.215,r*.215,.007],milk);
  }
  function thread(coords,r=.004){
   line(coords.map(([x,y])=>[x,y,surface(x,y)+.006]),r,dark,3);
  }
  const red='#e32843';
  if(['sakura','violet','sailor'].includes(key))thread([[-.051,.523],[-.026,.511],[0,.507],[.026,.511],[.051,.523]],.0048);
  if(key==='violet')thread([[.108,.609],[.123,.619],[.139,.622],[.159,.613]],.006);
  if(key==='cat'){
   for(const s of [-1,1])for(const d of [-1,1])thread([[s*.163,.612+d*.022],[s*.139,.612+d*.011],[s*.112,.612]],.0067);
   thread([[-.043,.525],[-.039,.514],[-.024,.512],[0,.521],[.022,.511],[.041,.516],[.044,.525]],.0048);
  }
  if(['panda','berry','snow','cat','violet','sailor'].includes(key)){
   ball([0,.361,.141],[.068,.042,.082],c.collar);
   for(const sign of [-1,1]){
    ball([sign*.265,.787,-.066],[.058,.078,.092],c.nap);
   }
  }
  if(key==='santa'){
   // Drooping, stuffed cap. Cross-sections turn along the seam, instead of narrowing a rigid cone.
   const rings=[[0,.920,0,.238],[0,.964,.04,.234],[-.003,1.017,.07,.206],
    [.007,1.071,.26,.169],[.042,1.112,.62,.133],[.117,1.133,1.33,.104],
    [.201,1.119,2,.077],[.272,1.065,2.53,.053],[.303,.997,2.84,.022],[.309,.983,3,.002]];
   const g=new T.BufferGeometry(),pp=[],ii=[],segments=high?52:28;
   for(let j=0;j<rings.length;j++){
    const [x,y,a,r]=rings[j];
    for(let i=0;i<segments;i++){
     const u=i*TAU/segments,R=r*(1+.035*Math.sin(u*7+.72*j)+.023*Math.cos(u*4-j*.45));
     pp.push(x+Math.cos(u)*R*Math.cos(a),y-Math.cos(u)*R*Math.sin(a)-x*.075,.028+Math.sin(u)*R*1.04);
     if(j){let q=j*segments+i,b=j*segments+(i+1)%segments;ii.push(q-segments,q,b,b,b-segments,q-segments)}
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setIndex(ii);g.computeVertexNormals();
   put(g,[0,0,0],[1,1,1],ruby);
   put(new T.TorusGeometry(.227,.048,high?16:9,high?54:32),[0,.949,.023],[1.04,1.046,1.23],milk,[Math.PI/2-.073,.02,-.07],7);
   ball([.313,.964,.046],[.079,.078,.077],milk,undefined,7,1);
   star([-.108,.939,.273],.064,gold,.21);
   ball([0,.369,.06],[.186,.064,.18],milk,undefined,7,1);
   for(const s of [-1,1])ball([s*.254,.24,.023],[.073,.144,.073],ruby,[0,0,.62*s]);
   for(const [y,z] of [[.292,.217],[.218,.252],[.146,.285]])ball([0,y,surface(0,y,[29])+.004],[.019,.019,.014],gold,undefined,5);
   bow(0,.359,.23,.088,.04,'#067361',gold);
  }else if(key==='berry'){
   for(const s of [-1,1]){
    bow(.272*s,.85,.008,.166,-.97*s,'#f23a4c','#bc1638',false,4);
    ball([s*.213,.307,.017],[.093,.105,.09],'#da2a45',[0,0,s*.66],4);
    bow(s*.211,.145,.334,.069,-.18*s,ruby,red,false,4);
   }
   bow(0,.35,.211,.119,-.047,'#058453','#017051',true);
   ball([0,.338,.259],[.034,.045,.027],ruby);
   for(let j=0;j<5;j++)ball([((j%3)-1)*.016,.352-.023*Math.floor(j/3),.282],[.0035,.006,.0035],gold);
  }else if(key==='sakura'){
   for(const s of [-1,1]){
    const x=s*.305;
    for(const d of [-1,1]){
     const a=x+s*d*.026,y=.721+.03*d;
     line([[s*.224,.846,.014],[x,.825,.045],[a,y,.036]],.007,'#678543');
     ball([a,y,.046],[.051,.055,.052],d===1?'#d42447':'#a81038');
    }
    ball([s*.29,.852,.028],[.043,.083,.017],'#93c44a',[0,.05,-s*1.28]);
    const fx=s*(s===1?.199:.22),fy=s===1?.839:.765;
    flower([fx,fy,surface(fx,fy,true)+.02],.054,'#fa629c',s*.62);
    flower([s*.354,.529,surface(s*.389,.529,[22,26])+.046],.061,'#f46499',s*.66);
   }
   flower([0,.193,surface(0,.193,[35])+.007],.045,milk);
  }else if(key==='snow'){
   for(const s of [-1,1]){
    bow(s*.289,.842,.018,.183,-s*.915,blue,gold);
    poly([[-.46,.25],[.46,.25],[.53,-.68],[0,-1.09],[-.52,-.66]],[s*.358,.714,-.008],.139,blue,[0,s*.25,s*.24]);
    flake([s*.376,.648,.027],.035);
    flake([s*.201,.816,surface(s*.201,.816,true)+.027],.054);
    ball([s*.22,.774,surface(s*.22,.774,true)+.022],[.011,.011,.011],milk);
   }
   bow(0,.351,.223,.122,0,blue,gold,true);
   flake([0,.158,surface(0,.158,[35])+.007],.041);
   star([.164,.757,surface(.164,.757,true)+.022],.036,gold,.35);
  }else if(key==='cat'){
   for(const s of [-1,1]){
    poly([[-.85,-.6],[-.61,.09],[.06,1.09],[.58,.22],[.9,-.6]],[s*.177,.946,-.04],.122,milk,[.11,0,-s*.32],7,.58);
    poly([[-.79,-.58],[.06,1.02],[.82,-.58]],[s*.18,.966,.038],.079,'#fb9dac',[0,0,-s*.32],0,.081);
    bow(.305*s,.787,.036,.167,-1.14*s,'#f63832','#eb2132');
    const x=s*.253;
    ball([x,.068,surface(x,.068,[39,48])+.005],[.024,.021,.008],'#ffb9bd',[0,.575*s,0]);
    for(const dx of [-1,0,1]){
     const q=x+dx*.024,y=.11-.009*Math.abs(dx);
     ball([q,y,surface(q,y,[39,48])+.005],[.01,.011,.008],'#ffccca',[0,.57*s,0]);
    }
   }
   bow(0,.355,.219,.122,0,red,gold,true);
   ball([0,.201,.253],[.086,.081,.031],ruby);
   star([0,.207,.288],.046,milk,.02);
  }else if(key==='panda'){
   for(const s of [-1,1]){
    const co=s<0?'#282334':milk;
    ball([s*.211,.926,.019],[.105,.106,.103],co,undefined,7,1);
    line([[s*.218,.88,.019],[s*.333,.83,.054],[s*.346,.714,.049],[s*.269,.807,.019],[s*.345,.547,.031]],.006,ruby);
    ball([s*.348,.542,.034],[.018,.023,.018],ruby);
   }
   bow(0,.345,.231,.114,.02,'#e4394b',gold,true,4);
  }else if(key==='sailor'){
   ball([0,.984,-.009],[.287,.125,.279],milk,[.05,0,-.04],7,1);
   ball([0,.934,.023],[.268,.062,.289],blue,[.055,0,-.04],0,1);
   ball([0,.903,.222],[.23,.033,.154],'#17254d',[.12,0,-.04],0,1);
   star([0,.951,.317],.051,gold,-.05);
   for(const s of [-1,1]){
    for(let k=0;k<2;k++)ball([s*(.327+.023*k),.8-.041*k,-.022],[.036,.123,.018],'#e14546',[0,0,-s*(1.12+.37*k)]);
    ball([s*.544,.109,-.515],[.137,.119,.168],milk,undefined,7,1);
    flake([s*.362,.584,surface(s*.35,.584,[22,26])+.02],.052);
    for(const y of [.273,.213,.153])ball([s*.055,y,surface(s*.055,y,[29])+.002],[.012,.012,.013],blue);
   }
   bow(0,.359,.214,.078,0,red,milk);
  }else if(key==='violet'){
   for(let i=0;i<13;i++){
    const a=(i-6)*.205;
    ball([.266*Math.sin(a),.748+.252*Math.cos(a),.01],[.071,.078,.051],milk,[0,0,-a]);
   }
   bow(-.191,.926,.125,.132,.56,'#604790','#4f3174');
   bow(0,.36,.208,.111,0,'#47386d','#9bdb66');
   ball([0,.238,.021],[.2,.033,.249],'#97cf54');
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  geo.setAttribute('shade',new T.Float32BufferAttribute(C,3));
  geo.setAttribute('cloth',new T.Float32BufferAttribute(F,1));
  geo.setAttribute('cheek',new T.Float32BufferAttribute(D,1));
  geo.setIndex(I);geo.computeBoundingSphere();geo.computeBoundingBox();
  return geo;
 }
 return make;
}

// The scene is composited in display colour. Dye attributes are sRGB samples from the same atelier.
function toyMaterials(T){
 const U={clock:{value:0},map:{value:null},worldToLight:{value:new T.Matrix4()},strength:{value:1},warm:{value:0}};
 const vs=[
  'varying vec3 vNormalW, vFabric, vColor, vWorld; varying vec4 ls; varying float vMat, vBlush; ',
  'attribute vec3 shade;attribute float cloth,cheek;uniform mat4 worldToLight;',
  'void main(){',
  'mat4 object=modelMatrix;',
  'vec4 p=vec4(position,1.);',
  '#ifdef USE_INSTANCING',
  'object=modelMatrix*instanceMatrix;',
  'ls=worldToLight*instanceMatrix*p;',
  '#else',
  'ls=vec4(0.);',
  '#endif',
  'vWorld=(object*p).xyz;vNormalW=normalize(mat3(object)*normal);',
  'vFabric=position;vColor=shade;vMat=cloth;vBlush=cheek;',
  'gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);',
  '}'
 ].join('\n');
 const fs=[
  'varying vec3 vNormalW,vFabric,vColor,vWorld;varying float vMat,vBlush; varying vec4 ls;',
  'uniform float clock,strength,warm;',
  '#if defined(TREE)||defined(HEAP)',
  'uniform highp sampler2DShadow map;',
  'float shadeAt(vec3 s){',
  'vec3 q=s*.5+.5;q.z-=.0017;',
  'float a=0.;',
  'for(int i=0;i<12;i++){float t=float(i)*2.39996;float r=(.46+sqrt(float(i)))*.00120;',
  'a+=texture(map,q+vec3(cos(t)*r,sin(t)*r,0.));}',
  'return clamp(a/12.,0.,1.);}',
  '#endif',
  'float hash(vec3 p){p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}',
  'float softNoise(vec3 p){vec3 b=floor(p),v=fract(p);v=v*v*(3.-2.*v);',
  'vec3 dx=vec3(1.,0.,0.);vec3 dy=dx.zxy;vec3 dz=dx.yzx;',
  'return mix(mix(mix(hash(b),hash(b+dx),v.x),mix(hash(b+dy),hash(b+dy+dx),v.x),v.y),',
  'mix(mix(hash(b+dz),hash(b+dx+dz),v.x),mix(hash(b+dy+dz),hash(b+1.),v.x),v.y),v.z);}',
  'void main(){',
  'vec3 N=normalize(vNormalW),V=normalize(cameraPosition-vWorld),p=vFabric;',
  'float nv=clamp(dot(N,V),0.,1.);float rim=pow(1.-nv,2.6);',
  'float ao=1.;',
  '#ifdef TREE',
  'ao=shadeAt(ls.xyz);',
  '#elif defined(HEAP)',
  'if(ls.z>-.99&&ls.z<.99&&max(abs(ls.x),abs(ls.y))<.996)ao=shadeAt(ls.xyz);',
  '#endif',
  'vec3 c=vColor;',
  'int m=int(vMat+.5);',
  'if(m==4){vec2 q=p.xy*39.;q=fract(q); float plaid=step(.5,q.x)+step(.5,q.y);c=mix(c,vec3(1.,.93,.86),plaid*.21);}',
  'float light=dot(N,normalize(vec3(-.50,.76,.83)));',
  'float key=max(0.,light);float fill=max(0.,dot(N,normalize(vec3(.65,.28,.50))));',
  'float top=max(0.,N.y);float side=clamp(.5+N.x*.5,0.,1.);',
  'float halo=pow(clamp(dot(N,normalize(vec3(.36,.63,-.66)))+.22,0.,1.),2.6);',
  'float fuzz=(m==2||m==7)?1.0:(m==3?.13:.55);',
  'float micro=hash(floor(p*1570.))-.5,tuft=softNoise(p*64.)-.5;',
  'float grain=(micro*.053+tuft*.062+(softNoise(p*242.)-.5)*.095)*fuzz;',
  'float lit=key*(.64+.36*ao);',
  'vec3 diffuse=vec3(.52,.594,.699)+vec3(.436,.366,.28)*lit+vec3(.152,.154,.167)*fill+vec3(.044,.065,.09)*top;',
  'diffuse+=vec3(.014,.009,.012)*(1.-nv);',
  'float mask=smoothstep(-.03,.72,light+.24);',
  'vec3 warmLight=vec3(1.,.54,.20)*max(0.,-N.x*.56-N.y*.53+.25*N.z)*(.08+.15*warm);',
  'vec3 base=c;',
  'c=c*diffuse+warmLight*(.4+c*.6);',
  'c+=vec3(.58,.87,1.)*rim*(.074+.132*fuzz)*(.66+.54*top);',
  'c+=vec3(.62,.86,1.)*halo*(.124+.13*fuzz);',
  'if(m==1||m==6){',
  ' float face=m==1?smoothstep(.17,.78,N.z):0.;',
  ' vec3 tint=vec3(1.02,.996,.959);',
  ' c=mix(c,base*tint,.42+.35*face);',
  ' c+=vec3(.028,-.021,.016)*vBlush; ',
  ' c*=.945+.055*nv;',
  '}',
  'if(m==3)c=mix(c,base,.54);',
  'if(m==5){c+=vec3(1.,.82,.24)*(.15+.41*pow(max(0.,dot(normalize(V+vec3(-.6,.8,1.)),N)),24.));}',
  'if(m==2){c*=vec3(.96,1.012,1.041);c+=.038*vec3(.83,1.,.92)*pow(nv,4.);}',
  'c+=grain*(.55+.41*c);',
  '#ifdef TREE',
  ' float shadow=m==1?.94:.806;',
  ' c*=mix(vec3(shadow*.966,shadow,shadow+.079),vec3(1.),ao);',
  ' c*=mix(vec3(.75,.81,.88),vec3(1.),smoothstep(.0,.245,p.y));',
  ' c+=vec3(1.,.55,.147)*(.019+.046*warm)*(1.-smoothstep(.08,.65,abs(p.y-.22)));',
  '#elif defined(HEAP)',
  ' float forward=smoothstep(-2.,1.65,vWorld.z);',
  ' vec3 shadow=m==1?vec3(.73,.8,.88):vec3(.63,.70,.79);',
  ' c*=mix(shadow,vec3(1.),ao);',
  ' c*=mix(vec3(.72,.80,.91),vec3(1.026,1.011,1.),forward);',
  ' c*=mix(vec3(.76,.84,.94),vec3(1.),smoothstep(-.01,.14,p.y));',
  ' c+=vec3(.018,.031,.08)*(1.-forward);',
  '#elif defined(GALLERY)',
  ' c*=.80+.20*smoothstep(.0,.115,p.y);',
  '#else',
  ' float mist=.115+(1.-smoothstep(-5.,.12,vWorld.z))*.29;',
  ' c=mix(c,vec3(.32,.63,.87),mist);',
  '#endif',
  'gl_FragColor=vec4(c*strength,1.);',
  '}'
 ].join('\n');
 function material(def){return new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,defines:def})}
 const tree=material({TREE:1}),flying=material({HEAP:1}),distant=material({}),gallery=material({GALLERY:1});
 let target=null;
 function shadow(renderer,root,quality=1536){
  if(target)target.dispose();
  const rt=new T.WebGLRenderTarget(quality,quality,{depthBuffer:true,stencilBuffer:false});
  rt.depthTexture=new T.DepthTexture(quality,quality,T.UnsignedIntType);
  rt.depthTexture.compareFunction=T.LessEqualCompare;
  rt.depthTexture.magFilter=rt.depthTexture.minFilter=T.LinearFilter;
  const cam=new T.OrthographicCamera(-3.92,3.92,3.92,-3.92,.3,19);
  cam.position.set(-3.1,12,3.8);cam.lookAt(0,2.75,0);cam.updateMatrixWorld(true);
  U.worldToLight.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const scene=new T.Scene(),proxy=[];
  root.updateMatrixWorld(true);
  const depth=new T.MeshDepthMaterial({colorWrite:false});
  for(const item of root.children){
   if(!item.isInstancedMesh)continue;
   const q=new T.InstancedMesh(item.geometry,depth,item.count);
   q.instanceMatrix=item.instanceMatrix.clone();q.frustumCulled=false;scene.add(q);proxy.push(q);
  }
  renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null);
  for(const p of proxy)p.dispose();
  depth.dispose();U.map.value=rt.depthTexture;target=rt;
 }
 return {tree,flying,distant,gallery,U,shadow};
}

// Distant painted sky and ridges. Everything in front of the far treeline is modelled.
function polarSky(T,f){
 const canvas=document.createElement('canvas'),w=canvas.width=Math.min(f.w,2440),h=canvas.height=Math.min(f.h,1660);
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),r=seeded(125),H=f.screen(0,-.18,-12.46).y*h;
 const base=ctx.createLinearGradient(0,0,0,H+55);
 for(const [u,c] of [[0,'#061438'],[.28,'#0a2659'],[.53,'#104985'],[.76,'#237eac'],[.94,'#73c6db'],[1,'#c0e7f5']])base.addColorStop(u,c);
 ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
 function glow(x,y,radius,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,col);g.addColorStop(1,'rgba(5,60,115,0)');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
 }
 ctx.globalCompositeOperation='screen';
 glow(f.cx*w,H*.64,h*.66,'rgba(27,194,222,.57)');
 glow(.835*w,.246*h,h*.44,'rgba(10,125,179,.4)');
 // Two translucent curtains of polar light.
 for(let band=0;band<2;band++){
  for(let x=0;x<w;x+=2){
   const t=x/w,u=t*8.3+band*1.65;
   const y=H*(.49+.22*Math.sin(u+.27*Math.cos(u*1.6))+.042*Math.sin(u*2.79)-.147*t);
   const tall=H*(.34+.105*Math.sin(u*3.)+.032*Math.sin(u*22.)+.06*r());
   const shine=(.56+.42*Math.sin(3.5*u+.227))*(.4+.55*t)*(.8+.21*r());
   const g=ctx.createLinearGradient(x,y-tall,x,y+H*.19);
   g.addColorStop(0,'rgba(42,122,237,0)');
   g.addColorStop(.60,band?'rgba(77,130,246,.058)':'rgba(21,207,205,.18)');
   g.addColorStop(.70,band?'rgba(78,149,255,.088)':'rgba(48,243,193,.27)');
   g.addColorStop(1,'rgba(31,152,217,0)');
   ctx.globalAlpha=shine;ctx.fillStyle=g;ctx.fillRect(x,y-tall,2,tall+.2*H);
  }
 }
 ctx.globalAlpha=1;
 const dust=Math.round(w*h/1270);
 for(let i=0;i<dust;i++){
  const x=r()*w,y=r()*H,k=Math.pow(r(),4),s=.42+k*h*.0015;
  ctx.globalAlpha=.17+r()*.71;ctx.fillStyle=r()>.15?'#ccf5fd':'#ffdfa1';ctx.beginPath();ctx.arc(x,y,s,0,TAU);ctx.fill();
  if(k>.756)glow(x,y,9*s,'rgba(104,211,255,.33)');
 }
 ctx.globalAlpha=1;
 function glitter(x,y,s,col){
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-s);
  for(let i=0;i<4;i++){
   const a=(i+1)*Math.PI/2;
   ctx.quadraticCurveTo(x+Math.sin(a-.7854)*s*.158,y-Math.cos(a-.7854)*s*.21,x+Math.sin(a)*s*.73,y-Math.cos(a)*s);
  }
  ctx.fill();glow(x,y,s*2.5,'rgba(169,232,255,.4)');
 }
 const X=f.portrait?.852:.821,Y=f.portrait?.213:.182;
 const x=w*X,y=h*Y,radius=Math.min(h*.048,w*.051);
 glow(x,y,5.2*radius,'rgba(62,198,243,.5)');glow(x,y,2.2*radius,'rgba(249,216,121,.31)');
 ctx.save();ctx.translate(x,y);ctx.rotate(-.34);
 ctx.fillStyle='#fff2bf';ctx.beginPath();ctx.arc(0,0,radius,-1.338,1.07,true);
 ctx.bezierCurveTo(-radius*.42,radius*.57,-radius*.506,-radius*.43,radius*.23,-radius*.973);ctx.fill();
 ctx.restore();
 for(const [dx,dy,s] of [[1,-.44,.207],[1.62,.54,.098],[.34,.24,.12]])glitter(x+dx*radius,y+dy*radius,s*radius,'#fff0b5');
 for(let i=0;i<34;i++){
  const x=r()*w,y=r()*H*.96;
  glitter(x,y,h*(.003+r()*.006),i%5?'#b2edff':'#ffe79a');
 }
 ctx.globalCompositeOperation='source-over';
 // Broken mountain ridges and deep atmospheric layers of fir silhouettes.
 for(let j=0;j<3;j++){
  const O=TAU*r(),ridge=x=>H*(.798+j*.072+.046*Math.sin(O+x/w*10)+.022*Math.cos(x/w*21.4+O*.7)+.011*Math.sin(x/w*48.2));
  ctx.beginPath();ctx.moveTo(0,h);
  for(let x=0;x<=w+12;x+=12)ctx.lineTo(x,ridge(x)+r()*4);
  ctx.lineTo(w,h);ctx.closePath();
  const m=ctx.createLinearGradient(0,H*.704,0,H*1.12);
  m.addColorStop(0,['#3b6fac','#214f8a','#153b74'][j]);m.addColorStop(1,['#86d5ed','#69b1ce','#527db1'][j]);ctx.fillStyle=m;ctx.fill();
  if(j>0){
   for(let i=0;i<w*.28;i++){
    const x=r()*w,y=ridge(x)+.015*H,sz=(.006+r()*.062)*H*j*.68;
    ctx.globalAlpha=.5+r()*.44;ctx.beginPath();ctx.moveTo(x,y-sz);ctx.lineTo(x-sz*.19,y);ctx.lineTo(x+sz*.19,y);ctx.fill();
   }
   ctx.globalAlpha=1;
  }
 }
 // An inactive lake of mist behind the roofs.
 const edge=ctx.createLinearGradient(0,H*.79,0,H+.08*h);
 edge.addColorStop(0,'rgba(104,172,249,0)');edge.addColorStop(1,'rgba(171,216,248,.72)');ctx.fillStyle=edge;ctx.fillRect(0,H*.79,w,h);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;return tex;
}

function landscape(T,scene,frame){
 const sky=polarSky(T,frame);scene.background=sky;
 const g=new T.Group();scene.add(g);
 const small=frame.portrait;
 const lights=new Lights(T,1600),rand=seeded(241201);
 const pp=[],nn=[],cc=[],ff=[],ii=[],footprints=[],banks=[],barriers=[],pools=[];
 const mat4=new T.Matrix4(),quat=new T.Quaternion(),pos=new T.Vector3(),sca=new T.Vector3();
 const white='#f6fcff',snow='#d8f4ff',navy='#182d58',red='#df243f',pine='#0d5468';
 function tint(c){return [1,3,5].map(k=>parseInt(c.substring(k,k+2),16)/255)}
 function add(geometry,p,s,col,rot=[0,0,0],flag=0){
  mat4.compose(pos.fromArray(p),quat.setFromEuler(new T.Euler(...rot,'YXZ')),sca.fromArray(s));
  geometry.applyMatrix4(mat4);
  const a=geometry.attributes,b=pp.length/3,shade=tint(col);
  for(let i=0;i<a.position.count;i++){
   pp.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   nn.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
   cc.push(...shade);ff.push(flag);
  }
  if(geometry.index){for(const i of geometry.index.array)ii.push(b+i)}
  else{for(let i=0;i<a.position.count;i++)ii.push(b+i)}
  geometry.dispose();
 }
 const box=(p,s,c,r,flag)=>add(new T.BoxGeometry(1,1,1),p,s,c,r,flag);
 function ball(p,s,c,r,flag=0,res=10){
  if(flag===6||flag===2)banks.push([...p,...s]);
  add(new T.SphereGeometry(1,res,Math.max(6,Math.floor(res*.6))),p,s,c,r,flag)}
 function pillar(p,r,R,h,c,flag=0){add(new T.CylinderGeometry(r,R,h,14),p,[1,1,1],c,undefined,flag)}
 function tube(path,r,c,flag=0,n=12){add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>new T.Vector3(...a))),n,r,7,false),[0,0,0],[1,1,1],c,undefined,flag)}
 function contact(x,z,rx,rz,a){footprints.push({x,z,rx,rz,a})}
 function world(x,z){return frame.at(x,.5,z).x}
 const y0=-.188;
 // Snow plane ending in a curved bank. The numbered material flags distinguish lit windows and snow.
 add(new T.PlaneGeometry(88,25,1,1),[0,y0,-.01],[1,1,1],white,[-Math.PI/2,0,0],1);
 ball([0,-.25,0],[3.12,.402,3.22],snow,undefined,2,58);
 for(let i=0;i<29;i++){
  const a=i*TAU/29,k=.27+rand()*.26;
  ball([Math.sin(a)*2.89,-.181,Math.cos(a)*2.95],[k,.11+.12*rand(),k*.86],white,undefined,2,12);
 }
 contact(0,0,3.8,3.73,.54);
 for(let j=0;j<26;j++){
  const x=world((j-1.5)/22,-11.6),w=.89+rand()*.99;
  ball([x,-.30,-11.13-rand()*.52],[w,.42+rand()*.38,w],snow,undefined,0,12);
 }
 const amber=[1,.511,.105],ice=[.3,.82,1];
 // Hand-shaped snow skirts with alternating hanging lobes over dark green velvet.
 function branch(x,y,z,r,h,c,phase,heavy){
  const p=[],idx=[],n=24;
  const rings=heavy?[[.008,1],[.27,.654],[.6,.292],[.94,.109],[1,.036],[.935,0],[.24,.02],[.01,.02]]:
    [[.01,1],[.31,.63],[.68,.287],[1,.013],[.13,.03]];
  for(let j=0;j<rings.length;j++){
   const [radius,lift]=rings[j];
   for(let i=0;i<n;i++){
    const a=i*TAU/n,wiggle=.048*Math.cos(a*6+phase)+.029*Math.sin(a*3-phase);
    const u=radius*(1+wiggle*radius),v=lift+.42*wiggle*radius+Math.sin(a*6.0+phase)*.045*radius*radius;
    p.push(u*Math.sin(a),v,u*Math.cos(a));
    if(j){
     let m=j*n+i,k=j*n+(i+1)%n;
     idx.push(m-n,m,k,k,k-n,m-n);
    }
   }
  }
  const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(p,3));l.setIndex(idx);l.computeVertexNormals();
  add(l,[x,y,z],[r,h,r],c,undefined,heavy?3:0);
 }
 function fir(x,z,h,light=false,detailed=true){
  const rad=h*(.216+.05*rand()),a=rand()*TAU;
  if(z>-7)barriers.push([x,z,rad,h]);
  pillar([x,y0+h*.135,z],h*.032,h*.049,h*.29,'#563751');
  const count=detailed?4:3;
  for(let j=0;j<count;j++){
   const u=j/(count-1),yy=y0+h*(.114+.523*u),r=rad*(1-.54*u),hh=h*(.428-.069*u);
   branch(x,yy,z,r,hh,pine,a+j*.76,false);
   if(detailed||j===count-1)branch(x,yy+hh*.075,z,r*.98,hh*.975,j%2?white:snow,a+j*.76,true);
   if(light){
    for(let k=0;k<6;k++){
     const t=1.28*Math.sin(Math.PI*(k/5-.5)),rr=r*1.007;
     lights.add(x+Math.sin(t)*rr,yy+hh*.084+.031*h*Math.sin(k*.83+j*.69),z+Math.cos(t)*rr,
      h*(.066+rand()*.031),k%5===1?ice:amber,.85,1,rand()*12);
    }
   }
  }
  if(detailed)contact(x,z,rad*1.43,rad*1.04,.34);
 }
 for(let i=0;i<38;i++){
  const z=-10.9+rand()*2.18,ux=(i+rand()-.5)/37;fir(world(ux,z),z,.74+rand()*(ux<.41?1.09:1.65),false,false);
 }
 function cottage(u,z,s,body,angle){
  const x=world(u,z),cs=Math.cos(angle),sn=Math.sin(angle);
  function pt(a,b,d){return [x+s*(cs*a+sn*d),y0+s*b,z+s*(-sn*a+cs*d)]}
  function block(a,b,d,w,h,l,c,rz=0,f=0){box(pt(a,b,d),[w*s,h*s,l*s],c,[0,angle,rz],f)}
  block(0,.384,0,1.35,.78,1.05,body);
  const roof=new T.Shape([new T.Vector2(-.675,.71),new T.Vector2(.675,.71),new T.Vector2(0,1.36)]);
  add(new T.ExtrudeGeometry(roof,{depth:1.045,bevelEnabled:false}),pt(0,0,-.5225),[s,s,s],body,[0,angle,0]);
  for(const side of [-1,1]){
   block(.38*side,1.018,0,1.11,.104,1.36,'#423050',-side*.729);
   block(.376*side,1.106,0,1.172,.121,1.41,snow,-side*.729,3);
   block(.682*side,.665,0,.061,.064,1.27,'#6f373d');
   for(let i=0;i<7;i++){
    const a=.112*i+.049;
    lights.add(...pt(a*side,1.34-.91*a,.708),s*.205,i%4===0?[1,.36,.18]:amber,.93,1,i*.72);
   }
  }
  block(.381,1.19,-.19,.179,.611,.192,'#723e4a');
  block(.381,1.504,-.19,.235,.123,.246,snow);
  for(const a of [-.438,.438,0]){
   const y=a?.449:.94,b=a?.26:.185,h=a?.30:.197;
   block(a,y,.55,b+.067,h+.064,.046,navy);
   block(a,y,.59,b,h,.044,a?'#ffb85c':'#fff29a',0,4);
   block(a,y,.623,.028,h,.019,'#86343c');block(a,y,.623,b,.026,.019,'#86343c');
   block(a,y-h*.54,.598,b+.08,.052,.118,snow);
   lights.add(...pt(a,y,.643),s*1.18,amber,1.12,0);
  }
  block(0,.26,.548,.285,.524,.069,navy);block(0,.257,.589,.207,.471,.026,'#bc4246');
  block(0,.366,.612,.124,.114,.017,'#ffd36c',0,4);
  block(0,.066,.613,.457,.12,.237,snow);
  for(const a of [-1,1])for(const side of [-1,1]){
   block(side*.689,.44,a*.235,.037,.271,.196,'#ffcb6e',0,4);
   block(side*.711,.44,a*.235,.024,.271,.023,'#652b40');
  }
  contact(x,z,1.4*s,1.11*s,.37);
 }
 const village=[[-.006,-6.48,1.08,'#846e89',.25],[.075,-7.7,.84,'#996366',.18],[.173,-6.14,1.1,'#cb5641',.06],[.288,-7.44,.97,'#5577aa',-.22],[.40,-6.56,.79,'#ce6651',.32],[.736,-7.31,1.29,'#67969e',-.31],[.848,-6.54,.91,'#ab524c',.08],[.954,-5.4,1.35,'#954353',-.36],[1.057,-6.6,.84,'#b96352',-.416]];
 for(const [x,z,s,c,a] of village){
  if(small&&(x===.075||x===.288||x===.736||x===.954))continue;
  cottage(x,z,s*(small?.925:1),c,a);
 }
 for(const [x,z,h,on] of [[-.025,-3.88,4.5,1],[.038,-4.73,2.79,0],[.119,-6.12,1.98,1],[.24,-5.71,2.23,1],[.328,-6.1,2.71,0],[.37,-5.7,1.98,1],[.495,-4.31,2.82,1],[.771,-5.65,3.25,0],[.802,-4.35,1.72,1],[.895,-5.92,2.36,1],[1.031,-3.1,4.01,1]]){
  fir(world(x,z),z,h*(small?1.03:x>.08&&x<.38?.74:1),!!on);
 }
 // Fresh snow on the two foreground banks and wooden fences.
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const axis=s<0?.01:1;
   const z=.95+i*.682,x=world(axis-s*rand()*.054,z);
   ball([x,y0-.27,z],[1.38+rand()*.78,.33+rand()*.28,.87],white,undefined,6,20);
  }
 }
 function fence(left,right,z){
  const x0=world(left,z),x1=world(right,z),n=Math.max(3,Math.round((x1-x0)/.51));
  for(let i=0;i<=n;i++){
   const x=mix(x0,x1,i/n);
   box([x,.056,z],[.104,.505,.106],'#845366');ball([x,.318,z],[.113,.086,.11],snow);
   if(i<n){
    const a=(x1-x0)/n;
    for(const v of [.032,.196])box([x+a*.5,v,z-.038],[a,.073,.064],'#754858');
    box([x+a*.5,.241,z-.035],[a,.054,.09],snow);
   }
  }
 }
 fence(-.014,.36,-3.6);fence(.851,1.021,-3.23);
 function lamp(u,z,s){
  const x=world(u,z);barriers.push([x,z,.235*s,2.1*s]);pools.push([x,z,s]);
  const h=t=>y0+t*s;
  pillar([x,h(.76),z],s*.029,s*.048,s*1.54,navy);
  for(const [y,r,d] of [[.148,.103,.28],[.287,.072,.062],[1.37,.092,.055],[1.48,.158,.069]])pillar([x,h(y),z],s*r,s*r*1.17,s*d,navy);
  pillar([x,h(1.68),z],.176*s,.113*s,s*.353,'#ffda80',4);
  for(const a of [-1,1])for(const b of [-1,1])tube([[x+a*s*.078,h(1.49),z+b*s*.078],[x+a*s*.118,h(1.86),z+b*s*.118]],.014*s,navy,0,2);
  pillar([x,h(1.938),z],s*.026,s*.245,s*.187,navy);
  pillar([x,h(1.983),z],s*.055,s*.22,s*.147,white,3);ball([x,h(2.073),z],[s*.052,s*.066,s*.052],gold);
  lights.add(x,h(1.709),z+.202*s,2.1*s,amber,1.37,0);
  lights.add(x,h(1.711),z+.18*s,.72*s,[1,.77,.36],1.17,0);
  
  contact(x,z,.305,.263,.56);
 }
 if(!small){lamp(.059,-1.12,.95);lamp(.931,-.77,1.13)}
 else{lamp(.045,-1.8,.86);lamp(.962,-1.12,.95)}
 // Different lid sizes, satin straps, two soft loops and a central knot for each present.
 function gift(x,z,s,h,col,ribbon,angle){
  barriers.push([x,z,s*.696,(h+.32)*s]);
  const c=Math.cos(angle),d=Math.sin(angle);
  const p=(i,j,k)=>[x+(i*c+k*d)*s,y0+j*s,z+(k*c-i*d)*s];
  const B=(a,b,w,color)=>box(p(0,a,0),[b*s,w*s,b*s],color,[0,angle,0]);
  B(h/2,.975,h,col);B(h-.07,1.042,.204,col);
  for(const a of [0,Math.PI*.5])box(p(0,h*.514,0),[.158*s,(h+.046)*s,1.057*s],ribbon,[0,angle+a,0],5);
  for(const a of [-1,1]){
   const pts=[[0,h+.056,0],[.15*a,h+.245,.01],[.325*a,h+.232,.04],[.343*a,h+.123,.02],[.184*a,h+.088,-.01],[0,h+.07,0]];
   tube(pts.map(v=>p(...v)),s*.034,ribbon,5,16);
  }
  ball(p(0,h+.102,0),[.104*s,.077*s,.078*s],ribbon,undefined,5);contact(x,z,s*1.12,s*.99,.62);
 }
 const l=-2.84,r=2.78;
 gift(l-.12,1.62,.624,.986,'#009997','#ffcc52',-.27);
 gift(l+.46,2.09,.517,.86,'#ed1e3e','#ffda66',.223);
 gift(l-.316,2.38,.423,.951,'#ffedce','#d83144',-.19);
 gift(r+.135,1.134,.71,1.104,'#e72547','#ffc849',-.31);
 gift(r-.37,1.965,.598,.85,'#208f9e','#ffe3bf',-.58);
 gift(r+.195,2.19,.44,.889,'#fdb234','#f24345',.32);
 // Large decorations placed only on the snow, away from the stack.
 function cane(x,z,s,lean){
  barriers.push([x,z,s*.287,s*1.124]);
  const curve=t=>{
   const u=t*1.445,w=Math.max(0,(u-.9)/.545)*Math.PI;
   const X=.174*(1-Math.cos(w)),Y=Math.min(.9,u)+.174*Math.sin(w);
   return [x+(X*Math.cos(lean)+Y*Math.sin(lean))*s,y0+(Y*Math.cos(lean)-X*Math.sin(lean))*s,z-.03*Y];
  };
  for(let i=0;i<15;i++){
   tube([curve(i/15),curve((i+.5)/15),curve((i+1)/15)],.049*s,i%2?white:'#ff2449',0,5);
  }
  ball(curve(1),[.049*s,.049*s,.05*s],'#ff2449');
 }
 cane(-3.24,1.59,1.04,-.286);cane(3.15,.64,1.2,.26);
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pp,3));geom.setAttribute('normal',new T.Float32BufferAttribute(nn,3));geom.setAttribute('swatch',new T.Float32BufferAttribute(cc,3));geom.setAttribute('kind',new T.Float32BufferAttribute(ff,1));geom.setIndex(ii);
 pp.length=nn.length=cc.length=ff.length=ii.length=0;
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{illum:{value:pools.map(v=>new T.Vector3(...v))}},vertexShader:[
  'varying vec3 N,p,paint;varying float flag;attribute vec3 swatch;attribute float kind;',
  'void main(){N=normal;p=position;paint=swatch;flag=kind;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}'
 ].join('\n'),fragmentShader:[
  'varying vec3 N,p,paint;varying float flag;',
  'uniform vec3 illum[2];',
  'float grain(vec2 x){vec3 a=fract(x.xyx*.1031);a+=dot(a,a.yzx+19.13);return fract((a.x+a.y)*a.z);}',
  'void main(){vec3 n=normalize(N); vec3 v=normalize(cameraPosition-p);vec3 c=paint;int m=int(flag+.5);',
  'float key=max(0.,dot(n,normalize(vec3(-.52,.86,.54))));',
  'float edge=pow(1.-clamp(dot(n,v),0.,1.),2.8);float top=max(n.y,0.);',
  'float noise=grain(floor(p.xz*642.));',
  'if(m==1||m==2||m==6){',
  ' vec3 a=vec3(.389,.591,.896), b=vec3(.828,.92,1.);',
  ' float t=.9-.52*smoothstep(0.,5.,-p.z)-.24*smoothstep(3.,6.,p.z);',
  ' c=mix(a,b,t);c+=vec3(.05,.028,.001)*smoothstep(.3,3.,p.z);',
  ' float d=length(p.xz);',
  ' if(m==6)c=mix(c,vec3(.71,.87,.985)+.12*n.x-.055*n.z,smoothstep(-.19,.06,p.y));',
  ' if(m==2){c=mix(vec3(.33,.55,.799),vec3(.94,.98,1.),.56*key+.39*top);',
  ' c*=mix(vec3(.33,.46,.707),vec3(1.),smoothstep(2.21,2.82,d));',
  ' float a0=atan(p.x,p.z)*16.;float r=d-2.36;',
  ' c*=1.-.42*exp(-r*r*60.)*(.59+.41*cos(a0));}',
   ' for(int i=0;i<2;i++){vec2 toLight=(p.xz-illum[i].xy)/illum[i].z;',
  ' c=mix(c,vec3(1.,.878,.67),.79*exp(-dot(toLight,toLight)*1.18));}',
  ' c+=.027*(noise-.5)+.105*step(.992,noise);',
  '}else{',
  'c*=vec3(.47,.51,.71)+vec3(.48,.46,.36)*key+vec3(.08,.115,.21)*top;',
  'if(m==3)c=mix(c,vec3(.96,.98,1.),top*.46);',
  'if(m==4)c=paint*vec3(1.28,1.14,1.);',
  'if(m==5)c+=vec3(.18,.099,.057)+.24*edge;',
  'if(m!=4)c+=vec3(.067,.13,.2)*edge;',
  '}',
  'float haze=smoothstep(2.8,15.2,-p.z);float ref=m==4?.20:.59;',
  'c=mix(c,vec3(.36,.655,.897),ref*haze);gl_FragColor=vec4(c,1.);}'
 ].join('\n')});
 g.add(new T.Mesh(geom,mat));g.add(lights.mesh);
 const shades=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,transparent:true,vertexShader:
  'varying vec2 p;varying float power;void main(){p=uv*2.-1.;power=instanceMatrix[2].y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;varying float power;void main(){gl_FragColor=vec4(.055,.14,.36,power*pow(max(0.,1.-dot(p,p)),2.45));}'}),footprints.length);
 const m=new T.Object3D();m.rotation.x=-Math.PI/2;
 for(let i=0;i<footprints.length;i++){const o=footprints[i];m.position.set(o.x,y0+.008,o.z);m.scale.set(o.rx,o.rz,o.a);m.updateMatrix();shades.setMatrixAt(i,m.matrix)}
 g.add(shades);
 return {
  time:(t,a)=>lights.time(t,a),resize:k=>lights.size(k),
  terrain:{
   barriers,
   floor(x,z,size){
    let highest=y0;
    for(const [a,b,c,rx,ry,rz] of banks){
     const u=Math.max(0,Math.abs(x-a)-size*.19)/rx;
     const v=Math.max(0,Math.abs(z-c)-size*.20)/rz;
     const k=1-u*u-v*v;
     if(k>0)highest=Math.max(highest,b+ry*Math.sqrt(k));
    }
    return highest+.004;
   }
  },
  dispose(){scene.remove(g);scene.background=null;sky.dispose();sky.image.width=sky.image.height=1;for(const o of g.children){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose()}}
 };
}

// A shallow three-dimensional bin in front of the tree. Units equal the height of one seated toy.
// All contacts use metre-proportional rigid bodies, not the sampled heights used for finding free entry points.
class PlushBin{
 constructor(R,random,contact=()=>{}){
  this.R=R;this.random=random;this.hit=contact;
  this.depth=4.04;this.pitch=.205;this.c=Math.cos(this.pitch);this.sn=Math.sin(this.pitch);
  this.bodies=[];this.time=0;this.landings=0;this.collisions=0;this.fixed=0;this.changes=0;
  this.world=new R.World({x:0,y:-10.7,z:0});
  this.world.timestep=1/60;this.world.numSolverIterations=5;
  this.queue=new R.EventQueue(true);
  this.walls=[];this.full=false;
 }
 bounds(ar,portrait){
  if(this.w&&Math.abs(ar-this.ar)<.002&&this.portrait===portrait)return;
  const old=this.w;
  this.ar=ar;this.portrait=portrait;
  this.h=portrait?Math.max(8.4,Math.min(11.35,4.77/ar)):Math.max(6.5,Math.min(9,10/Math.sqrt(ar)));
  this.viewW=this.h*ar;this.w=this.viewW+.65;
  this.floor=portrait?1.011:1.022;
  this.top=this.h*this.floor/this.c;
  this.n=Math.max(4,Math.ceil(this.w/.79));
  this.levels=new Float32Array(this.n*2);
  this.fill=0;this.full=false;this.still=0;
  const R=this.R,world=this.world,D=this.depth;
  for(const r of this.walls)world.removeRigidBody(r);
  this.walls=[];
  const add=(x,y,z,sx,sy,sz,name)=>{
   const b=world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z).setUserData({wall:name}));
   world.createCollider(R.ColliderDesc.cuboid(sx,sy,sz).setFriction(name==='floor'?.73:.19).setRestitution(.118),b);
   this.walls.push(b);
  };
  add(0,-.5,0,this.w/2+2,.5,D,'floor');
  for(const dir of [-1,1]){
   add(dir*(this.w/2+.5),40,0,.5,45,D,'side');
   add(0,40,dir*(D/2+.5),this.w/2+2,45,.5,'depth');
  }
  if(old){
   // Reflow existing bodies when the viewport turns. Keep their identities, sizes, poses and count.
   this.fixed=0;
   const r=this.w/old;
   for(const d of this.bodies){
    const b=d.b,p=b.translation();
    const half=this.w/2-.48*d.s,xx=Math.max(-half,Math.min(half,p.x*r));
    const yy=Math.max(.42*d.s,p.y*Math.max(1,1/r));
    b.setBodyType(R.RigidBodyType.Dynamic,true);b.setTranslation({x:xx,y:yy,z:p.z},true);
    b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);b.wakeUp();
    d.fixed=false;d.still=0;d.x=xx;d.y=yy;
   }
  }
  this.scan();this.changes++;
 }
 clear(){
  for(const d of this.bodies)this.world.removeRigidBody(d.b);
  this.queue.clear();this.bodies.length=0;this.levels.fill(0);
  this.landings=0;this.collisions=0;this.fill=0;this.low=0;this.slot=0;this.fixed=0;this.full=false;this.still=0;this.changes++;
 }
 scan(){
  const v=this.levels,n=this.n,w=this.w;
  v.fill(0);
  for(const d of this.bodies){
   if(!d.fixed&&(!d.steps||d.vy<-.62||d.age<.3))continue;
   const x=d.x/w+.5,h=d.y+.43*d.s;
   const c=Math.max(0,Math.min(n-1,Math.floor(x*n)));
   for(let i=Math.max(0,c-1);i<=Math.min(n-1,c+1);i++){
    const dx=((i+.5)/n-x)*w;
    if(i!==c&&Math.abs(dx)>d.s*.53)continue;
    const j=d.z<.045?i:i+n;
    v[j]=Math.max(v[j],h-Math.abs(dx)*.42);
    if(Math.abs(d.z)<d.s*.205)v[j<n?i+n:i]=Math.max(v[j<n?i+n:i],h-.28);
   }
  }
  let sum=0,low=Infinity,slot=0;
  for(let j=0;j<v.length;j++){
   sum+=Math.min(1,v[j]/this.top);
   if(v[j]<low){slot=j;low=v[j]}
  }
  this.fill=sum/v.length;this.low=low;this.slot=slot;
  // All entry lanes reached the upper edge. Do not keep simulating an invisible tower off-screen.
  this.full=low>this.top+.18;
 }
 add(kind,s,u,sy,depth,manual=false){
  if(this.full)return null;
  const r=this.random,R=this.R,world=this.world,D=this.depth;
  this.scan();
  if(this.full)return null;
  const initial=sy!==null;
  u=.5+(u-.5)*this.viewW/this.w;
  let z=depth!==null?depth:(r()-.43)*(D-.99*s)+.066*s;
  if(!initial&&!manual&&this.fill>.23){
   const n=this.n,levels=this.levels;
   const j=Math.min(n-1,Math.floor(u*n))+(z>.04?n:0);
   if(this.fill>.86||levels[j]>this.low+2.03&&r()<.74||levels[j]>=this.top+.02){
    const lane=this.slot;
    u=(lane%n+.15+.70*r())/n;
    z=(lane>=n?1.22:-.92)+(r()-.5)*.81;
   }
  }
  const half=this.w/2-.475*s;
  let x=Math.max(-half,Math.min(half,(u-.5)*this.w));
  z=Math.max(-D/2+.605*s,Math.min(D/2-.397*s,z));
  let y=initial?((this.floor-sy)*this.h+this.sn*z)/this.c:this.top+.89*s+Math.max(.05,z*this.sn);
  // Leave breathing room above the highest neighbour, including other toys entering in the same burst.
  if(!initial){
   for(let k=0;k<3;k++){
    let yy=y;
    for(const q of this.bodies){
     if(q.y<y-1.45||q.y>y+1.46)continue;
     const dx=q.x-x,dz=q.z-z,limit=(s+q.s)*.525;
     if(dx*dx+dz*dz+(y-q.y)**2<limit*limit)yy=Math.max(yy,q.y+Math.sqrt(Math.max(0,limit*limit-dx*dx-dz*dz))+.018);
    }
    if(yy===y)break;
    y=yy;
   }
   if(y>this.top+3.2&&!manual)return null;
  }
  const tilt=(r()-.5)*(initial?.87:.81),yaw=(r()-.5)*1.26;
  const twist=(r()<.155?6.34:1.28)*(r()-.5);
  const sz=Math.sin(tilt/2),cz=Math.cos(tilt/2),sq=Math.sin(yaw/2),cq=Math.cos(yaw/2);
  const rotation={x:-sz*sq,y:cz*sq,z:sz*cq,w:cz*cq};
  const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z)
    .setLinvel((r()-.5)*1.08,-(initial?1.55:1.16+r()*.7),(r()-.5)*.26)
    .setRotation(rotation).setAngvel({x:0,y:0,z:twist}).enabledRotations(false,false,true)
    .setLinearDamping(1.98).setAngularDamping(.62).setCanSleep(true));
  const d={b:body,x,y,z,vo:rotation,vy:-1,kind,s,steps:0,age:0,manual,fixed:false,still:0,touch:-10,
   squeeze:0,phase:r()*Math.PI*2,wind:r()-.5};
  body.userData=d;
  const part=(shape,a,b,c,m)=>{
   world.createCollider(shape.setTranslation(a*s,b*s,c*s).setMass(m*s*s*s)
    .setFriction(.656).setRestitution(.185).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),body);
  };
  // The centre of mass is low. A round head, padded lap and two rounded pigtails allow rolling and nesting.
  part(R.ColliderDesc.ball(.336*s),0,.175,-.014,.32);
  part(R.ColliderDesc.roundCuboid(.215*s,.068*s,.145*s,.137*s),0,-.285,.084,.49);
  for(const dir of [-1,1])part(R.ColliderDesc.ball(.185*s),dir*.393,-.248,-.366,.095);
  if(kind===1||kind===7)part(R.ColliderDesc.ball(.174*s),0,kind===1?.508:.44,-.056,.042);
  this.bodies.push(d);
  return d;
 }
 land(d,other){
  if(!d||d.wall||d.fixed||!other||other.wall&&other.wall!=='floor')return;
  if(!d.steps){
   if(!other.wall&&!other.steps&&other.y>1.05)return;
   this.landings++;d.steps=1;d.b.setAngularDamping(3.26);d.b.setLinearDamping(.86);
   this.hit(d,other);
  }
  if(d.vy<-.65&&this.time-d.touch>.125){
   d.squeeze=Math.min(1,Math.abs(d.vy)*.225);d.touch=this.time;
  }
 }
 step(){
  this.time+=1/60;
  if(this.fixed===this.bodies.length)return;
  const R=this.R,world=this.world;
  for(const d of this.bodies){
   if(d.fixed)continue;
   d.age+=1/60;
   if(!d.steps){
    const b=d.b,v=b.linvel();
    const wind=.464*Math.cos(d.phase+this.time*2.1)+d.wind*.61;
    b.setLinvel({x:v.x+(wind-v.x)*.058,y:v.y,z:v.z},false);
   }
  }
  world.step(this.queue);
  this.queue.drainCollisionEvents((a,b,start)=>{
   if(!start)return;
   const x=world.getCollider(a)?.parent()?.userData,y=world.getCollider(b)?.parent()?.userData;
   if(x&&y&&!x.wall&&!y.wall)this.collisions++;
   this.land(x,y);this.land(y,x);
  });
  for(const d of this.bodies){
   if(d.fixed)continue;
   const b=d.b,p=b.translation(),q=b.rotation(),v=b.linvel();
   d.x=p.x;d.y=p.y;d.z=p.z;d.vo=q;d.vy=v.y;
   if(!d.steps&&d.age>1&&Math.abs(v.y)<.36)this.land(d,{wall:'floor'});
   if(!d.steps)continue;
   const spin=b.angvel().z;
   if(v.x*v.x+v.y*v.y+v.z*v.z<.0042&&Math.abs(spin)<.125)d.still++;else d.still=0;
   // After resting on a stable neighbour, cache the pose as a static collider. Subsequent toys
   // keep colliding with it. Resizing the chamber wakes and reflows every body.
   if(d.still>=28||b.isSleeping()){
    let supported=p.y<.61*d.s;
    for(let k=0;!supported&&k<b.numColliders();k++){
     world.contactPairsWith(b.collider(k),o=>{
      const v=o.parent()?.userData;
      if(v&&(v.wall==='floor'||v.fixed&&v.y<d.y+.04))supported=true;
     });
    }
    if(!supported&&!b.isSleeping()){d.still=21;continue}
    b.setBodyType(R.RigidBodyType.Fixed,false);d.fixed=true;d.vy=0;this.fixed++;this.changes++;
   }
  }
  if(this.full&&this.time>this.still){this.still=this.time+.67;this.scan()}
 }
 stats(){
  return {count:this.bodies.length,colliders:this.world.colliders.len(),landed:this.landings,contacts:this.collisions,
   resting:this.fixed,height:+this.top.toFixed(3),low:+this.low.toFixed(3),fill:+this.fill.toFixed(4),full:this.full};
 }
}

// A second, world-space fall behind the pile. Seats are reserved in XZ, never on another toy.
// The landscape's depth buffer correctly occludes a toy passing behind a lamp, a roof or the tree.
class Meadow{
 constructor(T,scene,geos,mat,seed){
  this.random=seeded(seed^0x67ff20a1);this.items=[];this.free=[];this.time=0;this.timer=.4;
  this.T=T;this.scene=scene;this.obj=new T.Object3D();
  this.pool=geos.map(g=>this.batch(g,mat));
  this.shadow=this.batch(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 p;void main(){p=2.*uv-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.047,.147,.32,.51*pow(max(0.,1.-dot(p,p)),2.1));}'
  }));
 }
 batch(g,m,n=48){
  const mesh=new this.T.InstancedMesh(g,m,n);mesh.frustumCulled=false;mesh.count=0;
  mesh.instanceMatrix.setUsage(this.T.DynamicDrawUsage);this.scene.add(mesh);return mesh;
 }
 add(mesh,matrix){
  if(mesh.count>=mesh.instanceMatrix.count){
   const q=this.batch(mesh.geometry,mesh.material,2*mesh.count);
   q.instanceMatrix.array.set(mesh.instanceMatrix.array);q.count=mesh.count;
   this.scene.remove(mesh);mesh.dispose();mesh=q;
  }
  mesh.setMatrixAt(mesh.count++,matrix);return mesh;
 }
 arrange(f,terrain){
  this.frame=f;this.terrain=terrain;
  const r=seeded(35982025);
  this.free.length=0;
  // A gently staggered ground plan leaves clearance for both tails and the row in front.
  const step=f.portrait?.503:.536;
  let row=0;
  for(let z0=-2.833;z0<1.08;z0+=step,row++){
   const floorY=f.screen(0,-.182,z0).y;
   const x0=f.at(.017,floorY,z0).x,x1=f.at(.983,floorY,z0).x;
   for(let x0r=x0+.17*step+(row%2)*.39*step;x0r<x1;x0r+=step){
    const z=z0+(r()-.5)*.064,x=x0r+(r()-.5)*.058;
    const s=(.583+.179*r())*step;
    if(Math.abs(x)<2.11||Math.hypot(x,z)<3.05+s*.43)continue;
    if(terrain.barriers.some(([a,b,w])=>Math.hypot(x-a,z-b)<w+s*.65+.047))continue;
    const ground=terrain.floor(x,z,s);
    this.free.push({x,z,ground,s,u:f.screen(x,ground,z).x});
   }
  }
  this.seats=this.free.length;
  // When changing aspect ratio keep every existing doll. Surplus seats remain out on the
  // lateral snowfield outside the narrow crop, ready to come back on a wider screen.
  const rowEnd=Math.max(3.83,Math.abs(f.at(0,.68,-2.96).x),Math.abs(f.at(1,.68,-2.96).x));
  for(let k=this.seats;k<this.items.length;k++){
   const a=k-this.seats,x=(a%2?-1:1)*(rowEnd+.86+Math.floor(a/12)*.639),z=-2.88+(Math.floor(a/2)%6)*.591;
   this.free.push({x,z,ground:terrain.floor(x,z,.399),s:.399,u:x<0?-.62:1.63});
  }
  for(const d of this.items){
   const p=this.nextSeat(d.u);
   d.x=p.x;d.z=p.z;d.floor=p.ground;d.s=p.s;
   if(d.steps===3)d.y=d.floor;
  }
 }
 nextSeat(u){
  const spots=this.free;
  if(!spots.length)return null;
  let ix=Math.floor(this.random()*spots.length);
  if(u!=null){
   let best=Infinity;
   for(let k=0;k<spots.length;k++){
    const p=spots[k],dist=Math.abs(u-p.u)+this.random()*.014;
    if(dist<best){ix=k;best=dist}
   }
  }
  const seat=spots[ix];spots[ix]=spots.at(-1);spots.pop();return seat;
 }
 launch(k,u=null,v=null,forcedScale=0){
  const q=this.nextSeat(u);if(!q)return;
  const r=this.random,f=this.frame;
  const start=f.at(u??q.u,v??(-.066-r()*.041),q.z);
  const sc=forcedScale||q.s;
  const d={x:q.x,y:start.y-sc*.48,z:q.z,fromX:start.x,fromY:start.y-sc*.48,u:q.u,s:q.s,sc,
    kind:k<0?Math.floor(r()*9):k,age:0,floor:q.ground,steps:0,
    v:1.86+.45*r(),speed:(f.portrait?2.41:1.88)+r()*.94,phase:r()*TAU,
    w:.146+.196*r(),spin:r()<.121?(r()<.5?-TAU:TAU):0,yaw:(r()-.5)*.803,tilt:(r()-.5)*.162};
  this.items.push(d);
 }
 step(dt,kind,busy,blocked){
  if(!dt)return;
  this.time+=dt;this.timer-=dt;
  if(this.timer<=0&&!blocked&&this.free.length){
   this.launch(kind);
   this.timer=busy?.223+this.random()*.183:(this.frame.portrait?1.26:.82)+this.random()*.54;
  }
  for(const d of this.items){
   if(d.steps===3)continue;
   d.age+=dt;
   if(d.steps===0)d.v=mix(d.v,d.speed,1-Math.exp(-dt*1.82));
   else d.v+=dt*8.9;
   d.y-=d.v*dt;
   if(d.y<=d.floor){
    d.y=d.floor;d.steps++;d.t0=this.time;d.v=-Math.abs(d.v)*(d.steps===1?.32:.16);
   }
  }
 }
 prepare(){
  const o=this.obj;
  for(const m of this.pool)m.count=0;
  this.shadow.count=0;
  for(const d of this.items){
   const dy=d.y-d.floor,air=smooth(.21,1.27,dy);
   const bounce=d.steps?Math.exp(-(this.time-d.t0)*14)*Math.cos((this.time-d.t0)*27)/(1+.78*(d.steps-1)):0;
   const k=mix(d.s,d.sc,air);
   const x=d.x+(d.fromX-d.x)*smooth(.07,1,(d.y-d.floor)/Math.max(.1,d.fromY-d.floor))+air*d.w*Math.sin(1.63*d.age+d.phase)*smooth(0,.28,d.age);
   const z=d.z+.11*air*Math.sin(d.phase+1.18*d.age);
   o.rotation.set(.24*air*Math.sin(2.27*d.age+d.phase),d.yaw+.46*air*Math.cos(1.67*d.age+d.phase),
    d.tilt+air*.58*Math.sin(1.86*d.age+d.phase)+d.spin*smooth(.62,5.03,dy),'YXZ');
   o.scale.set(k*(1+.102*bounce),k*(1-.195*bounce),k*(1+.09*bounce));
   o.position.set(x,d.y+.47*k*(1-Math.cos(o.rotation.z)),z);
   o.updateMatrix();this.pool[d.kind]=this.add(this.pool[d.kind],o.matrix);
   if(dy<1.25){
    const sh=d.s*(1-.82*smooth(0,1.24,dy));
    o.rotation.set(-Math.PI*.5,0,0);o.scale.set(1.69*sh,1.5*sh,1);o.position.set(d.x,d.floor+.009,d.z-.077);
    o.updateMatrix();this.shadow=this.add(this.shadow,o.matrix);
   }
  }
  for(const m of [...this.pool,this.shadow]){
   m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true}
  }
 }
 get active(){return this.items.some(d=>d.steps!==3)}
 reset(){
  const n=this.items.length;this.items.length=0;this.timer=.694;
  this.arrange(this.frame,this.terrain);return n;
 }
 stats(){
  return {count:this.items.length,available:this.free.length,landed:this.items.filter(d=>d.steps>0).length,
   resting:this.items.filter(d=>d.steps===3).length,
   maxRestHeight:Math.max(0,...this.items.filter(d=>d.steps===3).map(d=>Math.abs(d.y-d.floor)))};
 }
}

// Point sprites are only used for small luminous reflections and snow. All dolls are 3D.
class Lights{
 constructor(T,cap){
  this.T=T;this.cap=cap;this.n=0;
  const g=this.g=new T.BufferGeometry();this.p=new Float32Array(3*cap);this.col=new Float32Array(3*cap);this.m=new Float32Array(4*cap);
  g.setAttribute('position',new T.BufferAttribute(this.p,3));
  g.setAttribute('colorLight',new T.BufferAttribute(this.col,3));g.setAttribute('traits',new T.BufferAttribute(this.m,4));
  this.u={uUnit:{value:1000},uTime:{value:0},uPop:{value:0}};
  const mat=new T.ShaderMaterial({uniforms:this.u,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:[
    'uniform float uTime,uUnit,uPop;attribute vec3 colorLight;attribute vec4 traits;',
    'varying vec3 col;varying vec3 shape;',
    'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;',
    'float k=sin(uTime*1.56+traits.w)*.5+.5;',
    'float blink=pow(k,3.);float t=1.+.19*blink+.22*uPop;',
    'gl_PointSize=clamp(uUnit*traits.x*t/-p.z,1.,560.);',
    'shape=vec3(traits.z,traits.y*(.83+blink*.29+.13*uPop),blink);col=colorLight;',
    '}'
   ].join('\n'),
   fragmentShader:[
    'varying vec3 col;varying vec3 shape;',
    'void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;',
    'float soft=pow(1.-r,2.)*.39+exp(-r*r*21.)*.31;',
    'float bulb=1.-smoothstep(.08,.138,r);float sparkle=0.;',
    'if(shape.x>1.5){float d=length(sqrt(abs(p)));sparkle=pow(max(0.,1.-d*.96),3.)*4.5;',
    'sparkle+=exp(-abs(p.x*p.y)*150.)*pow(max(0.,1.-r),1.97)*(.44+.79*shape.z);}',
    'if(shape.x<.5){soft=.83*pow(1.-r,2.8);bulb=0.;}',
    'vec3 c=mix(col,vec3(1.,.92,.69),bulb*.95);',
    'gl_FragColor=vec4(c,(soft+bulb+sparkle)*shape.y);}'
   ].join('\n')});
  this.mesh=new T.Points(g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=4;
 }
 add(x,y,z,size,rgb,a=.85,kind=0,phase=0){
  if(this.n>=this.cap)throw Error('Too many glints');
  const j=this.n++;this.p.set([x,y,z],3*j);this.col.set(rgb,3*j);this.m.set([size,a,kind,phase],4*j);
  this.g.setDrawRange(0,this.n);
 }
 size(unit){this.u.uUnit.value=unit}
 time(t,pop=0){this.u.uTime.value=t;this.u.uPop.value=pop}
}

class Flurries{
 constructor(T,scene){
  this.t=0;this.at=-50;
  const r=seeded(3991),g=new T.BufferGeometry(),q=[],v=[];
  for(let i=0;i<1460;i++){
   const d=r();
   q.push(r(),r(),d);
   v.push(.35+r()*.92,r()*6.28,r(),r());
  }
  g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('seed',new T.Float32BufferAttribute(v,4));
  this.u={uT:{value:0},uW:{value:1},uH:{value:1},burst:{value:0},uF:{value:0}};
  const m=new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,
   vertexShader:[
    'attribute vec4 seed;uniform float uT,uW,uH,burst,uF; varying float alpha,blur;',
    'void main(){float d=position.z;float close=pow(d,7.);',
    'float speed=(.022+.078*d)*seed.x;',
    'float x=fract(position.x+uT*.012*seed.x+(.012+.03*close)*sin(uT*(.49+.18*seed.x)+seed.y));',
    'float y=fract(position.y-uT*speed);',
    'float z=14.+(1.-d)*14.;',
    'float depth=-projectionMatrix[2][2]+projectionMatrix[3][2]/z;',
    'gl_Position=vec4((x*2.-1.)*1.04,(y*2.-1.)*1.03,depth,1.);',
    'gl_PointSize=(.0016+.003*d*seed.z+close*.0073*seed.w)*(1.+burst*.22)*uH;',
    'alpha=(.34+seed.z*.65)*(.71+.28*sin(seed.w*33.+seed.y+uT*1.6));',
    'alpha*=smoothstep(.035,.235,y+.11*close)*(1.-close*.22);',
    'blur=clamp(.12+close*.79,.1,.96);}',
   ].join('\n'),
   fragmentShader:[
    'varying float alpha,blur;void main(){float d=length(gl_PointCoord*2.-1.);',
    'float a=1.-smoothstep(.61*(1.-blur),1.,d);',
    'gl_FragColor=vec4(.91,.98,1.,alpha*a);}'
   ].join('\n')});
  this.mesh=new T.Points(g,m);this.mesh.frustumCulled=false;this.mesh.renderOrder=7;scene.add(this.mesh);
 }
 layout(f){
  this.u.uW.value=f.w;this.u.uH.value=Math.min(f.h,1220);
  this.mesh.geometry.setDrawRange(0,Math.floor(clamp(f.w*f.h/1670,295,1430)));
 }
 update(t,dt){const pulse=1-smooth(0,5.0,t-this.at);this.t+=dt*(1+pulse*.84);this.u.uT.value=this.t;this.u.burst.value=pulse}
 surge(t){this.at=t}
}

class PlushRain{
 constructor(T,R,geos,mat,seed,light){
  this.T=T;this.rng=seeded(seed);
  this.clock=0;this.timer=.24;this.until=-5;this.mode=-1;this.total=0;
  this.puffs=[];this.first=true;this.bin=new PlushBin(R,this.rng,d=>this.dust(d));
  this.bodies=this.bin.bodies;
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,.35,48);
  this.pool=geos.map(g=>this.batch(g,mat,48));this.material=mat;
  const shadow=new T.ShaderMaterial({
   transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.07,.19,.44,.57*pow(max(0.,1.-dot(p,p)),2.2));}'});
  this.contacts=this.batch(new T.PlaneGeometry(1,1),shadow,96);
  this.landingCloud=this.batch(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xfffaff}),512);
  this.tmp=new T.Object3D();this.contact=new T.Object3D();this.contact.rotation.x=-Math.PI/2;
  this.offset=new T.Vector3();
  // Cache a shadow map of resting bodies, rebuilt only when the stable pile changes.
  const res=light?1024:1536;
  this.map=new T.WebGLRenderTarget(res,res,{depthBuffer:true,stencilBuffer:false});
  const dep=this.map.depthTexture=new T.DepthTexture(res,res,T.UnsignedIntType);
  dep.compareFunction=T.LessEqualCompare;dep.minFilter=dep.magFilter=T.LinearFilter;
  mat.uniforms.map.value=dep;
  this.sun=new T.OrthographicCamera(-9,9,9,-9,.25,50);
  this.depth=new T.MeshDepthMaterial({colorWrite:false});
  this.baked=-1;this.lastBake=-2;this.batchCounts=new Uint32Array(geos.length);
 }
 batch(g,material,count){
  const m=new this.T.InstancedMesh(g,material,count);m.count=0;m.frustumCulled=false;
  m.instanceMatrix.setUsage(this.T.DynamicDrawUsage);this.scene.add(m);return m;
 }
 append(m,matrix){
  if(m.count>=m.instanceMatrix.count){
   const next=this.batch(m.geometry,m.material,m.instanceMatrix.count*2);
   next.instanceMatrix.array.set(m.instanceMatrix.array);next.count=m.count;
   this.scene.remove(m);m.dispose();m=next;
  }
  m.setMatrixAt(m.count++,matrix);
  return m;
 }
 get landings(){return this.bin.landings}
 get full(){return this.bin.full}
 layout(f,meadow){
  this.frame=f;
  const q=this.bin;q.bounds(f.ar,f.portrait);
  const a=this.camera;a.left=-q.viewW/2;a.right=q.viewW/2;a.top=q.h/2;a.bottom=-q.h/2;
  const mid=(q.floor-.5)*q.h/q.c;
  a.position.set(0,mid+q.sn*19,q.c*19);a.lookAt(0,mid,0);a.updateProjectionMatrix();a.updateMatrixWorld();
  if(!this.first)return;
  this.first=false;
  const samples=f.portrait?
   [[.092,.24,4,.51],[.80,.28,2,.66],[.22,.365,0,.83],[.93,.46,3,.50],[.106,.623,5,.73],[.7,.088,6,.44],[.862,.661,7,.89]]:
   [[.04,.273,2,.72],[.097,.145,0,.33],[.312,.092,4,.41],[.417,.249,6,.68],[.455,.416,3,.39],[.51,.068,0,.36],[.755,.179,5,.74],[.879,.399,4,.40],[.961,.203,0,.39],[.948,.511,7,.74],[.374,.572,0,.45],[.826,.571,0,.45]];
  for(let i=0;i<samples.length;i++){
   const [x,y,k,s]=samples[i];
   if(i%3!==0)meadow.launch(k,x,y,s*(f.portrait?1.23:1.087));
   else this.spawn(x,k,y,.52,false,s);
  }
 }
 spawn(x,kind=-1,startY=null,depth=null,manual=false,size=null){
  if(this.full)return false;
  const f=this.frame,r=this.rng,bin=this.bin;
  if(kind<0)kind=this.mode>=0?this.mode:Math.floor(r()*this.pool.length);
  const busy=this.clock<this.until;
  if(x==null){
   const chance=r();
   if(!busy&&bin.fill<.25&&r()>.31){
    if(f.portrait)x=chance<.49?.039+r()*.18:.787+r()*.181;
    else x=chance<.17?.012+r()*.086:chance<.52?.344+r()*.156:.759+r()*.222;
   }else x=.018+r()*.964;
  }
  const k=busy?1:smooth(.0,.39,bin.fill);
  const s=size??(manual?1.07+.192*r():.604+.26*k+(.302+.085*k)*r());
  const d=bin.add(kind,s,x,startY,depth,manual);
  if(!d)return false;
  this.total++;return true;
 }
 drop(x,k){return this.spawn(x,k,null,null,true)}
 shower(t){
  this.until=t+4.86;this.timer=.055;
  const n=this.frame.portrait?4:8;
  for(let i=0;i<n;i++)this.spawn((i+.21+this.rng()*.58)/n);
 }
 clear(){
  const n=this.bodies.length;
  this.bin.clear();this.puffs.length=0;this.until=-1;this.timer=.82;return n;
 }
 dust(d){
  if(d.y>.93)return;
  const r=this.rng;
  for(let i=0;i<11;i++){
   const a=r()*TAU;this.puffs.push({x:d.x,z:d.z,dx:Math.sin(a)*d.s*(r()+.75),dz:Math.cos(a)*d.s*(r()+.65),
    size:(.03+r()*.053)*d.s,y:.04,born:this.clock,g:.84+r()*1.67});
  }
 }
 update(t,dt){
  this.clock=t;
  if(!dt)return;
  this.timer-=dt;
  if(this.timer<=0){
   this.timer=t<this.until?(this.frame.portrait?.085:.046)+.041*this.rng():(this.frame.portrait?.517:.295)+this.rng()*.22;
   if(!this.full)this.spawn(null);
  }
  this.bin.step();
  if(this.puffs.length&&this.puffs[0].born<t-.64)this.puffs=this.puffs.filter(v=>t-v.born<.62);
 }
 prepare(){
  const obj=this.tmp,t=this.clock;
  for(const m of this.pool)m.count=0;
  this.contacts.count=0;
  for(const settled of [true,false]){
  for(const d of this.bodies){
   if(d.fixed!==settled)continue;
   if(d.y>this.bin.top+1.46*d.s+.84)continue;
   const elapsed=t-d.touch,sc=d.s;
   const bounce=elapsed<.49?d.squeeze*Math.exp(-elapsed*11.3)*Math.cos(elapsed*22.2):0;
   obj.scale.set(sc*(1+.102*bounce),sc*(1-.198*bounce),sc*(1+.078*bounce));
   obj.quaternion.copy(d.vo);
   this.offset.set(0,-.5*obj.scale.y,0).applyQuaternion(obj.quaternion);
   obj.position.set(d.x,d.y,d.z).add(this.offset);obj.updateMatrix();
   this.pool[d.kind]=this.append(this.pool[d.kind],obj.matrix);
   if(d.y<1.41){
    const k=sc*(1-smooth(.38,1.43,d.y)*.91);
    this.contact.position.set(d.x,.004,d.z-.056);this.contact.scale.set(k*1.67,k*1.61,1);
    this.contact.updateMatrix();this.contacts=this.append(this.contacts,this.contact.matrix);
   }
  }
  if(settled)for(let i=0;i<this.pool.length;i++)this.batchCounts[i]=this.pool[i].count;
  }
  const cloud=this.landingCloud;cloud.count=0;
  for(const p of this.puffs){
   const a=t-p.born,h=a*(p.g-4.91*a);
   if(h<0||cloud.count>=cloud.instanceMatrix.count)continue;
   obj.position.set(p.x+p.dx*a,p.y+h,p.z+p.dz*a);
   obj.scale.setScalar(p.size*(1-smooth(.05,p.g/4.91,a)));
   obj.updateMatrix();cloud.setMatrixAt(cloud.count++,obj.matrix);
  }
  for(const m of [...this.pool,this.contacts,cloud]){
   m.visible=m.count!==0;
   if(m.visible){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true}
  }
 }
 bake(renderer){
  const c=this.sun,b=this.bin;
  if(b.changes===this.baked)return;
  if(this.baked>=0&&b.fixed>0&&b.fixed<b.bodies.length&&this.clock-this.lastBake<.252)return;
  const mid=b.top*.5;
  c.left=-b.w*.54-1.42;c.right=-c.left;
  c.top=b.h*.525+b.w*.112+1;c.bottom=-c.top;
  c.position.set(-4.8,mid+7.3,15.8);c.lookAt(0,mid,0);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  this.material.uniforms.worldToLight.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  const saved=this.pool.map(m=>m.count);
  for(let i=0;i<this.pool.length;i++)this.pool[i].count=this.batchCounts[i];
  this.landingCloud.visible=this.contacts.visible=false;
  this.scene.overrideMaterial=this.depth;
  renderer.setRenderTarget(this.map);renderer.render(this.scene,c);renderer.setRenderTarget(null);
  this.scene.overrideMaterial=null;
  for(let i=0;i<this.pool.length;i++)this.pool[i].count=saved[i];
  this.landingCloud.visible=this.landingCloud.count>0;this.contacts.visible=this.contacts.count>0;
  this.lastBake=this.clock;this.baked=b.changes;
 }
 draw(renderer){
  this.prepare();this.bake(renderer);
  // The catchment extends to the bottom of the viewport, independently of the lens on the tree.
  // Depth testing remains active between all individual bodies.
  renderer.autoClear=false;renderer.clearDepth();renderer.render(this.scene,this.camera);renderer.autoClear=true;
 }
}

function seeded(start){
 let state=start>>>0;
 return ()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const mix=(a,b,x)=>a+(b-a)*x;
const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
function frameCamera(w,h,camera,zoom=1,pan=0){
 const ar=w/h;
 const portrait=matchMedia('(max-aspect-ratio:19/20)').matches;
 let cx=portrait?.50:clamp(.625+(.17*(1.61-ar)),.602,.676);
 cx=mix(cx,.5,smooth(1.01,1.34,zoom));
 const span=portrait?Math.min(.574,ar*.985):Math.min(.807,ar*.633);
 const center=(portrait?.507:ar<1.17?.522:.50)+pan;
 const head=center-span*.5*zoom,feet=center+span*.5*zoom;
 camera.position.set(0,4.74,18.6);camera.lookAt(0,2.7,0);camera.updateMatrixWorld(true);
 const k=new T.Vector3();
 function y(v,z){k.set(0,v,z).applyMatrix4(camera.matrixWorldInverse);return k.y/-k.z}
 const a=y(6.054,0),b=y(-.065,2.71);
 const f=(a-b)/(2*(feet-head));
 camera.aspect=ar;camera.fov=2*Math.atan(f)*180/Math.PI;camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[8]=1-2*cx;
 camera.projectionMatrix.elements[9]=a/f-1+2*head;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 function at(x,y,z){
  const d=new T.Vector3(2*x-1,1-2*y,.33).unproject(camera).sub(camera.position);
  return camera.position.clone().addScaledVector(d,(z-camera.position.z)/d.z);
 }
 function screen(x,y,z){
  const p=new T.Vector3(x,y,z).project(camera);return {x:.5+p.x*.5,y:.5-p.y*.5};
 }
 return {w,h,ar,cx,portrait,at,screen,span,head,feet,center,units:h/(2*f)};
}

function makeTree(T,scene,geos,material,sparkSet){
 const tree=new T.Group();scene.add(tree);
 const random=seeded(20261224),items=[],batches=[];
 // Only seated plush toys form the silhouette. Offset adjacent tiers so the next seat
 // nests between two rounded crowns. No cone, post or Christmas tree mesh is present.
 const layers=[
  [2.14,0,1.04,[0,2,0,4,0,5,0,3,0,8,0,2,0,3,0,6],0],
  [1.794,.756,1.015,[3,0,5,0,7,0,4,0,2,0,8,0,4,0],.53],
  [1.48,1.53,.99,[0,4,0,2,0,6,0,5,0,3,0,2],-.04],
  [1.151,2.279,.98,[2,0,3,0,5,0,4,0,8,0],.46],
  [.836,3.028,.932,[0,6,0,3,0,2,0,5],.01],
  [.483,3.749,.934,[4,0,2,0,3],.46],
  [0,4.504,1.222,[1],0],
 ];
 for(let j=0;j<layers.length;j++){
  const [r,y,scale,ids,start]=layers[j],angleOffset=start*TAU/ids.length;
  for(let k=0;k<ids.length;k++){
   const isTop=j===layers.length-1;
   const a=isTop?0:angleOffset+k*TAU/ids.length;
   const radius=r+(random()-.5)*(isTop?0:.039);
   const typ=ids[k];
   const pos=new T.Vector3(Math.sin(a)*radius,y+(isTop?0:(random()-.5)*.048),Math.cos(a)*radius);
   const size=scale*(1+(random()-.5)*(isTop?0:.053));
   const ry=a+(isTop?-.076:(random()-.5)*.22);
   const rz=isTop?-.059:(random()-.5)*.195;
   const rx=isTop?.074:.025+(random()-.5)*.119;
   const d={typ,pos,rx,ry,rz,size,angle:a,layer:j,index:k,coord:items.length,top:isTop};
   items.push(d);
   const n=items.length;
   // Little sparks stitched to laps and hemlines, all the structure is fabric.
   if(!isTop){
    const offset=(.139+.085*Math.cos(2*a+j*.51))*size;
    const r1=radius+size*.421;
    sparkSet.add(Math.sin(a)*r1,y+offset,Math.cos(a)*r1,.386+.13*random(),[1,.61,.13],.77+random()*.18,1,n*.74);
    for(const dir of [-1,1]){
     const da=a+dir*.268*TAU/ids.length;
     sparkSet.add(Math.sin(da)*(r1-.055),y+offset+.037*dir,Math.cos(da)*(r1-.055),.183+random()*.094,[1,.58,.14],.77,1,n+dir*.55);
    }
    if(n%4===1){
     const b=a+Math.PI/ids.length;
     sparkSet.add(Math.sin(b)*(radius+.258),y+size*.736,Math.cos(b)*(radius+.258),.36,[1,.77,.4],1,2,n*.47);
    }
   }else{
    sparkSet.add(-.085,y+1.157,.391,.59,[1,.625,.08],1,2,0);
   }
  }
 }
 const m=new T.Matrix4(),q=new T.Quaternion(),rot=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3();
 for(let kind=0;kind<styles.length;kind++){
  const members=items.filter(d=>d.typ===kind);
  const mesh=new T.InstancedMesh(geos[kind],material,members.length);
  mesh.frustumCulled=false;mesh.userData.dolls=members;
  for(const [i,d] of members.entries()){
   rot.set(d.rx,d.ry,d.rz);
   q.setFromEuler(rot);
   m.compose(d.pos,q,v.setScalar(d.size));d.matrix=m.clone();
   mesh.setMatrixAt(i,m);d.slot=i;d.batch=mesh;
  }
  tree.add(mesh);batches.push(mesh);
 }
 let twist=0,yaw=0,velocity=0,manual=false,spin=0,drift=true;
 const pressed=new Map(),last=new T.Matrix4();
 function hop(d,at,amount=1){pressed.set(d,{at,amount})}
 function dance(t){
  for(const i of items){hop(i,t+i.layer*.076+Math.abs(Math.sin(i.angle))*.063,i.top?1.3:.46)}
 }
 function update(t,dt){
  if(!manual){
   twist+=velocity*dt;velocity*=Math.exp(-4.65*dt);
   yaw=mix(yaw,twist,1-Math.exp(-13*dt));
   if(drift)spin=.104*Math.sin(t*.22);
  }else{yaw=twist}
  tree.rotation.y=yaw+spin;
  for(const [d,action] of pressed){
   const u=(t-action.at)/.76;if(u<0)continue;
   if(u>1){
    d.batch.setMatrixAt(d.slot,d.matrix);pressed.delete(d);
   }else{
    const k=action.amount,bounce=Math.pow(Math.sin(Math.PI*Math.max(0,(u-.08)/.92)),2)*k;
    const press=(-.13*Math.exp(-((u-.085)**2)/.004)+.068*Math.sin(u*Math.PI*2)*Math.sin(Math.PI*u))*k;
    const xyz=v.copy(d.pos);xyz.y+=d.size*bounce*.231;
    const sc=new T.Vector3((1-.45*press)*d.size,(1+press)*d.size,(1-.45*press)*d.size);
    rot.set(d.rx-.06*bounce,d.ry+.19*bounce,d.rz+.12*bounce);
    q.setFromEuler(rot);last.compose(xyz,q,sc);d.batch.setMatrixAt(d.slot,last);
   }
   d.batch.instanceMatrix.needsUpdate=true;
  }
 }
 function drag(x,vel){twist+=x;velocity=clamp(vel,-2.3,2.3);drift=false}
 return {tree,items,batches,update,hop,dance,drag,
  start(){twist=yaw;manual=true;velocity=0;drift=false},
  end(){manual=false},
  home(instant=false){manual=false;drift=true;yaw=instant?0:Math.atan2(Math.sin(yaw),Math.cos(yaw));twist=0;velocity=0;spin=0},
  get yaw(){return tree.rotation.y}
 };
}

function createWorld(renderer,make,seed,light,R,music){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(23,1,.2,95);
 const shader=toyMaterials(T),geo=styles.map((_,i)=>make(i,false));
 const glimmer=new Lights(T,480);
 const tree=makeTree(T,scene,geo,shader.tree,glimmer);
 shader.shadow(renderer,tree.tree,!light&&renderer.capabilities.maxTextureSize>=2048?2048:1024);
 tree.tree.add(glimmer.mesh);
 const town=new T.Scene();
 const board=backdrop(T,renderer,scene,town,cam,light);
 const meadow=new Meadow(T,scene,geo,shader.distant,seed);
 const snow=new Flurries(T,scene),rain=new PlushRain(T,R,geo,toyMaterials(T).flying,seed,light);
 const raycaster=new T.Raycaster();
 let layout=null,land=null,t=0,shine=-10,zoom=1,targetZoom=1,pan=0,targetPan=0,previousWidth=0,previousHeight=0;
 function dimension(w,h,adaptive=false){
  if(!adaptive){previousWidth=w;previousHeight=h}
  layout=frameCamera(w,h,cam,zoom,pan);
  glimmer.size(layout.units);
  if(!adaptive){
   if(land){land.dispose();land=null}
   land=landscape(T,town,layout);meadow.arrange(layout,land.terrain);

  }
  land.resize(layout.units);land.time(1.53,0);board.bake(layout);
  snow.layout(layout);rain.layout(layout,meadow);
 }
 function animate(dt){
  t+=dt;
  if(Math.abs(zoom-targetZoom)>.00025||Math.abs(pan-targetPan)>.00025){
   pan=mix(pan,targetPan,1-Math.exp(-18*dt));
   zoom=mix(zoom,targetZoom,1-Math.exp(-8*dt));dimension(previousWidth,previousHeight,true);
  }
  const pulse=clamp(1-(t-shine)/3)+music.pulse()*.66;
  shader.U.clock.value=t;shader.U.warm.value=pulse;
  tree.update(t,dt);glimmer.time(t,pulse);rain.update(t,dt);meadow.step(dt,rain.mode,t<rain.until,rain.full);snow.update(t,dt);
 }
 renderer.info.autoReset=false;
 function draw(){renderer.info.reset();meadow.prepare();renderer.render(scene,cam);rain.draw(renderer)}
 function pick(u,v){
  const pos=new T.Vector2(u*2-1,1-v*2);raycaster.setFromCamera(pos,cam);
  const hits=raycaster.intersectObjects(tree.batches,false);
  if(hits.length){
   const d=hits[0].object.userData.dolls[hits[0].instanceId];tree.hop(d,t,1.21);
   return d.typ;
  }
  return -1;
 }
 return {dimension,draw,animate,rain,meadow,tree,pick,scene,cam,shader,
   push(x,kind=-1){return rain.drop(x,kind)},
   clear(){shine=-20;return rain.clear()+meadow.reset()},
   party(){shine=t;tree.dance(t);rain.shower(t);meadow.timer=.004;snow.surge(t)},
   reset(instant=false){tree.home(instant);targetZoom=1;targetPan=0;if(instant){zoom=1;pan=0;dimension(previousWidth,previousHeight,true)}},
   zoom(k,instant=false){
    targetZoom=clamp(k,.955,2.05);this.shift(0,false);
    if(instant){zoom=targetZoom;pan=targetPan;dimension(previousWidth,previousHeight,true)}
   },
   shift(d,instant=false){
    const bound=Math.max(0,(targetZoom-1.065)*.449);
    targetPan=clamp(targetPan+d,-bound,bound);
    if(instant){pan=targetPan;dimension(previousWidth,previousHeight,true)}
   },
   get zoomLevel(){return targetZoom},get layout(){return layout},get t(){return t}
 };
}

// Cache the village with its depth. Reprojection only runs on a lens change.
// The depth survives the blur pass, so a falling figure can pass behind a lamp or a roof.
function backdrop(T,renderer,scene,town,camera,light){
 let rt;
 const u={photo:{value:null},depthMap:{value:null},stepUV:{value:new T.Vector2()},lens:{value:new T.Vector2()},scale:{value:1}};
 const material=new T.ShaderMaterial({
  uniforms:u,depthWrite:true,depthTest:true,depthFunc:T.AlwaysDepth,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:[
   'varying vec2 coord;uniform vec2 stepUV,lens;uniform sampler2D photo;uniform highp sampler2D depthMap;uniform float scale;',
   'void main(){float d=texture2D(depthMap,coord).r;float z=lens.y/(d*2.-1.+lens.x);',
   'gl_FragDepth=d; vec3 c=texture2D(photo,coord).rgb;',
   'float k=smoothstep(19.,28.,z);',
   'if(d<.99999&&k>.008){vec3 sum=c*1.31;',
   'for(int i=0;i<12;i++){float a=float(i)*2.39996;float r=sqrt((float(i)+.61)/12.);',
   'vec2 dp=vec2(cos(a),sin(a))*stepUV*scale*k*(3.71*r);',
   'sum+=texture2D(photo,coord+dp).rgb;}',
   'c=mix(c,sum/13.31,min(1.,.3+k*1.5));',
   'c=mix(c,vec3(.062,.224,.403),.35*k*smoothstep(.17,.53,coord.y));}',
   'vec2 s=coord*2.-1.;float edge=pow(dot(s,s)*.5,1.92);',
   'c*=1.-.23*edge;c+=vec3(.046,.006,.044)*edge;',
   'gl_FragColor=vec4(c,1.);}'
  ].join('\n')});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
 quad.renderOrder=-900;quad.frustumCulled=false;scene.add(quad);
 function bake(f){
  const w=f.w,h=f.h;
  if(!rt||rt.width!==w||rt.height!==h){
   if(rt)rt.dispose();
   rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,samples:light?0:Math.min(renderer.capabilities.maxSamples,4)});
   rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
   u.stepUV.value.set(1/w,1/h);u.scale.value=Math.min(1.8,h/845);
  }
  renderer.setRenderTarget(rt);renderer.render(town,camera);renderer.setRenderTarget(null);
  u.depthMap.value=rt.depthTexture;u.photo.value=rt.texture;
  u.lens.value.set(camera.projectionMatrix.elements[10],camera.projectionMatrix.elements[14]);
 }
 return {bake};
}

// One native audio element. Every tap acts on the same player.
function snowMusic(sources,score){
 const song=document.getElementById('bgm'),hud=document.getElementById('lyrics');
 const bars=[...hud.querySelectorAll('b')],buffer={},root={harp:71.89,bell:80};
 let ctx,bus;
 const envelope=Uint8Array.from(atob(score.levels),c=>c.charCodeAt(0));
 let desired=false,active=false,frame=0,level=0,sequence=0,timer,wasHidden=false,channel;
 let onStatus=()=>{};
 song.volume=.59;song.muted=true;
 try{
  channel=new BroadcastChannel('miku-fufu-christmas-music');
  channel.onmessage=e=>{if(e.data==='playing'&&desired)stop()};
 }catch{}
 function meter(){
  cancelAnimationFrame(frame);
  if(!active||document.hidden)return;
  const t=song.currentTime,a=Math.floor(t*20);
  const value=((envelope[a]||0)*(1-(t*20-a))+(envelope[a+1]||0)*(t*20-a))/255;
  level+=(value-level)*(value>level?.68:.19);
  bars.forEach((b,i)=>b.style.transform='scaleY('+(.18+.86*level*(.7+.36*Math.cos(i*2+t*13)))+')');
  frame=requestAnimationFrame(meter);
 }
 function update(state,message=''){
  active=state==='playing';
  hud.hidden=!active;
  document.body.classList.toggle('singing',active);
  if(!active){cancelAnimationFrame(frame);level=0}
  else{clearTimeout(timer);meter()}
  onStatus(desired,state,message);
 }
 function effects(){
  try{
   if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio({latencyHint:'interactive'});
    bus=ctx.createGain();bus.gain.value=.59;bus.connect(ctx.destination);
    for(const id of ['bell','harp']){
     readAsset(sources[id]).then(bytes=>ctx.decodeAudioData(bytes))
      .then(data=>{buffer[id]=data}).catch(()=>{});
    }
   }
   bus.gain.value=.59;ctx.resume().catch(()=>{});
  }catch{/* Music is independent from the effect mixer. */}
 }
 function play(id,n,t,v,span=1.24,pan=0){
  if(!active||!buffer[id]||ctx?.state!=='running')return;
  const q=ctx.createBufferSource(),a=ctx.createGain();
  q.buffer=buffer[id];q.playbackRate.value=2**((n-root[id])/12);
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.005);
  a.gain.setTargetAtTime(.0001,t+span*.44,span*.154);
  q.connect(a);
  if(ctx.createStereoPanner){
   const p=ctx.createStereoPanner();p.pan.value=pan;a.connect(p);p.connect(bus);
  }else a.connect(bus);
  q.start(t);q.stop(t+span+.48);
 }
 function ring(kind=0,run=false){
  if(!active||!ctx)return;
  const t=ctx.currentTime+.01,notes=run?[77,81,84,89,93]:[[77,79,81,84,89][kind%5]];
  notes.forEach((n,i)=>play('harp',n,t+i*.086,.131-i*.013,.95,(i-2)*.14));
  if(run)play('bell',89,t+.19,.055,1);
 }
 function silence(){
  song.muted=true;song.pause();
  if(bus)bus.gain.value=0;
  ctx?.suspend().catch(()=>{});
 }
 function stop(message=''){
  ++sequence;desired=false;wasHidden=false;clearTimeout(timer);
  silence();update('paused',message);
 }
 function change(value){
  if(!value){stop();return}
  desired=true;wasHidden=false;
  const version=++sequence;
  clearTimeout(timer);update('starting');
  const failed=()=>{
   if(desired&&version===sequence&&!document.hidden)stop('音乐未能播放，请重试或用系统浏览器打开');
  };
  try{
   if(song.error)song.load();
   song.muted=false;
   const started=song.play();
   started?.catch(failed);
   effects();
   if(!active)timer=setTimeout(failed,10000);
  }catch{failed()}
 }
 song.addEventListener('playing',()=>{
  if(desired&&!document.hidden&&!song.paused){update('playing');channel?.postMessage('playing')}
  else song.pause();
 });
 song.addEventListener('pause',()=>{
  if(desired&&song.paused&&!document.hidden&&!wasHidden)stop();
 });
 song.addEventListener('error',()=>{
  if(desired)stop('音乐加载失败，请重试');
 });
 function visible(on){
  if(!desired)return;
  if(!on){
   wasHidden=true;++sequence;clearTimeout(timer);silence();update('hidden');
  }else if(wasHidden)change(true);
 }
 window.addEventListener('pagehide',()=>stop());
 function state(){
  return {active,status:active?'running':desired?'waiting':'off',samples:Number(song.readyState>=2),
   title:score.title,performer:score.performer,seconds:song.currentTime,length:song.duration||0,loop:song.loop,level};
 }
 return {change,ring,visible,state,pulse:()=>level,listen:fn=>{onStatus=fn}};
}

// Separate, larger geometry and small in-engine portraits for the wardrobe.
function albumUI({T,make,scene,UI,onChoose,onDialog,motion}){
 const dialog=UI('album'),solo=UI('solo'),portraits=UI('portraits');
 let selected=1,mode=-1,yaw=-.16,tilt=0,start=null,delay=0;
 const renderer=new T.WebGLRenderer({canvas:solo,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setClearColor(0,0);renderer.setPixelRatio(1);
 const camera=new T.PerspectiveCamera(19,1,.1,90),set=new T.Scene();
 const mat=toyMaterials(T).gallery,cache=new Map(),cards=[],photos=[];
 function mesh(i){
  if(!cache.has(i))cache.set(i,new T.Mesh(make(i,true),mat));
  return cache.get(i);
 }
 // Render the nine miniature portraits only once. Face crops never need source photos.
 renderer.setSize(140,140,false);camera.position.set(0,.822,2.62);camera.lookAt(0,.654,0);
 const models=scene.rain.pool;
 for(const [i,style] of styles.entries()){
  const d=new T.Mesh(models[i].geometry,mat);
  if(i===1){camera.position.set(0,.878,3.08);camera.lookAt(0,.743,0)}
  else{camera.position.set(0,.825,2.625);camera.lookAt(0,.668,0)}
  d.rotation.y=-.094;set.add(d);renderer.render(set,camera);set.remove(d);
  const im=new Image();im.src=solo.toDataURL('image/png');im.alt='';im.draggable=false;photos.push(im.src);
  const b=document.createElement('button');b.setAttribute('aria-label',style.name);b.title=style.name;
  b.style.setProperty('--accent',style.accent);b.append(im);b.onclick=()=>select(i);cards.push(b);portraits.append(b);
 }
 renderer.setSize(696,568,false);camera.aspect=696/568;camera.updateProjectionMatrix();
 function display(){
  const m=mesh(selected);m.rotation.set(tilt,yaw,0,'YXZ');renderer.render(set,camera);
 }
 function select(k){
  selected=(k+styles.length)%styles.length;const style=styles[selected];yaw=-.144;tilt=0;
  set.clear();set.add(mesh(selected));
  camera.position.set(0,style.height*.5+.455,style.height*3.58);
  camera.lookAt(0,style.height*.485,-.016);
  UI('folio').textContent=String(selected+1).padStart(2,'0')+' / '+String(styles.length).padStart(2,'0');
  UI('albumname').textContent=style.name;UI('about').textContent=style.caption;
  cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  display();delay=performance.now()+1000;
 }
 function updateAvatars(k){
  mode=k;
  const avatars=UI('avatars');avatars.replaceChildren();
  for(const i of k>=0?[k]:[4,1,0]){
   const img=new Image();img.src=photos[i];img.alt='';img.draggable=false;avatars.append(img);
  }
  const name=k<0?'随机飘落':styles[k].name;
  UI('which').textContent=name;UI('collection').title='更换飘落款式';
  UI('collection').setAttribute('aria-label','更换飘落款式，当前'+name);
 }
 updateAvatars(-1);
 function open(){
  dialog.showModal();dialog.scrollTop=0;onDialog(true);
  select(mode<0?selected:mode);UI('close').focus({preventScroll:true});
 }
 function close(){if(dialog.open)dialog.close()}
 dialog.addEventListener('close',()=>onDialog(false));
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 UI('closet').onclick=UI('collection').onclick=open;
 UI('close').onclick=close;UI('prev').onclick=()=>select(selected-1);UI('next').onclick=()=>select(selected+1);
 function choose(k){updateAvatars(k);close();onChoose(k)}
 UI('use').onclick=()=>choose(selected);UI('any').onclick=()=>choose(-1);
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));
  }
 });
 solo.onpointerdown=e=>{solo.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,yaw,tilt}};
 solo.onpointermove=e=>{
  if(!start)return;
  yaw=start.yaw+(e.clientX-start.x)*.014;tilt=clamp(start.tilt+(e.clientY-start.y)*.008,-.5,.56);display();
 };
 solo.onlostpointercapture=()=>{start=null;delay=performance.now()+4400};
 solo.ondblclick=()=>select(selected);
 function tick(dt,now){if(!start&&now>delay&&dialog.open&&motion()){yaw+=dt*.42;display()}}
 return {open,close,select,tick,choose,photos,dialog,renderer,get selected(){return selected}};
}

async function init(make,cfg,R){
 const UI=id=>document.getElementById(id),canvas=UI('field');
 const test=new URLSearchParams(location.search).get('test')==='1';
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
 const device=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'WebGL 2';
 const soft=/SwiftShader|llvmpipe|software/i.test(device);
 const touch=matchMedia('(pointer:coarse)').matches;
 const low=soft||/Mali|Adreno|Intel|Mobile/i.test(device);
 const pixelBudget=soft?435000:low?1090000:touch?1320000:2016000;
 const seed=test?220:crypto.getRandomValues(new Uint32Array(1))[0];
 const music=snowMusic(cfg.audio,cfg.score),scene=createWorld(renderer,make,seed,touch||low,R,music);
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,modal=false,live=!test;
 let countdown=0,feedback=0,audioOn=false,dirty=true,frameId=0,disposed=false,old=0,acc=0;
 let simSteps=0,draws=0,waiting=0,width=0,height=0;
 const dt=1/60,limit=soft?18:low?36:60;
 const requestedRate=()=>modal?30:limit;
 function icon(id,key,label,val){
  const btn=UI(id);btn.title=label;btn.setAttribute('aria-label',label);
  if(val!==undefined)btn.setAttribute('aria-pressed',String(val));
  btn.querySelector('use').setAttribute('href','#'+key);
 }
 function notify(text,time=1740){
  const toast=UI('toast');toast.textContent=text;toast.hidden=false;
  clearTimeout(feedback);feedback=setTimeout(()=>toast.hidden=true,time);
 }
 function pausedUI(){
  icon('hold',paused?'play':'pause',paused?'继续飘落':'暂停飘落',paused);
  UI('world').classList.toggle('paused',paused);
 }
 function drawingSize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  const s=Math.min(Math.max(devicePixelRatio,low?1:1.2),2.2,Math.sqrt(pixelBudget/(w*h)));
  return [Math.max(96,Math.round(w*s)),Math.max(96,Math.round(h*s))];
 }
 function resize(){
  const [w,h]=drawingSize();
  const css=UI('world').style;
  if(matchMedia('(max-aspect-ratio:19/20)').matches){
   // Keep a clear strip of sky between the lettering and the top hat on small phones and tablets.
   const top=Math.max(52,innerHeight*.067);
   const head=.507-.5*Math.min(.574,innerWidth/innerHeight*.985);
   const maxWidth=(innerHeight*(head-.014)-top)/.79;
   css.setProperty('--titleW',Math.max(76,Math.min(innerWidth*.57,innerHeight*.261,maxWidth))+'px');
   css.setProperty('--titleY',top+'px');
  }else{css.removeProperty('--titleW');css.removeProperty('--titleY')}
  if(w===width&&h===height)return;
  width=w;height=h;
  renderer.setSize(w,h,false);scene.dimension(w,h);scene.animate(0);scene.draw();
  UI('hint').style.setProperty('--cx',scene.layout.cx*100+'%');
  UI('hint2').textContent=touch?'双指缩放':'滚轮缩放';
  dirty=false;
 }
 function requestResize(){
  clearTimeout(waiting);waiting=setTimeout(()=>{resize();schedule()},92);
 }
 window.addEventListener('resize',requestResize);
 let prevCount=-1,wasFull=false;
 function counter(){
  const r=scene.rain,far=scene.meadow.items.length,n=r.bodies.length+far,full=r.full;
  if(prevCount!==n){
   UI('total').textContent=n;UI('total').hidden=!n;
   UI('sweep').title='清理布偶（C）　近景 '+r.bodies.length+' 只 · 远景 '+far+' 只';
   prevCount=n;
  }
  const c=UI('world').classList;
  c.toggle('drift',r.landings>=2);
  c.toggle('crowded',r.bin.fill>.54);
  c.toggle('covered',r.bin.fill>.8);
  if(wasFull!==full){
   wasFull=full;
   if(full)notify('堆满啦！点「清理」让圣诞树回来',3000);
  }
 }
 function draw(){
  scene.draw();dirty=false;draws++;counter();
  UI('world').classList.toggle('near',scene.zoomLevel>1.08);
 }
 function step(){
  scene.animate(dt);simSteps++;
 }
 function frame(now){
  frameId=0;
  if(document.hidden||disposed)return;
  const elapsed=Math.min(100,Math.max(0,now-(old||now)));
  if(elapsed+1.25>=1000/requestedRate()||dirty||!old){
   old=now;
   if(modal){album.tick(elapsed*.001,now)}
   else if(!paused&&live){
    acc+=elapsed/1000;
    while(acc>=dt-.00001){step();acc-=dt}
    draw();
   }else if(dirty){scene.animate(0);draw()}
  }
  schedule();
 }
 function schedule(){
  const resting=scene.rain.full&&scene.rain.bin.fixed===scene.rain.bodies.length&&!scene.meadow.active;
  if(!frameId&&!document.hidden&&!disposed&&(dirty||live&&!paused&&(modal||!resting)))frameId=requestAnimationFrame(frame);
 }
 function refresh(){dirty=true;if(!live){scene.animate(0);draw()}else schedule()}
 function pause(value){paused=value;pausedUI();old=0;if(!value||!live)refresh()}
 function wake(){if(paused)pause(false)}
 function throwOne(u,kind=-1){
  if(scene.rain.full){notify("布偶已堆满，点「清理」重新开始");return}
  wake();scene.push(clamp(u,.045,.955),kind);music.ring(kind<0?0:kind);refresh();
 }
 function party(){
  if(scene.rain.full){notify("布偶已堆满，点「清理」重新开始");return}
  wake();scene.party();music.ring(1,true);refresh();
  UI('pour').classList.remove('busy');void UI('pour').offsetWidth;UI('pour').classList.add('busy');
  clearTimeout(countdown);countdown=setTimeout(()=>UI('pour').classList.remove('busy'),4830);
 }
 resize();
 const album=albumUI({T,make,scene,UI,motion:()=>!paused&&live,
  onChoose(k){
   scene.rain.mode=k;wake();if(scene.rain.full){notify('款式已选好，清理后就会飘落');refresh();return}scene.rain.drop(.51,k);scene.rain.drop(.752,k);
   music.ring(k<0?1:k);notify(k<0?'九款布偶随机飘落':'只飘落「'+styles[k].name+'」');refresh();
  },
  onDialog(open){modal=open;old=0;dirty=!open;schedule()}
 });
 const pointers=new Map();
 let action=null,pinch=0,initialZoom=1;
 const distance=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){pinch=distance();initialZoom=scene.zoomLevel;action.dragged=true;return}
  if(pointers.size>1)return;
  scene.tree.start();action={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,lastY:e.clientY,t:e.timeStamp,dragged:false};
 });
 canvas.addEventListener('pointermove',e=>{
  if(!action||!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>=2){
   if(pinch>3){scene.zoom(initialZoom*distance()/pinch,paused||!live);refresh()}
   return;
  }
  if(action.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  if(!action.dragged&&Math.hypot(x-action.x,y-action.y)<5)return;
  const k=Math.PI*1.62/Math.min(innerWidth,innerHeight);
  action.dragged=true;
  const dx=k*(x-action.last);scene.tree.drag(dx,dx/Math.max(.011,(e.timeStamp-action.t)/1000)*.46);
  if(scene.zoomLevel>1.065)scene.shift((y-action.lastY)/innerHeight,paused||!live);
  action.t=e.timeStamp;action.last=x;action.lastY=y;refresh();
 });
 function end(e,click){
  if(!action||!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);if(pointers.size){
   const [id,start]=pointers.entries().next().value;action.id=id;action.last=start.x;action.lastY=start.y;action.t=e.timeStamp;action.dragged=true;return;
  }
  scene.tree.end();
  if(!action.dragged&&click){
   const u=e.clientX/innerWidth,v=e.clientY/innerHeight;
   const selected=scene.pick(u,v);
   throwOne(u,scene.rain.mode>=0?scene.rain.mode:selected);
  }
  action=null;refresh();
 }
 canvas.addEventListener('pointerup',e=>end(e,true));
 canvas.addEventListener('pointercancel',e=>end(e,false));
 canvas.addEventListener('lostpointercapture',e=>end(e,false));
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  const k=e.deltaMode===1?.037:.00112;
  scene.zoom(scene.zoomLevel*Math.exp(-clamp(e.deltaY*k,-.33,.33)),paused||!live);refresh();
 },{passive:false});
 function home(){scene.reset(paused||!live);refresh()}
 function clearRain(){
  const n=scene.clear();
  clearTimeout(countdown);UI('pour').classList.remove('busy');refresh();counter();
  if(n>0)notify('已清理 '+n+' 只布偶',1220);
 }
 UI('sweep').onclick=clearRain;
 UI('reset').onclick=home;
 UI('pour').onclick=party;
 UI('hold').onclick=()=>pause(!paused);
 music.listen((requested,state,message)=>{
  audioOn=requested;
  const label=requested?'关闭音乐':'开启音乐';
  UI('music-label').textContent=label;
  icon('sound',requested?'note':'mute',label,requested);
  UI('sound').setAttribute('aria-busy',String(state==='starting'));
  if(message)notify(message,3500);
 });
 UI('sound').onclick=()=>music.change(!audioOn);
 UI('full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
   else notify('当前浏览器没有提供全屏模式');
  }catch(err){notify('请在浏览器菜单中切换全屏')}
 };
 document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  icon('full',on?'exit':'enter',on?'退出全屏':'全屏',on);requestResize();
 });
 let cardIndex=0;
 function makeLettering(){
  const el=UI('lettering').cloneNode(true);
  el.setAttribute('width','1000');el.setAttribute('height','790');
  const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(el));
  return image;
 }
 const lettering=makeLettering();
 async function save(){
  UI('postcard').disabled=true;
  try{
   const picture=document.createElement('canvas');picture.width=width;picture.height=height;
   const ctx=picture.getContext('2d');scene.draw();ctx.drawImage(canvas,0,0);
   const b=UI('lettering').getBoundingClientRect(),x=width/innerWidth,y=height/innerHeight;
   await lettering.decode();
   if(!UI('world').classList.contains('near')&&!UI('world').classList.contains('covered')){
    ctx.save();ctx.shadowBlur=12*x;ctx.shadowColor='#0617365e';ctx.shadowOffsetY=5*y;
    ctx.drawImage(lettering,b.left*x,b.top*y,b.width*x,b.height*y);ctx.restore();
   }
   const blob=await new Promise(res=>picture.toBlob(res,'image/png'));
   if(!blob)throw Error('PNG');
   const a=document.createElement('a');a.download='初音圣诞树_'+String(++cardIndex).padStart(2,'0')+'.png';
   const url=URL.createObjectURL(blob);a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);
   notify('贺卡已生成');
  }catch(err){console.warn(err);notify('保存失败，请允许浏览器下载图片')}
  finally{UI('postcard').disabled=false}
 }
 UI('postcard').onclick=save;
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||modal||e.target.closest?.('button')&&['Enter',' '].includes(e.key))return;
  const k=e.key;
  if(k==='ArrowRight'||k==='ArrowLeft'){
   scene.tree.start();scene.tree.drag(k==='ArrowRight'?.32:-.32,0);if(paused||!live)scene.animate(0);scene.tree.end();refresh();
  }else if(k===' '){pause(!paused)}
  else if(k==='r'||k==='R'||k==='Home'||k==='0')home();
  else if(k==='Enter'){party()}
  else if(k==='+'||k==='-'||k==='='){scene.zoom(scene.zoomLevel*(k==='-'?.87:1.143),paused||!live);refresh()}
  else if(k==='g'||k==='G'){album.open()}
  else if(k==='c'||k==='C'){clearRain()}
  else return;
  e.preventDefault();
 });
 document.addEventListener('visibilitychange',()=>{
  old=0;music.visible(!document.hidden);
  if(document.hidden){cancelAnimationFrame(frameId);frameId=0}else schedule();
 });
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;notify('渲染已暂停，正在恢复画面…',16000)});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 pausedUI();draw();
 UI('prep').hidden=true;
 if(test){
  const state=()=>({t:scene.t,tree:scene.tree.items.length,styleCounts:scene.tree.batches.map(x=>x.count),
   angles:scene.tree.yaw,device,soft,limit,paused,modal,live,selected:album.selected,mode:scene.rain.mode,fields:scene.rain.bodies.length,
   falling:scene.rain.bodies.filter(q=>q.steps===0).length,spawned:scene.rain.total,landed:scene.rain.landings,pile:scene.rain.bin.stats(),far:scene.meadow.stats(),music:music.state(),
   canvas:[width,height],seed,draws,simSteps,zoom:scene.zoomLevel,render:{...renderer.info.render},memory:{...renderer.info.memory}});
  window.__test={scene,renderer,album,make,styles,draw(){resize();scene.animate(0);draw()},state,
   advance(sec){for(let n=0;n<Math.round(sec*60);n++)step();draw();return state()},
   live(v){old=0;live=v;if(!v){cancelAnimationFrame(frameId);frameId=0}else schedule()},
   sync(){const px=new Uint8Array(4);gl.readPixels(30,30,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return Array.from(px)}
  };
 }
 schedule();
}


async function readAsset(url){
 const response=await fetch(url);
 if(!response.ok)throw new Error('Resource '+url+' '+response.status);
 return response.arrayBuffer();
}
async function inflate(url){
 const bytes=await readAsset(url);
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
}
async function loadPhysics(){
 const mod=await inflate('./rapier.bin');
 const url=URL.createObjectURL(new Blob([mod],{type:'text/javascript'}));
 try{const {default:R}=await import(url);await R.init();return R}
 finally{URL.revokeObjectURL(url)}
}
try{
 const cfg=JSON.parse(document.getElementById('setup').textContent);
 const [bytes,R]=await Promise.all([inflate('./panels.bin'),loadPhysics()]);
 await init(createWardrobe(T,cfg.panels,new Uint8Array(bytes)),cfg,R);
}catch(error){window.fail(error.message)}
