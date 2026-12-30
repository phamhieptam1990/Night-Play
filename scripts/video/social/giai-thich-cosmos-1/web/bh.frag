// Hố đen Schwarzschild: tích phân đường đi ánh sáng cho từng điểm ảnh (rs = 1).
// Phương trình quỹ đạo null: x'' = -1.5 h^2 x / |x|^5, với h = |x × v|.
uniform vec2 uRes, uJit, uTile;
uniform vec3 uPos, uFwd, uRight, uUp;
uniform vec2 uShift;          // vị trí tâm hố trên khung (NDC)
uniform float uTan, uTime, uPer, uDisk, uStar, uRing, uPov, uPovAng, uSteps, uThin;
out vec4 frag;

const float RIN=2.6, ROUT=15.0;

vec3 ramp(float t){           // nhiệt độ 0..~1.6 -> màu đĩa
  vec3 c=mix(vec3(.16,.015,.004), vec3(.85,.16,.015), smoothstep(.05,.36,t));
  c=mix(c, vec3(1.7,.62,.10), smoothstep(.36,.62,t));
  c=mix(c, vec3(2.5,1.55,.62), smoothstep(.62,.95,t));
  return mix(c, vec3(2.7,2.45,2.15), smoothstep(.95,1.45,t));
}

// một pha của dòng khí: xoáy vi sai, sợi, cuộn, bụi
vec3 gas(float r, float phi, float y, float t){
  float a=phi + t*5.2*pow(r,-1.5) + 2.1*log(r);
  vec2 cs=vec2(cos(a),sin(a));
  float lr=log(r);
  float w=fbm(vec3(cs*3.2, lr*7.0))-.5;                       // méo miền -> cuộn
  float w2=vn(vec3(cs*9.0+19., lr*16.0))-.5;
  float rr=lr+w*.20+w2*.05;
  float fil=fbm(vec3(cs*3.4+7., rr*15.0+w2*3.));                    // sợi mảnh kéo dài theo phương quay
  float fine=fbm(vec3(cs*17.0+31., rr*40.0+w*12.));
  float clump=fbm(vec3(cs*9.5+w*4., rr*8.0+y*3.));            // cục plasma
  float dust=smoothstep(.50,.70,fbm(vec3(cs*3.6+41.+w2*2., rr*13.0)));
  float d=pow(smoothstep(.28,.74,fil),1.7)*(.18+1.9*smoothstep(.34,.70,clump));
  d=d*max(.05,(fine-.5)*3.6+.95)+.035;
  float hot=smoothstep(.55,.80,clump)*smoothstep(.45,.75,fil);
  return vec3(d,dust,hot);
}

// trả màu phát xạ (rgb) và hệ số hấp thụ (a) tại điểm p
vec4 disk(vec3 p, vec3 v){
  float r=length(p.xz); if(r<RIN*.92||r>ROUT) return vec4(0.);
  float puff=vn(vec3(p.xz*1.6, uTime*0.));
  float th=(.018+.012*r)*(.55+.9*puff)*uThin;
  float yy=p.y/th; if(abs(yy)>3.0) return vec4(0.);
  float phi=atan(p.z,p.x);
  // hai pha chồng mờ để quay vi sai mà không xoắn mãi; lặp đúng chu kỳ uPer
  float f=fract(uTime/uPer), f2=fract(f+.5);
  float k=1.-abs(2.*f-1.);
  vec3 g1=gas(r,phi,p.y,(f-.5)*uPer), g2=gas(r,phi+2.4,p.y,(f2-.5)*uPer);
  vec3 g=mix(g2,g1,k);
  g.x=max(0.,(g.x-.5)*(1.+.35*(1.-abs(2.*k-1.)))+.5);
  float env=smoothstep(RIN*.95,RIN*1.18,r)*(1.-smoothstep(ROUT*.55,ROUT,r));
  // gần máy quay: thêm sợi mịn để mặt đĩa không thành mây mờ
  float nearCam=1.-smoothstep(4.,13.,length(p-uPos));
  if(nearCam>0.){
    float a2=phi + uTime*5.2*pow(r,-1.5) + 2.1*log(r);
    float m=fbm(vec3(cos(a2)*42., sin(a2)*42., log(r)*120.+p.y*14.));
    g.x*=mix(1.,max(0.,(m-.5)*3.4+.9),nearCam);
  }
  float dens=g.x*env*exp(-yy*yy);
  // nhiệt + Doppler + đỏ hấp dẫn
  float T=pow(RIN*1.15/r,.78)*(1.02+.34*g.z);
  float beta=clamp(sqrt(.5/max(r-1.,.2)),0.,.6);
  vec3 vel=normalize(vec3(-p.z,0.,p.x))*beta;
  float mu=dot(vel, -normalize(v));
  float dop=sqrt(1.-beta*beta)/(1.-mu)*sqrt(max(1.-1.2/r,.05));
  dop=clamp(dop,.35,1.9);
  vec3 col=ramp(T*pow(dop,.7))*pow(dop,1.85);
  float inner=1.+2.2*exp(-pow((r-RIN*1.22)/.35,2.));
  float sig=(dens*3.2 + g.y*env*exp(-yy*yy*.5)*2.6)/(th*7.0+.12);
  vec3 em=col*dens*inner*(1.-.8*g.y)*(1.+1.6*g.z)*(.75+1.5*pow(RIN/r,1.2))*3.4/(th*7.0+.12);
  // đĩa mỏng (cảnh lướt sát mặt): giữ độ dày quang học, tăng tương phản gợn khí
  float relief=mix(1., .25+1.5*smoothstep(.15,1.1,g.x), 1.-uThin);
  return vec4(em*relief*mix(.55,1.,uThin), sig);
}

