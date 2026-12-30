// Siêu cận mặt lưỡi bằng thủy tinh: khối bo mềm, rãnh giữa, gai nhỏ, màng nước và bọt tròn; vòm răng kính mờ phía sau.
uniform float uBoil, uDolly;
float tW(float z){ float k=clamp((z+.30)/1.12,0.,1.); return .70*pow(max(1.-pow(k,2.4),0.),.5)+.0005 - .05*smoothstep(-.5,-1.6,z); }
float tH(float z){ return .175*(1.-.55*smoothstep(-.1,.85,z)); }
float tY(float z){ return .02+.10*smoothstep(.0,-1.2,z)-.05*smoothstep(.3,.85,z); }
float groove(float x, float z){ return .040*exp(-x*x/(.075*.075))*smoothstep(.70,.15,z); }
vec4 cell(vec2 p){
  vec2 c=floor(p), f=fract(p); float m=8.; vec2 id=c;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec3 h=hash33(vec3(c+g,4.)); float d=length(g+h.xy*.8+.1-f); if(d<m){ m=d; id=c+g; } }
  return vec4(m,hash13(vec3(id,7.)),id);
}
float top(float x, float z){
  float w=tW(z), q=clamp(x/w,-1.,1.);
  return tY(z)+tH(z)*sqrt(max(1.-q*q,0.)) - groove(x,z);
}
float tongueD(vec3 p){
  float w=tW(p.z), th=tH(p.z);
  float y=p.y-tY(p.z) + groove(p.x,p.z)*smoothstep(-.05,.10,p.y-tY(p.z));
  vec2 q=vec2(p.x/w, y/th);
  float d=(length(q)-1.)*min(w,th)*.8;
  d=max(d,p.z-.80); d=max(d,-1.7-p.z);
  d=max(d,p.y-tY(p.z)-th*1.05-.02);    // chóp lưỡi: bề ngang về 0 thì công thức trên mất chặn
  if(d<.05){ vec4 c=cell(p.xz*23.); d-=.008*max(1.-c.x*c.x*1.9,0.)*(.4+.9*c.y)*smoothstep(-.02,.06,p.y); }
  return d;
}
float teethD(vec3 p){
  float an=atan(p.x/.98,(p.z+.45)/1.46);
  if(abs(an)>2.2) return 1.;
  float k=floor(an/.175+.5)*.175;
  vec3 c=vec3(.98*sin(k),-.05,-.45+1.46*cos(k));
  vec3 t=normalize(vec3(.98*cos(k),0.,-1.46*sin(k))), nn=vec3(-t.z,0.,t.x);
  vec3 q=p-c; q=vec3(dot(q,t),q.y,dot(q,nn));
  vec3 e=abs(q)-vec3(.020,.050,.002);
  return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.055;
}
vec3 env(vec3 r){
  vec3 c=mix(vec3(.004,.010,.030),vec3(.02,.06,.16),smoothstep(-.3,.8,r.y));
  c+=vec3(3.2,3.0,2.8)*pow(max(dot(r,normalize(vec3(-.55,.62,-.45))),0.),90.);
  c+=vec3(.5,.9,1.6)*pow(max(dot(r,normalize(vec3(.75,.35,-.35))),0.),24.);
  c+=vec3(1.6,.75,.3)*pow(max(dot(r,normalize(vec3(.1,.45,.9))),0.),40.)*.8;
  return c;
}
vec4 tongue(vec2 uv){
  vec3 ro=vec3(.10,1.62,2.05)*(1.-.19*uDolly), ta=vec3(0.,.02,-.18);
  vec3 f=normalize(ta-ro), r=normalize(cross(f,vec3(0,1,0))), u=cross(r,f);
  vec3 d=normalize(f+(uv.x*r*(uRes.x/uRes.y)+uv.y*u)*tan(radians(27.)));
  float t=.8, hitT=1e9; int id=0; float rimSoft=0.;
  for(int i=0;i<150;i++){
    vec3 p=ro+d*t; float a=tongueD(p), b=teethD(p), m=min(a,b);
    if(m<.0007*t){ hitT=t; id=a<b?1:2; break; }
    t+=m*.62; if(t>7.) break;
  }
  vec3 col=vec3(.002,.004,.014)+vec3(.010,.022,.070)*exp(-dot(uv-vec2(0.,.55),uv-vec2(0.,.55))*2.2)+vec3(.05,.012,.03)*exp(-dot(uv,uv)*1.6);
  float depth=4.2;
  if(id>0){
    vec3 p=ro+d*hitT; depth=hitT; vec2 e=vec2(.004,0.);
    vec3 n = id==1 ? normalize(vec3(tongueD(p+e.xyy)-tongueD(p-e.xyy),tongueD(p+e.yxy)-tongueD(p-e.yxy),tongueD(p+e.yyx)-tongueD(p-e.yyx)))
                   : normalize(vec3(teethD(p+e.xyy)-teethD(p-e.xyy),teethD(p+e.yxy)-teethD(p-e.yxy),teethD(p+e.yyx)-teethD(p-e.yyx)));
    vec3 wn=normalize(n+.10*(vec3(vn(p*23.),vn(p*23.+9.),vn(p*23.+17.))-.5));
    float fr=pow(1.-max(dot(-d,n),0.),3.);
    float key=max(dot(n,normalize(vec3(-.6,.65,.3))),0.);
    if(id==1){
      vec4 c=cell(p.xz*23.); float tip=smoothstep(.55,0.,c.x);
      vec3 base=mix(vec3(.075,.030,.135),vec3(.215,.075,.175),vn(p*9.)*.7+tip*.35);
      col=base*(.14+.95*key)+vec3(.30,.06,.07)*pow(max(dot(n,vec3(.2,.9,.35)),0.),2.)*.35;
      col+=vec3(.36,.17,.33)*tip*key*.45;
      col*=1.-.20*exp(-p.x*p.x/(.055*.055))*smoothstep(.70,.15,p.z);
      col+=vec3(.20,.62,1.4)*fr*1.5+vec3(.05,.14,.40)*(.3+fr);
      col+=env(reflect(d,wn))*(.10+.55*fr);
      col*=.45+.55*smoothstep(-1.25,-.35,p.z);
      col=mix(col,vec3(.020,.050,.150),smoothstep(.45,1.,fr)*.45);     // mép mềm, không viền cứng
      rimSoft=fr;
    } else {
      col=vec3(.10,.15,.25)+vec3(.30,.40,.55)*key+vec3(.35,.60,1.0)*fr*.8+env(reflect(d,n))*(.10+.3*fr);
      col*=.40+.45*smoothstep(-1.1,.4,p.z);
    }
  }
  // bọt: hình cầu nằm trên mặt nước, gần nhất thắng
  float bt=1e9, br=0., bs=0.; vec3 bc;
  for(int i=0;i<130;i++){
    vec3 h=hash33(vec3(float(i)*1.37,5.,2.)), h2=hash33(vec3(float(i),11.,3.));
    float z=mix(-.95,.74,h.y), x=(h.x-.5)*2.*tW(z)*.86;
    if(h2.x<.55){ x*=.55; z=mix(-.35,.55,h.y); }
    float born=h2.y, k=clamp(uBoil*1.7-born*.7,0.,1.);
    float rad=(.010+.078*pow(h.z,3.2))*k; if(rad<.004) continue;
    vec3 c=vec3(x,top(x,z)+rad*.55+.006+.05*h2.z*step(.86,h2.z)*uBoil,z);
    vec3 oc=ro-c; float b=dot(oc,d), q=b*b-dot(oc,oc)+rad*rad;
    if(q>0.){ float tt=-b-sqrt(q); if(tt<bt&&tt<hitT+.01){ bt=tt; br=rad; bc=c; bs=sqrt(q)/rad; } }
  }
  if(bt<1e8){
    vec3 n=normalize(ro+d*bt-bc);
    float fr=pow(1.-clamp(bs,0.,1.),2.2);
    col=col*(.95+.35*bs*bs)+vec3(.45,.75,1.25)*fr*1.25+vec3(.9,.55,.6)*pow(max(dot(n,normalize(vec3(.3,-.6,.6))),0.),6.)*.5;
    col+=env(reflect(d,n))*1.5;
    col+=vec3(3.5)*pow(max(dot(n,normalize(vec3(-.45,.75,.35))),0.),220.);
    depth=bt;
  }
  float focus=length(vec3(.0,.28,.18)-ro);
  float coc=clamp(abs(depth-focus)-.22,0.,1.4)*.0085+rimSoft*.0045;
  if(id==2&&bt>1e8) coc=max(coc,.0125);
  return vec4(col,coc);
}
