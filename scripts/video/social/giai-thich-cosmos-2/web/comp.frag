// Ghép: nền (nhoè theo alpha hoặc uDefocus) + diễn viên + hào ấm / luồng sương / tầm nhìn tối + quầng sáng, hạt phim.
uniform sampler2D uBg, uFg, uB1, uB2, uB3, uB4, uB5, uStreak;
uniform vec2 uRes, uTear, uMouth, uHead, uChest, uJetDir, uDustDir;
uniform float uDefocus, uExp, uTime, uBloom, uHasFg, uDust, uFade, uSeed, uStreakK, uDustV;
uniform float uCurl, uRoll, uFgGain, uJet, uAura, uBreath, uTunnel, uMist, uGlint, uShadowK, uMode, uT;
out vec4 frag;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float asp(){ return uRes.x/uRes.y; }
vec3 bgAt(vec2 uv){
  float rad=max(uDefocus, texture(uBg,uv).a);
  if(rad<.0006) return texture(uBg,uv).rgb;
  vec3 s=vec3(0.); float w=0.;
  for(int i=0;i<56;i++){
    float a=float(i)*2.39996, r=sqrt((float(i)+.5)/56.)*rad;
    vec3 c=texture(uBg,uv+vec2(cos(a)/asp(),sin(a))*r).rgb; float k=1.+dot(c,vec3(.35));
    s+=c*k; w+=k;
  }
  return s/w;
}
float alphaAt(vec2 uv){ return texture(uFg,vec2(uv.x*.5+.5,1.-uv.y)).r; }
float fb3(vec2 p, float z){ return fbm(vec3(p,z)); }
// luồng sương liền phụt từ một điểm: nón nở dần, cuộn theo nhiễu, kèm giọt tròn li ti
vec3 jet(vec2 uv, vec2 from, vec2 dir, float len, float spread, float w0, vec3 tint, out float cover){
  vec2 p=(uv-from)*vec2(asp(),1.); vec2 e=normalize(dir), n=vec2(-e.y,e.x);
  float s=dot(p,e), q=dot(p,n); cover=0.;
  if(s<-.02) return vec3(0.);
  s=max(s,0.);
  float bend=.10*s*s/len+.020*sin(s*14.-uTime*9.)*smoothstep(0.,.2,s);
  float w=w0+spread*pow(s,.92);
  float v=(q-bend)/w;
  float n1=fb3(vec2(s*13.-uTime*7.,v*1.7),uTime*.6), n2=fb3(vec2(s*34.-uTime*15.,v*3.6),2.);
  float body=exp(-v*v*1.5)*(1.-smoothstep(len*.35,len,s));
  float dens=(body*smoothstep(.12,.92,n1*.72+n2*.34)*1.45 + exp(-v*v*5.)*exp(-s*9.)*.9)*smoothstep(-.004,.006+w0*.6,s);
  if(w0<.003) dens*=.25+.75*smoothstep(0.,.05,s);                 // ở miệng: không thành que trắng
  body*=smoothstep(0.,.03,s);
  vec3 col=tint*dens*(.30+1.0*exp(-s*3.0));
  for(int l=0;l<2;l++){
    float sc=l==0?46.:24.;
    vec2 g=vec2(s*sc-uTime*(l==0?19.:11.), v*(l==0?5.:3.)), c=floor(g), f=fract(g)-.5;
    vec3 h=hash33(vec3(c,float(l)+3.));
    vec2 dd=(f-(h.xy-.5)*.5)*vec2(1./sc, w/(l==0?5.:3.));
    float r=.0008+.0017*h.x*h.x;
    if(h.z>.87) col+=tint*smoothstep(r,r*.2,length(dd))*body*(.45+.8*h.y);
  }
  cover=clamp(dens*.8,0.,.85);
  return col;
}
vec3 dust(vec2 uv){
  vec3 col=vec3(0.);
  vec2 dir=normalize(uDustDir), nrm=vec2(-dir.y,dir.x), p=vec2(uv.x*asp(), uv.y);
  for(int l=0;l<3;l++){
    float sc=(l==0?24.:l==1?11.:4.2), sp=uDustV*(l==0?.22:l==1?.5:1.0);
    vec2 q=vec2(dot(p,dir), dot(p,nrm))*sc; q.x-=uTime*sp*sc;
    vec2 cell=floor(q), f=fract(q)-.5;
    float h=hash13(vec3(mod(cell.x,sc*8.),cell.y,float(l)));
    if(h>(l==2?.09:.13)) continue;
    vec3 j=hash33(vec3(cell.y,mod(cell.x,sc*8.),float(l)+4.))-.5;
    vec2 d=f-j.xy*.5; float r=(l==2?.075:.035);
    col+=mix(vec3(1.3,.8,.4),vec3(.55,.75,1.4),step(.55,hash13(vec3(cell,9.))))*smoothstep(r,r*.3,length(d))*(l==2?.20:.5)*(.9+j.z);
  }
  return col;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=bgAt(uv);
  vec3 halo=texture(uB3,uv).rgb;
  float a=0.;
  if(uHasFg>0.){
    if(uShadowK>0.){
      float s=0.; for(int i=0;i<24;i++){ float an=float(i)*2.39996, r=sqrt((float(i)+.5)/24.)*.035; s+=alphaAt(uv+vec2(.020,.022)+vec2(cos(an)/asp(),sin(an))*r); }
      c*=1.-.72*clamp(s/24.*1.5,0.,1.)*uShadowK;
    }
    vec2 t=vec2(uv.x*.5, 1.-uv.y);
    vec3 pm=texture(uFg,t).rgb; a=alphaAt(uv);
    if(uAura>0.){
      vec2 wob=vec2(fbm(vec3(uv*9.,uT*.7)),fbm(vec3(uv*9.+31.,uT*.7)))-.5;
      vec2 t2=vec2((uv.x+wob.x*.05)*.5+.5, 1.-uv.y-wob.y*.04);
      float g=0., wide=0.;
      for(int i=0;i<12;i++){
        float an=float(i)*.5236; vec2 o=vec2(cos(an)*.5/asp(),sin(an));
        g+=textureLod(uFg,t2+o*.016,5.).r; wide+=textureLod(uFg,t2+o*.055,6.5).r;
      }
      g/=12.; wide/=12.;
      float wisp=.55+.9*fbm(vec3(uv.x*14.,uv.y*9.-uT*.9,uT*.3));
      c+=(vec3(1.35,.40,.05)*g*.85+vec3(.40,.07,.01)*wide*1.1)*wisp*uAura*(1.-a*.6);
    }
    float ab=0.; for(int i=0;i<8;i++){ float an=float(i)*.785; ab+=alphaAt(uv+vec2(cos(an)/asp(),sin(an))*.006); }
    float edge=clamp(a-ab/8.,0.,1.);
    c=c*(1.-a*.92)+lin(pm)*2.*uFgGain+halo*edge*1.6*uFgGain;
  }
  float cov;
  if(uJet>0.){ vec3 j=jet(uv,uTear,uJetDir,.52,.20,.011,vec3(.80,.92,1.10),cov); c=c*(1.-cov*.45*uJet)+j*uJet; }
  if(uBreath>0.){ vec3 j=jet(uv,uMouth+vec2(.016,.001),vec2(1.,.10),.40,.27,.002,vec3(.62,.82,1.0),cov); c=c*(1.-cov*.2*uBreath)+j*uBreath*.8; }
  if(uMist>0.){
    float n=0.;
    for(int i=0;i<4;i++){
      vec2 from=i==0?vec2(.02,.74):i==1?vec2(.98,.69):i==2?vec2(.04,.30):vec2(.96,.26);
      vec2 to=vec2(.5,.5)-from;
      vec3 j=jet(uv,from,to+vec2(0.,(i<2?.10:-.06)),.62,.30,.01,vec3(.62,.78,1.0),cov);
      c+=j*uMist*(i<2?.55:.40)*(1.-a*.5);
    }
    float f=fbm(vec3(uv*vec2(asp(),1.)*5.+vec2(uT*.15,0.),uT*.25)), g=fbm(vec3(uv*vec2(asp(),1.)*13.,uT*.4));
    c+=vec3(.10,.15,.25)*smoothstep(.42,.80,f*.7+g*.4)*uMist*(1.-a*.7)*(1.-smoothstep(.55,.85,uv.y));
  }
  if(uCurl>0.){
    // làn hơi ấm cuộn quanh người: sợi mảnh xoáy quanh thân, trôi ra ngoài theo thời gian
    float near=0.; for(int i=0;i<12;i++){ float an=float(i)*.5236; near+=textureLod(uFg,vec2(uv.x*.5+.5,1.-uv.y)+vec2(cos(an)*.5/asp(),sin(an))*.085,7.).r; }
    near=clamp(near/12.*2.6,0.,1.);
    vec2 p=(uv-uChest)*vec2(asp(),1.); float r=length(p), sw=2.4*r-uT*1.1;
    vec2 q=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*p;
    vec2 rise=vec2(0.,-uT*.9);
    float n1=fbm(vec3(q*7.+rise,uT*.30)), n2=fbm(vec3(q*13.+7.+rise*1.4+n1*3.,uT*.45));
    float fil=pow(clamp(1.-abs(n2-.5)*4.,0.,1.),2.)*smoothstep(.35,.7,n1);
    c+=(vec3(1.25,.40,.07)*fil+vec3(.14,.035,.005)*n1)*near*(1.-a*.85)*uCurl*.55;
  }
  if(uRoll>0.){
    // khí tràn vào cuộn sát sàn, từ hai bên vào giữa
    float n=0.;
    for(int i=0;i<2;i++){                                  // hai luồng ngược chiều, hoà dần qua giữa khung (không đường ghép)
      float side=i==0?1.:-1.;
      vec2 p=uv*vec2(asp(),1.)*vec2(4.,7.)+vec2(-side*uT*2.6,float(i)*13.);
      float w=fbm(vec3(p*.7,uT*.9)), k=fbm(vec3(p+vec2(cos(w*9.),sin(w*9.))*.8,uT*.7));
      float m=smoothstep(.30,.70,uv.x); n+=k*(i==0?1.-m:m);
    }
    float band=exp(-pow((uv.y-.33)/.11,2.))+.8*exp(-pow((uv.y-.50)/.09,2.));
    float edge=smoothstep(.08,.48,abs(uv.x-.5))*.75+.35;
    c=mix(c,vec3(.52,.62,.86),clamp(smoothstep(.36,.70,n)*band*edge*uRoll,0.,.80)*(1.-a*.55));
  }
  c+=dust(uv)*uDust;
  vec3 bloom=texture(uB1,uv).rgb*.28+texture(uB2,uv).rgb*.28+texture(uB3,uv).rgb*.30+texture(uB4,uv).rgb*.32+texture(uB5,uv).rgb*.34;
  c+=bloom*uBloom;
  vec3 st=vec3(0.);
  for(int i=-48;i<=48;i++){ float x=float(i)/48.; st+=texture(uStreak, uv+vec2(x*.45,0.)).rgb*exp(-abs(x)*3.6); }
  c+=st/28.*vec3(.40,.55,.90)*uStreakK*.6;
  c*=uExp;
  if(uTunnel>0.){
    vec2 q=(uv-uHead)*vec2(asp()*1.15,.80);
    float r=length(q)+.05*(fbm(vec3(uv*5.,uT))-.5);
    float k=smoothstep(mix(.80,.02,uTunnel),mix(1.12,.46,uTunnel),r);
    c*=1.-k*.97*min(uTunnel*1.6,1.);
  }
  if(uGlint>0.){
    // một vệt sáng cong duy nhất trên kính mũ
    vec2 p=(uv-uHead)*vec2(asp(),1.);
    float r=length(p*vec2(1.,1.06)), an=atan(p.y,p.x);
    c+=vec3(3.4,4.2,5.4)*uGlint*exp(-pow((r-.245)/.0045,2.))*exp(-pow((an-2.45)/.34,2.));
    c+=vec3(.5,.7,1.2)*uGlint*exp(-pow((r-.245)/.022,2.))*exp(-pow((an-2.45)/.34,2.))*.14;
  }
  vec2 v=(uv-.5)*vec2(1.,1.25);
  c*=1.-.50*smoothstep(.18,.75,dot(v,v)*1.6);
  c=aces(c);
  c=pow(c,vec3(1./2.2));
  float n=hash13(vec3(gl_FragCoord.xy,uSeed))+hash13(vec3(gl_FragCoord.yx,uSeed+3.))-1.;
  c+=n*(.010+.016*(1.-dot(c,vec3(.333))));
  frag=vec4(c*uFade,1.);
}
