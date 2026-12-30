// Mặt đất Titan: vách đá phân tầng, cồn cát, hồ + sông mêtan, sương, bóng Sao Thổ, robot tám cánh quạt.
uniform vec3 uSun, uSunCol, uSkyTop, uSkyHor, uFogCol, uSandA, uSandB, uSat, uMistCol, uLampPos, uLampDir;
uniform float uFogK, uSatR, uSatA, uLake, uCliff, uDrop, uDuneH, uMist, uMistY, uLampI, uSpin, uCraftYaw;
uniform vec2 uScroll;
uniform float uDuneRot, uCool, uShFloor, uOpen;
uniform vec4 uGlow;
uniform vec4 uCraft, uBlob;
vec3 skyAt(vec3 rd){
  float y=max(rd.y,0.);
  vec3 col=mix(uSkyHor,uSkyTop,pow(smoothstep(0.,.62,y),.65));
  float m=max(dot(rd,uSun),0.);
  col+=uSunCol*(pow(m,90.)*.35+pow(m,8.)*.16);
  if(uSatA>0.){                                   // Sao Thổ mờ sau sương
    vec3 c=normalize(uSat), r=normalize(cross(c,vec3(0.,1.,0.))), u=cross(r,c);
    vec2 q=vec2(dot(rd,r),dot(rd,u))/uSatR; float front=step(0.,dot(rd,c));
    q=mat2(.93,.36,-.36,.93)*q;
    float d=length(q), disc=smoothstep(1.04,.93,d);
    float rr=length(vec2(q.x,q.y*3.4)), ring=smoothstep(1.3,1.42,rr)*smoothstep(2.35,2.15,rr)*(1.-.65*smoothstep(.06,0.,abs(rr-1.9)));
    ring*=1.-disc*step(0.,q.y);
    float bands=.82+.18*sin(q.y*13.+sin(q.y*5.)*2.);
    float lit=smoothstep(-.9,.7,q.x+q.y*.4);
    col=mix(col,vec3(1.0,.74,.46)*bands*(.45+.75*lit),disc*uSatA*front);
    col=mix(col,vec3(1.05,.82,.56),ring*uSatA*.85*front);
  }
  float gl=max(dot(rd,uGlow.xyz),0.);
  col+=vec3(1.0,.72,.40)*uGlow.w*(pow(gl,90.)*.55+pow(gl,20.)*.22);
  float band=fb(vec3(rd.x*2.2,rd.y*19.,rd.z*2.2),4);
  col*=1.+(band-.5)*.42*smoothstep(.55,0.,y);
  return col;
}
float nzp(vec3 x){                               // nhiễu trơn nội suy đủ chính xác (không lộ bậc 8 bit của GPU)
  vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); ivec3 a=ivec3(i)&63, b=(ivec3(i)+1)&63;
  float v000=texelFetch(uN,a,0).r, v100=texelFetch(uN,ivec3(b.x,a.y,a.z),0).r, v010=texelFetch(uN,ivec3(a.x,b.y,a.z),0).r,
        v110=texelFetch(uN,ivec3(b.x,b.y,a.z),0).r, v001=texelFetch(uN,ivec3(a.x,a.y,b.z),0).r, v101=texelFetch(uN,ivec3(b.x,a.y,b.z),0).r,
        v011=texelFetch(uN,ivec3(a.x,b.y,b.z),0).r, v111=texelFetch(uN,b,0).r;
  return mix(mix(mix(v000,v100,f.x),mix(v010,v110,f.x),f.y), mix(mix(v001,v101,f.x),mix(v011,v111,f.x),f.y), f.z);
}
float ground(vec2 xz){
  vec2 p=xz+uScroll;
  if(uLake>0.){
    float h=(fb(vec3(p*.055,2.),4)-.33)*6.+(nz(vec3(p*.33,5.))-.5)*.7;
    float bend=sin(p.y*.085)*9.+(nz(vec3(p.y*.07,3.,1.))-.5)*16.;
    float river=abs(p.x-bend)-2.3-(nz(vec3(p*.4,7.))-.5)*1.8;
    float branch=abs(p.x+p.y*.55-6.-(nz(vec3(p.y*.11,9.,1.))-.5)*13.)-1.3;
    branch=min(branch, abs(p.x-p.y*.62-13.-(nz(vec3(p.y*.13,2.,5.))-.5)*14.)-1.0);
    float net=(abs(fb(vec3((p+(nz(vec3(p*.12,3.))-.5)*9.)*.040,8.),3)-.5)-.024)*40.;       // mạng sông nhánh
    h=min(h,min(min(river,branch)*.42, net*.55));
    float lake=length((p-vec2(-3.,-68.))*vec2(.8,1.))-19.-(fb(vec3(p*.09,4.),3)-.5)*30.;
    h=min(h,lake*.22);
    if(uOpen>0.) h=mix(h,-1.6,smoothstep(uOpen+9.,uOpen,length(xz)));      // vùng gần máy luôn là mặt lỏng
    return h;
  }
  float cr=cos(uDuneRot), sr=sin(uDuneRot); p=vec2(cr*p.x-sr*p.y, sr*p.x+cr*p.y);
  float w=nzp(vec3(p*.028,0.));
  float f=p.x*.085+p.y*.034+w*2.6+nzp(vec3(p*.09,4.))*.35;
  float s=fract(f);
  float prof=smoothstep(0.,.70,s)*(1.-smoothstep(.70,1.,s));
  float h=prof*uDuneH*(.55+.9*nzp(vec3(p*.021,8.)));
  h+=(nzp(vec3(p*.19,1.))-.5)*.55+(nzp(vec3(p*.7,3.))-.5)*.08;
  return h-uDrop;
}
float cliffSdf(vec3 p){                              // khối đá tảng gồ ghề, mép trên lởm chởm
  float yy=p.y*.85+(nz(vec3(p.x*.3,p.y*.2,p.z*.3))-.5)*1.6, id=floor(yy), f=fract(yy);
  float ledge=smoothstep(.0,.18,f)*(1.-smoothstep(.55,.85,f))*(.2+.9*nz(vec3(id*7.1,p.z*.3,id)));
  float big=fb(p*.55+vec3(3.),3)-.5, crease=abs(nz(p*1.15)-.5)-.17, fine=(nz(p*4.1)-.5)*.14;
  float low=smoothstep(-.1,-1.4,p.y);
  float edge=uCliff-.85+ledge*.45+big*(.5+1.6*low)+crease*.9*(.35+low)+fine-.45*smoothstep(-.25,-2.6,p.y)+smoothstep(-3.,-14.,p.y)*2.6;
  float top=big*.9+crease*.75+fine-.02-.7*smoothstep(-.6,-3.,p.x)*(nz(vec3(p.x*.5,2.,p.z*.5))-.35);
  float zf=2.2+big*2.6*(.3+low)+crease*1.2*(.3+low)+ledge*.35+fine;
  return max(max(max(p.x-edge, p.y-top), p.z-zf), -13.-p.z+big*5.);
}
float solid(vec3 p){
  float d=(p.y-ground(p.xz))*.55;
  if(uCliff!=0.) d=min(d,cliffSdf(p)*.7);
  return d;
}
float march(vec3 ro, vec3 rd, float tmax){
  float t=.05, last=t;
  for(int i=0;i<230;i++){
    float d=solid(ro+rd*t);
    if(d<.0015*t){ 
      float a=last,b=t; for(int j=0;j<5;j++){ float m=.5*(a+b); if(solid(ro+rd*m)<.0015*m) b=m; else a=m; } return b; }
    last=t; t+=clamp(d,.015+t*.002,4.); if(t>tmax) break;
  }
  return 1e9;
}
float shadow(vec3 p){
  float s=1., t=.35;
  for(int i=0;i<44;i++){ float d=solid(p+uSun*t); s=min(s,clamp(4.5*d/t,0.,1.)); if(s<.02) break; t+=clamp(d*.8,.12,1.6); }
  return s;
}
// ---- robot bay (dáng chung, không logo)
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
float rbox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
vec3 local(vec3 v){ float c=cos(uCraftYaw), s=sin(uCraftYaw); return vec3(c*v.x-s*v.z, v.y, s*v.x+c*v.z); }
vec2 craftSdf(vec3 p){
  float body=rbox(p,vec3(.92,.28,.40),.20);
  body=min(body, length((p-vec3(.82,-.03,0.))*vec3(1.,1.25,1.05))-.33);
  body=min(body, rbox(p-vec3(-1.02,.05,0.),vec3(.22,.17,.24),.06));          // nguồn điện phía đuôi
  body=min(body, cap(p,vec3(.15,.28,0.),vec3(.15,.62,0.),.035));
  body=min(body, length((p-vec3(.15,.66,0.))*vec3(1.,3.,1.))*.33-.085);      // đĩa ăng ten
  vec3 q=vec3(p.x, p.y, abs(p.z));
  float legs=min(cap(q,vec3(-.8,-.66,.52),vec3(.8,-.66,.52),.045), cap(q,vec3(.45,-.22,.30),vec3(.55,-.66,.52),.04));
  legs=min(legs, cap(q,vec3(-.45,-.22,.30),vec3(-.55,-.66,.52),.04));
  vec3 a=vec3(abs(p.x),p.y,abs(p.z));
  float arm=cap(a,vec3(.55,.02,.25),vec3(1.30,.06,.92),.065);
  float motor=max(length(a.xz-vec2(1.30,.92))-.11, abs(a.y-.05)-.24);
  float lamp=length(vec3(p.x-1.10, p.y+.08, abs(p.z)-.17))-.085;
  vec2 r=vec2(body,1.);
  float m=min(min(legs,arm),motor); if(m<r.x) r=vec2(m,2.);
  if(lamp<r.x) r=vec2(lamp,3.);
  return r;
}
float craftHit(vec3 ro, vec3 rd, out vec3 col){
  col=vec3(0.);
  if(uCraft.w<=0.) return 1e9;
  vec3 o=local(ro-uCraft.xyz)/uCraft.w, d=local(rd);
  float b=dot(o,d), c=dot(o,o)-6.3, di=b*b-c; if(di<0.) return 1e9;
  float t=max(-b-sqrt(di),0.), end=-b+sqrt(di);
  for(int i=0;i<110;i++){
    vec3 p=o+d*t; vec2 h=craftSdf(p);
    if(h.x<.0025){
      vec2 e=vec2(.004,0.);
      vec3 n=normalize(vec3(craftSdf(p+e.xyy).x-craftSdf(p-e.xyy).x, craftSdf(p+e.yxy).x-craftSdf(p-e.yxy).x, craftSdf(p+e.yyx).x-craftSdf(p-e.yyx).x));
      vec3 s=local(uSun); float nl=max(dot(n,s),0.), fr=pow(max(1.-abs(dot(n,d)),0.),2.2);
      vec3 base = h.y<1.5 ? vec3(.86,.78,.60) : vec3(.06,.07,.10);
      if(h.y<1.5){ base*=1.-.5*smoothstep(.02,0.,abs(p.y+.02))-.35*smoothstep(.016,0.,abs(fract(p.x*2.1)-.5)*.5);
        base*=.9+.2*hash13(vec3(floor(p.x*3.),floor(p.y*5.),floor(p.z*4.))); }
      col=base*(.22+.55*nl+.28*max(n.y,0.))+uSkyHor*fr*.9+vec3(.5,.7,1.)*pow(max(dot(reflect(d,n),s),0.),30.)*.8;
      if(h.y>2.5) col=vec3(5.,5.2,5.6);
      return t*uCraft.w;
    }
    t+=h.x*.85; if(t>end) break;
  }
  return 1e9;
}
vec3 rotors(vec3 ro, vec3 rd, float tmax, vec3 col){
  if(uCraft.w<=0.) return col;
  vec3 o=local(ro-uCraft.xyz)/uCraft.w, d=local(rd);
  for(int i=0;i<8;i++){
    vec2 c=vec2((i&1)==0?1.30:-1.30, (i&2)==0?.92:-.92); float y=(i&4)==0?.30:-.19;
    float t=(y-o.y)/d.y; if(t<0. || t*uCraft.w>tmax) continue;
    vec2 q=(o+d*t).xz-c; float r=length(q); if(r>.80) continue;
    float a=atan(q.y,q.x)-uSpin*(((i&1)^((i>>1)&1))==0?1.:-1.)-float(i);
    float blade=pow(abs(cos(a)),26.)*smoothstep(.80,.74,r)*smoothstep(.05,.14,r);
    float veil=.10*smoothstep(.80,.70,r)+.30*smoothstep(.022,0.,abs(r-.775));
    col=mix(col, vec3(.55,.58,.62)+uSkyHor*.3, clamp(blade*.72+veil,0.,.85));
  }
  return col;
}
float lampAt(vec3 p){
  vec3 L=p-uLampPos; float d=length(L);
  return uLampI*smoothstep(.86,.97,dot(L/d,normalize(uLampDir)))*60./(20.+d*d);
}
void main(){
  vec3 ro=uPos, rd=camRay();
  vec3 ccol; float tc=craftHit(ro,rd,ccol);
  float t=march(ro,rd,260.);
  vec3 sk=skyAt(rd), col=sk;
  float tw = (uLake>0. && rd.y<0.) ? -ro.y/rd.y : 1e9;
  if(tw<t && tw<400.){                                   // mặt mêtan lỏng: gương tối, gợn rất nhẹ
    t=tw; vec3 p=ro+rd*t; vec2 q=p.xz+uScroll;
    vec2 g=vec2(nz(vec3(q*.55,uTime*.35))-.5, nz(vec3(q*.55+9.,uTime*.35))-.5)*.075
          +vec2(nz(vec3(q*1.9,uTime*.8))-.5, nz(vec3(q*1.9+4.,uTime*.8))-.5)*.040
          +vec2(0., sin(q.y*2.2+nz(vec3(q*.25,1.))*11.+uTime*1.6))*.016;
    vec3 n=normalize(vec3(g.x,1.,g.y)), r=reflect(rd,n); r.y=abs(r.y);
    float fr=.46+.54*pow(1.-max(dot(n,-rd),0.),2.);
    float th=march(p+vec3(0.,.02,0.),r,70.);
    vec3 refl = th<70. ? mix(uSandA*.35,uFogCol,1.-exp(-(t+th)*uFogK)) : skyAt(r)*.80;
    col=refl*fr*mix(vec3(.30,.24,.46),vec3(.80,.62,.60),smoothstep(.04,0.,r.y))+vec3(.006,.003,.012);
    col+=uSunCol*(pow(max(dot(r,uSun),0.),240.)*.9+pow(max(dot(r,uSun),0.),28.)*.16);   // vệt nắng lấp lánh
    float depth=-ground(p.xz);
    col*=mix(.32,1.,smoothstep(0.,.45,depth));             // mép bờ sáng mảnh
    col=mix(col,uFogCol,1.-exp(-t*uFogK*.8));
  } else if(t<1e8){
    vec3 p=ro+rd*t; vec2 e=vec2(.012+.0015*t,0.);
    vec2 eg=vec2(.17+.0015*t,0.);        // rộng hơn bậc nội suy 8 bit của texture nhiễu (nếu không sẽ lộ lưới ô)
    vec3 n; bool rock = uCliff!=0. && cliffSdf(p)*.7 < (p.y-ground(p.xz))*.55;
    if(rock) n=normalize(vec3(cliffSdf(p+e.xyy)-cliffSdf(p-e.xyy), cliffSdf(p+e.yxy)-cliffSdf(p-e.yxy), cliffSdf(p+e.yyx)-cliffSdf(p-e.yyx)));
    else n=normalize(vec3(ground(p.xz-eg.xy)-ground(p.xz+eg.xy), 2.*eg.x, ground(p.xz-eg.yx)-ground(p.xz+eg.yx)));
    vec3 alb;
    if(rock){
      float yy=p.y*1.35+(nz(vec3(p.x*.3,p.y*.2,p.z*.3))-.5)*1.1;
      alb=mix(uSandA,uSandB,.25+.75*nz(vec3(floor(yy)*3.7,.5,p.z*.2)))*(.75+.5*nz(p*7.));
      alb*=1.-.45*smoothstep(.10,0.,abs(fract(yy)-.04));
      alb=mix(alb,uSandB*1.35,smoothstep(.75,.95,n.y)*.55);
    } else {
      vec2 q=p.xz+uScroll;
      float rip=sin(q.x*2.7+q.y*1.15+fb(vec3(q*.33,2.),3)*15.)*smoothstep(.30,.68,nz(vec3(q*.27,5.)));
      n=normalize(n+vec3(rip*.075,0.,rip*.032)*smoothstep(26.,9.,t));
      alb=mix(uSandA,uSandB,smoothstep(.3,.75,nz(vec3(q*.06,6.))))*(.90+.2*fb(vec3(q*.9+q.yx*.37,1.),3));
      if(uLake>0.) alb*=mix(.22,1.,smoothstep(.0,1.1,p.y));       // bờ ướt sẫm
    }
    float sh=max(shadow(p+n*.04+vec3(0.,.05+.002*t,0.)),uShFloor);
    if(uBlob.w>0.){ float bd=length((p.xz-uBlob.xy)*vec2(1.,1.6))/uBlob.z; sh*=1.-uBlob.w*smoothstep(1.,.25,bd); alb*=1.-.45*uBlob.w*smoothstep(1.,.2,bd); }
    float nl=max(dot(n,uSun),0.);
    float ao=clamp(.55+.45*solid(p+n*.6)/.33,0.,1.);
    col=alb*(uSunCol*nl*sh*2.3+mix(uSkyTop,uSkyHor,.4)*(.35+.45*n.y)*ao);
    col+=uSkyHor*pow(1.-max(dot(n,-rd),0.),4.)*.16*(.4+.6*sh);
    col=mix(col, col*vec3(.42,.62,1.15)+vec3(.004,.016,.046), uCool*smoothstep(-.5,-4.5,p.y));     // chân vách ngả xanh lạnh
    if(uLampI>0.){ vec3 ld=normalize(uLampPos-p); col+=alb*vec3(2.6,2.7,3.0)*lampAt(p)*(.3+max(dot(n,ld),0.))+vec3(.03)*lampAt(p); }
    col=mix(col,mix(uFogCol,sk,smoothstep(60.,200.,t)),1.-exp(-t*uFogK));
  }
  float th=min(t,tc);
  if(tc<t){ col=mix(ccol,uFogCol,1.-exp(-tc*uFogK*.25)); }
  col=rotors(ro,rd,th,col);
  if(uMist>0.){                                        // sương khối (kiểu mây cosmos-3): nhiều lớp xoáy
    float end=min(th,48.), dt=end/26., T=1.; vec3 acc=vec3(0.);
    float j=hash13(vec3(gl_FragCoord.xy,uJit.x*91.));
    for(int i=0;i<26;i++){
      float s=(float(i)+j)*dt; vec3 p=ro+rd*s;
      vec3 q=p*.17+vec3(uTime*.20+uScroll.x*.17,0.,uScroll.y*.17);
      q+=(nz(q*1.7)-.5)*.9;
      float d=clamp((fb(q,4)-.46)*4.,0.,1.)*exp(-max(p.y-uMistY,0.)*.35)*uMist*smoothstep(.3,3.,s);
      if(d<=0.) continue;
      vec3 c=uMistCol*(.75+.7*clamp((nz(q*2.3+vec3(0.,.6,0.))-.3)*1.6,0.,1.));
      if(uLampI>0.) c+=vec3(1.,1.02,1.1)*lampAt(p)*.45;
      float a=1.-exp(-d*dt*.55); acc+=T*a*c; T*=1.-a;
    }
    col=acc+T*col;
  }
  if(uCraft.w>0. && uLampI>0.){                        // quầng đèn pha
    for(int s=-1;s<=1;s+=2){
      vec3 lp=uCraft.xyz+vec3(cos(uCraftYaw)*1.16, -.08, -sin(uCraftYaw)*1.16)*uCraft.w
              +vec3(sin(uCraftYaw),0.,cos(uCraftYaw))*float(s)*.17*uCraft.w;
      float k=max(dot(lp-ro,rd),0.), dl=length(ro+rd*k-lp)/uCraft.w;
      col+=vec3(.9,.95,1.1)*(exp(-dl*dl/.012)*1.4+exp(-dl/.28)*.22)*uLampI;
    }
  }
  frag=vec4(col,1.);
}
