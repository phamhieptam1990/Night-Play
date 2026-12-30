// Buồng chân không tròn nhìn chếch từ trên: sàn vành đồng tâm, tường ghép tấm, vòng đèn, cửa tròn. Không logo, không cờ.
uniform vec2 uRes;
const float CR=2.35;
vec3 chamber(vec2 uv, float back, float low, float k){
  // low=0: từ trên, máy hạ dần; low=1: ngang sàn, sát người
  vec3 ro = low<.5 ? vec3(0.,mix(8.8,6.6,k),mix(1.5,1.1,k)) : vec3(mix(.25,-.05,k),.46,mix(3.0,2.65,k));
  vec3 ta = low<.5 ? vec3(0.,0.,0.) : vec3(0.,.48,0.);
  vec3 f=normalize(ta-ro), r=normalize(cross(f,vec3(0,1,0))), u=cross(r,f);
  vec3 d=normalize(f+(uv.x*r*(uRes.x/uRes.y)+uv.y*u)*tan(radians(27.)));
  float tf=d.y<0.?-ro.y/d.y:1e9;
  float a=dot(d.xz,d.xz), b=dot(ro.xz,d.xz), c=dot(ro.xz,ro.xz)-CR*CR;
  float disc=b*b-a*c, tw=disc>0.?(-b+sqrt(disc))/a:1e9;
  float t=min(tf,tw); vec3 p=ro+d*t;
  vec3 warm=vec3(1.0,.55,.22), cool=vec3(.30,.55,1.0);
  vec3 col; vec3 n; vec3 alb; float gloss;
  if(tf<tw){
    float rr=length(p.xz), an=atan(p.x,p.z);
    n=vec3(0,1,0);
    float ring=smoothstep(.018,.0,abs(fract(rr/.46)-.5)*.46-.006);
    float spoke=smoothstep(.014,.004,abs(fract(an/6.28318*16.)-.5)*6.28318/16.*rr)*step(.95,rr);
    alb=vec3(.062,.085,.125)*(.8+.45*fbm(vec3(p.xz*7.,1.)));
    alb*=1.-.65*max(ring,spoke);
    if(rr<.92){ vec2 g=abs(fract(p.xz*7.)-.5); float hole=smoothstep(.34,.26,max(g.x,g.y)); alb=mix(vec3(.11,.14,.19),vec3(.008,.012,.02),hole); }
    col=vec3(0.);
    col+=vec3(.55,.75,1.)*(.55*smoothstep(.022,.0,abs(rr-.95))+.35*smoothstep(.018,0.,abs(rr-1.86)));
    float bolt=length(vec2((fract(an/6.28318*32.)-.5)*6.28318/32.*rr, rr-2.1)); col+=vec3(.4,.55,.8)*smoothstep(.04,.02,bolt)*.5;
    gloss=60.;
  } else {
    float an=atan(p.x,p.z), seg=fract(an/6.28318*14.);
    n=-normalize(vec3(p.x,0,p.z));
    float rib=smoothstep(.09,.04,abs(seg-.5)*-1.+.5);
    float hz=smoothstep(.02,.006,abs(fract(p.y/.62)-.5)*.62-.29);
    alb=vec3(.075,.10,.145)*(.8+.4*fbm(vec3(an*9.,p.y*9.,2.)));
    alb=mix(alb,vec3(.16,.21,.29),rib); alb*=1.-.6*hz;
    col=vec3(0.);
    // dải đèn vòng và cửa quan sát
    col+=mix(cool,warm,back)*1.3*smoothstep(.05,.02,abs(p.y-1.22))*step(.14,seg)*step(seg,.86);
    col+=cool*.9*smoothstep(.025,.008,abs(p.y-.12));
    float ww=length(vec2((an-3.14159*sign(an))*CR, p.y-.66));
    col=mix(col,vec3(.55,.45,.30)*(.3+.9*fbm(vec3(p.x*5.,p.y*5.,3.))),smoothstep(.40,.37,ww));
    alb=mix(alb,vec3(.30,.34,.40),smoothstep(.06,.03,abs(ww-.45))); col*=1.-smoothstep(.03,.012,abs(ww-.45))*.5;
    gloss=30.;
  }
  vec3 lit=vec3(0.);
  for(int i=0;i<6;i++){
    float an=float(i)*1.0472+.35; vec3 L=vec3(sin(an)*(CR-.15),1.3,cos(an)*(CR-.15))-p; float l2=dot(L,L); L=normalize(L);
    vec3 lc=mix(cool,warm,i%2==0?.15:.15+.75*back);
    lit+=lc*(alb*max(dot(n,L),0.)*1.9+.09*pow(max(dot(reflect(d,n),L),0.),gloss))/(1.+l2*.45);
  }
  vec3 L=vec3(0.,1.5,0.)-p; float l2=dot(L,L);
  lit+=mix(vec3(.55,.7,1.),warm,back)*alb*max(dot(n,normalize(L)),0.)*2.6/(1.+l2);
  col+=lit+warm*back*.05*exp(-dot(p.xz,p.xz)*1.4);
  if(tf>=tw) col*=1.-.6*smoothstep(1.5,3.2,p.y);
  return col*(low<.5?.62:1.);
}
