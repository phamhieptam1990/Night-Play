// Trong khí quyển: ba tầng mây khối (dò tia + đo bóng về phía nắng), chớp, gió kéo vệt, tàu thăm dò treo dù.
uniform vec3 uSun, uSunCol, uSkyTop, uSkyHor, uDeep, uFogCol, uStretch, uScroll, uHole;
uniform vec3 uH, uTh, uCov, uScale;            // mỗi thành phần = một tầng mây
uniform vec3 uCol0, uCol1, uCol2;
uniform float uDen, uFog, uCurv, uStars, uSteps, uFar, uTower, uBoltI, uBlink, uDip, uRange, uWisp, uCanyon, uLampI, uRough;
uniform vec3 uLamp;
uniform vec4 uBolt, uProbe;                    // vị trí + cỡ
float alt(vec3 p){ return p.y + dot(p.xz,p.xz)/(2.*uCurv); }
float layerD(vec3 p, float h, float H, float Th, float cov, float sc, int oct){
  float y=(h-H)/Th;
  if(y<-1.6 || y>1.6+uTower*1.6) return 0.;
  vec3 q=(p+uScroll)/uStretch;
  float tw=smoothstep(.52,.78,nz(vec3(q.xz*sc*.42,H*3.)));
  if(y>0.) y/=1.+uTower*tw*2.2;
  vec3 qq=q*sc+vec3(0.,H*7.,0.);
  qq+=(nz(qq*1.7)-.5)*.9;                                   // xoáy
  float n=fb(qq,oct);
  if(oct>3) n+=(nz(qq*9.3)-.5)*.085+(nz(qq*23.)-.5)*.045;   // súp lơ sắc ở mép
  if(uRough>0. && oct>3){                                   // xốp: xói mép bằng nhiễu mịn hơn
    float e=nz(qq*5.7)-.5, f=nz(qq*13.1+4.)-.5, g=nz(qq*31.+9.)-.5;
    n+=uRough*(e*.15+f*.095+g*.055);
  }
  float d=(n-(1.-cov))*5.2 - y*y*.95;
  return clamp(d,0.,1.);
}
// trả (mật độ, màu mây)
float dens(vec3 p, out vec3 alb, int oct){
  float h=alt(p);
  float hole=1.;
  if(uHole.z>0.) hole=smoothstep(uHole.z*.55,uHole.z, length(p.xz-uHole.xy)+(nz(p*.9)-.5)*1.4);
  float a=layerD(p,h,uH.x,uTh.x,uCov.x,uScale.x,oct)*hole;
  float b=layerD(p,h,uH.y,uTh.y,uCov.y,uScale.y,oct)*hole;
  float c=layerD(p,h,uH.z,uTh.z,uCov.z,uScale.z,oct);
  if(uCanyon>0.){                                          // hẻm mây: khoét dọc trục nhìn, vách lởm chởm
    float w=uCanyon*(1.+(nz(p*.22)-.5)*.9);
    float k=smoothstep(w*.6,w,abs(p.x-(nz(vec3(p.z*.07,p.y*.09,3.))-.5)*4.));
    a*=k; b*=k; c*=max(k,.0);
  }
  float s=a+b+c;
  alb=(uCol0*a+uCol1*b+uCol2*c)/max(s,1e-4);
  return s*uDen;
}
vec3 skyAt(vec3 rd){
  float y=rd.y+uDip;                          // đo từ mép hành tinh
  vec3 col=mix(uSkyHor,uSkyTop,pow(smoothstep(0.,uRange,y),.6));
  col+=vec3(.55,.66,1.0)*exp(-pow((y-.012)/.016,2.))*min(uDip*6.,1.)*.55;
  col=mix(col,uDeep,smoothstep(.02,-.32,y));
  float m=max(dot(rd,uSun),0.);
  col+=uSunCol*(pow(m,900.)*2.2+pow(m,40.)*.14+pow(m,6.)*.07);
  // dải mây xa nằm ngang, cho nền có tầng
  float band=fb(vec3(rd.x*3.,rd.y*34.,rd.z*3.)+uScroll*.02,4);
  col*=1.+(band-.5)*.55*smoothstep(.35,0.,abs(y));
  if(uStars>0.) col+=space(rd)*uStars*smoothstep(.05,.3,y);
  return col;
}
// ---- tàu thăm dò hình nón + dù
float seg(vec3 p, vec3 a, vec3 b){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
const vec3 CH=vec3(0.,2.35,0.);
vec2 probeSdf(vec3 p){
  // thân: nón tù, đáy là khiên tròn
  float shield=length(p-vec3(0.,1.05,0.))-1.45;
  vec2 q=vec2(length(p.xz),p.y);
  float cone=dot(q-vec2(0.,1.00),normalize(vec2(.80,.60)));
  float body=max(max(shield,cone), p.y-.58)-.03;
  body=min(body, length(vec2(q.x-.93,p.y+.12))-.045);                    // vành khiên nhiệt
  body=min(body, max(length(vec2(q.x,0.))-.20, abs(p.y-.66)-.07));      // cổ gắn dù
  float ant=min(seg(p,vec3(.14,.66,.04),vec3(.52,1.22,.16))-.014, seg(p,vec3(-.10,.66,-.08),vec3(-.34,1.05,-.22))-.014);
  ant=min(ant, length(p-vec3(.52,1.22,.16))-.045);
  vec2 r=vec2(min(body,ant),1.);
  vec3 c=p-CH; float ang=atan(c.z,c.x);
  float gore=abs(sin(ang*6.));
  float fold=sin(ang*36.+sin(c.y*7.)*1.5)*.011*smoothstep(1.3,.4,c.y)+(gore*.11-.04);
  float dome=max(abs(length(c*vec3(1.,1.35,1.))-1.75-fold)-.018, -(c.y-.34));
  dome=min(dome, length(vec2(length(c.xz)-1.70,c.y-.35))-.035);          // viền dù
  if(dome*.74<r.x) r=vec2(dome*.74,2.);
  float line=1e3;
  for(int i=0;i<8;i++){ float a=float(i)*.7854+.2; line=min(line,seg(p,vec3(cos(a)*.24,.60,sin(a)*.24), CH+vec3(cos(a)*1.68,.34,sin(a)*1.68))-.011); }
  if(line<r.x) r=vec2(line,3.);
  return r;
}
vec3 tilt(vec3 v){ float a=.20; v.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*v.xy; return v; }
float probeHit(vec3 ro, vec3 rd, out vec3 col){
  col=vec3(0.);
  if(uProbe.w<=0.) return 1e9;
  vec3 o=tilt((ro-uProbe.xyz)/uProbe.w), d=tilt(rd);
  vec3 oc=o-vec3(0.,1.3,0.); float b=dot(oc,d), c=dot(oc,oc)-9.6, di=b*b-c;
  if(di<0.) return 1e9;
  float t=max(-b-sqrt(di),0.), end=-b+sqrt(di);
  for(int i=0;i<120;i++){
    vec3 p=o+d*t; vec2 h=probeSdf(p);
    if(h.x<.002){
      vec2 e=vec2(.004,0.);
      vec3 n=normalize(vec3(probeSdf(p+e.xyy).x-probeSdf(p-e.xyy).x, probeSdf(p+e.yxy).x-probeSdf(p-e.yxy).x, probeSdf(p+e.yyx).x-probeSdf(p-e.yyx).x));
      vec3 s=tilt(uSun); float nl=max(dot(n,s),0.), fr=pow(max(1.-abs(dot(n,d)),0.),2.5);
      float sp=pow(max(dot(reflect(d,n),s),0.),24.);
      if(h.y<1.5){
        col=vec3(.17,.135,.11)*(.25+1.6*nl)+uSunCol*(fr*.5+sp*.8);
        float an=atan(p.z,p.x), rad=length(p.xz);
        col*=.88+.24*hash13(vec3(floor(an*2.55),floor(p.y*4.+.3),2.));                 // tấm ốp đậm nhạt
        col*=1.-.6*smoothstep(.022,0.,abs(p.y+.04))-.45*smoothstep(.016,0.,abs(p.y-.22))-.4*smoothstep(.012,0.,abs(p.y-.45))
             -.4*smoothstep(.014,0.,abs(sin(an*4.))*rad);
        col+=uSunCol*.20*step(.55,sin(an*24.))*smoothstep(.03,0.,abs(p.y-.13));        // đinh tán
        col+=vec3(1.3,.55,.18)*uBlink*exp(-length(p-vec3(-.12,.64,0.))/.28)*.8;
      } else if(h.y<2.5){
        float ang=atan((p-CH).z,(p-CH).x);
        vec3 cloth=mix(vec3(.50,.36,.24),vec3(.20,.12,.08),step(0.,sin(ang*6.)));
        cloth*=1.-.45*smoothstep(.09,0.,abs(sin(ang*6.)))-.25*smoothstep(.05,0.,abs((p-CH).y-.85));
        cloth*=.90+.20*nz(p*9.);
        col=cloth*(.3+.9*nl)+uSunCol*fr*.35+cloth*uSunCol*max(1.-nl,0.)*max(1.-nl,0.)*.3;
        if(length((p-CH).xz)>1.62 && (p-CH).y<.45) col=vec3(.62,.44,.24)*(.35+.8*nl)+vec3(1.0,.5,.2)*uBlink*.12;
      } else col=vec3(.30,.22,.16)*(.4+nl);
      return t*uProbe.w;
    }
    t+=h.x*.8; if(t>end) break;
  }
  return 1e9;
}
void main(){
  vec3 ro=uPos, rd=camRay();
  vec3 pcol; float ts=probeHit(ro,rd,pcol);
  float T=1.; vec3 acc=vec3(0.);
  float jit=hash13(vec3(gl_FragCoord.xy, uJit.x*91.+uJit.y*37.));
  float t=.05, tmax=min(uFar,ts);
  float m=dot(rd,uSun), phase=.55+1.3*pow(max(m,0.),6.)+.25*max(-m,0.);
  float dt0=uFar/uSteps*.32;
  t+=dt0*jit;
  for(int i=0;i<400;i++){
    if(t>tmax || T<.015) break;
    float dt=dt0*(1.+t*4.2/uFar);
    vec3 p=ro+rd*t, alb;
    float d=dens(p,alb,5);
    if(d>.002){
      float tau=0., st=.18; vec3 lp=p, dum;
      for(int j=0;j<5;j++){ lp+=uSun*st; tau+=dens(lp,dum,3)*st; st*=1.55; }
      float lt=exp(-tau*2.3), ms=exp(-tau*.45)*.22;
      float up=clamp((alt(p)-uH.z)/(uH.x-uH.z+.001),0.,1.);
      vec3 amb=mix(uDeep,uSkyTop,.55)*.9+uSkyHor*(.10+.22*up);
      vec3 c=alb*(uSunCol*(lt*phase+ms)+amb);
      if(uBoltI>0.){ vec3 bd=p-uBolt.xyz; c+=vec3(.55,.68,1.25)*uBoltI*exp(-dot(bd,bd)/(uBolt.w*uBolt.w))*3.2; }
      if(uLampI>0.){ vec3 ld=p-uLamp; c+=vec3(1.0,.50,.16)*uLampI*exp(-dot(ld,ld)/9.)*1.5; }
      float fog=1.-exp(-t*uFog);
      c=mix(c,uFogCol,fog);
      float a=1.-exp(-d*dt*3.0);
      acc+=T*a*c; T*=1.-a;
    }
    t+=dt;
  }
  vec3 back = ts<1e8 ? mix(pcol,uFogCol,1.-exp(-ts*uFog)) : skyAt(rd);
  vec3 col=acc+T*back;
  // dải mây mềm kem và lam xám bị gió kéo ngang
  if(uWisp>0.){
    float y=rd.y+rd.x*.20, x=rd.x*1.3+uTime*1.9;
    float bend=(nz(vec3(rd.x*2.+uTime*.7,rd.y*3.,3.))-.5)*.09;
    float a=smoothstep(.54,.82,fb(vec3(x*.9,(y+bend)*13.,1.7),4));
    float b=smoothstep(.56,.80,fb(vec3(x*1.4+9.,(y+bend)*21.,5.3),4));
    col=mix(col,vec3(1.05,.86,.62),a*.62*uWisp);
    col=mix(col,vec3(.20,.31,.46),b*.60*uWisp);
  }
  // sét: đường gấp khúc mảnh quanh tâm chớp
  if(uBoltI>0.){
    vec3 v=uBolt.xyz-ro; float z=dot(v,uFwd);
    if(z>0.){
      vec2 sp=vec2(dot(v,uRight)/(z*uTan*uRes.x/uRes.y), dot(v,uUp)/(z*uTan))+uShift;
      vec2 q=(gl_FragCoord.xy/uRes*2.-1.-sp)*vec2(uRes.x/uRes.y,1.);
      float zig=(nz(vec3(q.y*22.,1.,2.))-.5)*.07+(nz(vec3(q.y*90.,5.,2.))-.5)*.018;
      float core=exp(-abs(q.x-zig)/.0030)*smoothstep(.17,.10,abs(q.y+.02));
      col+=vec3(1.0,1.15,2.0)*core*uBoltI*(.55+.45*T)*4.2;
      col+=vec3(.16,.22,.55)*exp(-dot(q,q)/.012)*uBoltI*.5;
    }
  }
  // đèn tín hiệu của tàu
  if(uProbe.w>0. && uBlink>0.){
    vec3 lp=uProbe.xyz+vec3(-.12,.64,0.)*uProbe.w;
    float tc=max(dot(lp-ro,rd),0.), dl=length(ro+rd*tc-lp)/uProbe.w;
    if(tc<ts+uProbe.w*.6) col+=vec3(1.5,.55,.20)*uBlink*(exp(-dl*dl/.006)*6.+exp(-dl/.20)*.7+exp(-dl/.9)*.10);
  }
  frag=vec4(col,1.);
}