vec3 trace(vec3 pos, vec3 dir){
  vec3 p=pos, v=dir;
  vec3 h=cross(p,v); float h2=dot(h,h);
  vec3 col=vec3(0.); float tr=1.0, rmin=1e3;
  bool dead=false;
  float jit=hash13(vec3(gl_FragCoord.xy, uJit.x*91.7));
  for(int i=0;i<int(uSteps);i++){
    float r2=dot(p,p), r=sqrt(r2);
    if(r<1.0){ dead=true; break; }
    if(r>max(34.,length(pos)+2.) && dot(p,v)>0.) break;
    rmin=min(rmin,r);
    float dt=clamp(.085*(r-.55), .025, 2.2);
    float rc=length(p.xz);
    if(rc<ROUT+1.){
      float hh=(.018+.012*rc)*1.2*uThin;
      float near=max(abs(p.y)-hh*2.2,0.);
      dt=min(dt, max(near/max(abs(v.y),.05)*.8, hh*.55/max(abs(v.y),.22)));
      dt=min(dt, .16+.02*rc);
    }
    if(i==0) dt*=jit+.05;
    vec3 a=-1.5*h2*p/(r2*r2*r);
    vec3 vm=v+a*dt*.5, pm=p+v*dt*.5;
    float m2=dot(pm,pm);
    vec3 am=-1.5*h2*pm/(m2*m2*sqrt(m2));
    p+=vm*dt; v+=am*dt;
    if(uDisk>0.){
      vec4 s=disk(p-vm*dt*.5, vm);
      if(s.a>0.){
        float tau=s.a*dt, k=exp(-tau);
        col+=tr*s.rgb*uDisk*(1.-k)/max(s.a,1e-4);
        tr*=k; if(tr<.01) break;
      }
    }
    if(i==int(uSteps)-1) dead=true;
  }
  vec3 d=normalize(v);
  float px=min(length(fwidth(dir)),.004);
  if(!dead) col+=tr*sky(d, px)*uStar;
  // vành photon (ánh sáng quấn quanh r = 1.5 rs)
  float w=max(rmin-1.5,0.);
  if(uRing>0. && !dead) col+=tr*uRing*(vec3(1.9,1.0,.34)*exp(-w/.030)+vec3(.5,.2,.05)*exp(-w/.22)*.35);
  return col;
}

// góc nhìn người rơi (minh hoạ): cả bầu trời dồn vào một vòng tròn thu nhỏ dần
vec3 povView(vec3 dir){
  float th=acos(clamp(dot(dir,uFwd),-1.,1.));
  vec3 side=normalize(dir-uFwd*dot(dir,uFwd)+1e-5);
  float u=th/uPovAng;
  vec3 col=vec3(0.);
  if(u<1.02){
    float th2=pow(min(u,1.),1.55)*2.9;
    float spin=uTime*.12+ .5*u*u;
    vec3 s=side*cos(spin)+cross(uFwd,side)*sin(spin);
    vec3 d=normalize(uFwd*cos(th2)+s*sin(th2));
    float px=.0013+.004*u*u;
    col=sky(d,px)*(.55+.8*u*u*u);
    // đĩa khí bị ép thành dải sáng trong bầu trời
    vec3 n=normalize(vec3(.25,.95,.16));
    float lat=dot(d,n);
    float ang=atan(dot(d,uRight),dot(d,uFwd));
    float nz=fbm(vec3(ang*2.5, lat*34., uTime*.35));
    float band=exp(-pow(lat*9.,2.))*smoothstep(.3,.75,nz);
    col+=ramp(.45+.5*nz)*band*1.1*smoothstep(.12,.5,u);
    col*=1.-smoothstep(.985,1.02,u);
  }
  // vành sáng dồn ở mép
  float e=(u-1.)*uPovAng;
  float ph=atan(dot(side,uUp),dot(side,uRight));
  float streak=fbm(vec3(cos(ph)*7.+uTime*.6, sin(ph)*7., e*120.));
  col+=vec3(1.9,.95,.30)*exp(-abs(e)/.008)*(.45+1.3*streak);
  col+=vec3(.55,.30,.55)*exp(-abs(e)/.06)*.30*streak;
  col+=vec3(1.4,.7,.25)*pow(smoothstep(.35,.75,streak),2.)*exp(-max(e,0.)/.085)*step(0.,e)*.55;
  return col;
}

void main(){
  vec2 fc=gl_FragCoord.xy+uJit;
  vec2 q=(fc/uRes)*2.-1.;
  q-=uShift;
  float asp=uRes.x/uRes.y;
  vec3 dir=normalize(uFwd + uRight*q.x*uTan*asp + uUp*q.y*uTan);
  vec3 c = uPov>0.5 ? povView(dir) : trace(uPos,dir);
  frag=vec4(max(c,0.),1.);
}
