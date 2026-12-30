// Trong giếng: thành đá có tầng và tảng lởm chởm (dò tia), mạch nham, khí khối đặc dần, hốc tròn ở tâm Trái Đất.
uniform float uStrata, uR, uVel, uOff, uRough, uHeat, uGas, uFogK, uCav, uRing, uTopK, uBotK;
uniform vec3 uTopCol, uBotCol, uRockA, uRockB, uFogCol, uGasCol;
float wallR(vec3 p, out float rock){
  float y=p.y-uVel*uTime+uOff;
  vec2 u=normalize(p.xz+1e-5)*uR;
  float ledge=fb(vec3(u.x*.30,y*.85,u.y*.30),3), boulder=fb(vec3(u.x*.95,y*.62,u.y*.95),5);
  rock=boulder;
  float cav=uCav*exp(-p.y*p.y/22.);
  if(uStrata>0.){                                    // đá phân tầng: bậc thềm nằm ngang, mặt gồ ghề vừa phải
    float yy=y*.72+(nz(vec3(u.x*.55,y*.2,u.y*.55))-.5)*.75, f=fract(yy), id=floor(yy);
    float ex=nz(vec3(u.x*.75+id*7.3,id*3.1,u.y*.75));
    float ledge2=smoothstep(.0,.07,f)*(1.-smoothstep(.50,.62,f))*(.35+1.3*ex);
    rock=mix(boulder,ex,.4);
    return uR+cav-uRough*(ledge2*.80-.35+(boulder-.5)*.85+(nz(vec3(u.x*3.6,y*5.,u.y*3.6))-.5)*.20);
  }
  return uR+cav-uRough*(smoothstep(.46,.54,ledge)*.95+(boulder-.5)*2.3+(nz(vec3(u.x*3.6,y*3.,u.y*3.6))-.5)*.22);
}
float wd(vec3 p){ float k; return wallR(p,k)-length(p.xz); }
void main(){
  vec3 ro=uPos, rd=camRay();
  float t=.05, rock=.5; bool hit=false;
  for(int i=0;i<190;i++){
    vec3 p=ro+rd*t; float d=wallR(p,rock)-length(p.xz);
    if(d<.002+.0012*t){ hit=true; break; }
    t+=max(d*.55,.012); if(t>90.) break;
  }
  vec3 p=ro+rd*t;
  vec3 col=uFogCol;
  if(hit){
    vec2 e=vec2(.03+.002*t,0.);
    vec3 n=normalize(vec3(wd(p+e.xyy)-wd(p-e.xyy), wd(p+e.yxy)-wd(p-e.yxy), wd(p+e.yyx)-wd(p-e.yyx)));
    float y=p.y-uVel*uTime+uOff;
    float band=nz(vec3(y*1.5+(nz(p*.8)-.5)*1.6,3.,1.)), fine=fb(vec3(p.x,y,p.z)*4.6,4);
    vec3 alb=mix(uRockA,uRockB,smoothstep(.32,.68,band));
    alb*=.45+1.1*fine;
    float lip=0.;
    if(uStrata>0.){
      float yy=y*.72+(nz(vec3(p.x*.55,y*.2,p.z*.55))-.5)*.75, f=fract(yy), h=hash13(vec3(floor(yy),4.,2.));
      alb*=.45+1.1*h;
      alb*=.72+.56*nz(vec3(p.x*.7,y*9.+nz(p*1.3)*2.,p.z*.7));       // vân lớp mảnh
      lip=exp(-pow((f-.06)/.035,2.))+.5*exp(-pow((f-.56)/.04,2.));
    }
    float ao=smoothstep(.22,.72,rock);
    float top=max(dot(n,normalize(vec3(.35,1.,.2))),0.), bot=max(dot(n,normalize(vec3(-.2,-1.,.1)))+.15,0.);
    float fr=pow(1.-abs(dot(n,rd)),3.);
    col=alb*(uTopCol*top*uTopK+uBotCol*bot*uBotK+(uTopCol+uBotCol)*.07)*(.25+1.1*ao);
    col+=alb*(uTopCol+uBotCol*.4)*max(dot(n,-rd),0.)*.55*exp(-t*.07)*(.2+1.2*ao);
    col+=(uTopCol*max(n.y,0.)+uBotCol*max(-n.y,0.))*fr*.10;
    col+=alb*(uTopCol+uBotCol*.3)*lip*.9*exp(-t*.05);                 // gờ tầng bắt sáng
    float vein=exp(-abs(fb(vec3(p.x*.8,y*.8,p.z*.8),4)-.5)*30.);
    col+=mix(vec3(2.6,.45,.04),vec3(3.4,1.9,.55),smoothstep(.45,1.,uHeat))*vein*uHeat*2.2;
    col+=vec3(1.2,.25,.02)*uHeat*uHeat*(1.-ao)*.8;
    if(uRing>0.){                                     // gân kính sáng của đường hầm ở tâm
      float g=pow(abs(cos(p.y*1.55)),90.);
      col+=mix(vec3(.25,.8,1.3),vec3(1.5,.75,.25),step(0.,p.y))*g*uRing*(.5+.5*exp(-abs(p.y)/14.));
    }
  }
  float fog=1.-exp(-t*uFogK);
  col=mix(col,uFogCol,fog);
  // cuối hầm: miệng sáng phía trên, lò lửa phía dưới
  float up=max(rd.y,0.), dn=max(-rd.y,0.);
  col+=uTopCol*uTopK*(pow(up,260.)*5.+pow(up,24.)*.35);
  col+=uBotCol*uBotK*(pow(dn,90.)*4.+pow(dn,9.)*.35);
  // khí
  if(uGas>0.){
    float T=1.; vec3 acc=vec3(0.); float tm=min(t,26.), dt=tm/46.;
    float s=dt*hash13(vec3(gl_FragCoord.xy,uJit.x*91.+uJit.y*37.));
    for(int i=0;i<46;i++){
      vec3 q=ro+rd*s; float y=q.y-.55*(uVel*uTime-uOff);
      vec3 w=vec3(q.x*.55,y*.22,q.z*.55);
      w+=(nz(w*1.7)-.5)*1.3;
      float d=smoothstep(.52,.70,fb(w,5))*uGas*smoothstep(.3,2.2,s);
      if(d>.001){
        float lit=fb(w+vec3(.0,-.28,.12),3);
        vec3 c=uGasCol*(.10+2.2*smoothstep(.60,.40,lit))+uBotCol*.20*smoothstep(8.,-8.,q.y);
        float a=1.-exp(-d*dt*1.1); acc+=T*a*c; T*=1.-a;
      }
      s+=dt;
    }
    col=acc+T*col;
  }
  frag=vec4(col,1.);
}
