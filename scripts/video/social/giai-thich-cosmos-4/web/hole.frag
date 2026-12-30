// Trái Đất (ảnh NASA + mây) có giếng tròn hoàn hảo xuyên tâm: thành đá thật (dò tia), mạch nham, miệng viền sáng.
uniform sampler2D uMap, uCloud;
uniform mat3 uRot;                 // thế giới -> hệ bản đồ
uniform vec3 uSun, uAxis;          // uAxis: hướng miệng giếng
uniform float uHoleR;
vec2 uvOf(vec3 n){ return vec2(atan(n.x,n.z)/6.28318+.5, .5-asin(clamp(n.y,-1.,1.))/3.14159); }
float wallR(vec3 q, out float rock){
  float y=dot(q,uAxis); vec3 side=q-uAxis*y; vec3 u=normalize(side)*uHoleR;
  float ledge=fb(vec3(u.x*11.,y*46.,u.z*11.),3), boulder=fb(vec3(u.x*38.,y*26.,u.z*38.),5);
  rock=boulder;
  float lip=smoothstep(.985,.945,y);                      // sát miệng thì tròn hoàn hảo
  return uHoleR*(1.+lip*((ledge-.5)*.34+(boulder-.5)*.30));
}
vec3 shaft(vec3 ro, vec3 rd, float t0){
  float t=t0, rock=0.; vec3 q=ro+rd*t;
  for(int i=0;i<170;i++){
    q=ro+rd*t;
    if(dot(q,q)>1.0004 && t>t0+.001) return space(rd);
    if(dot(q,uAxis)<-.8) break;
    float y=dot(q,uAxis);
    float d=wallR(q,rock)-length(q-uAxis*y);
    if(d<.0004) break;
    t+=max(d*.5,.0016);
  }
  float y=dot(q,uAxis), depth=1.-y;
  vec3 side=q-uAxis*y, n=-normalize(side);
  float e=.004, r1, r2; 
  float dy=(wallR(q+uAxis*e,r1)-wallR(q-uAxis*e,r2))/(2.*e);
  vec3 tang=normalize(cross(uAxis,side));
  float da=(wallR(q+tang*e,r1)-wallR(q-tang*e,r2))/(2.*e);
  n=normalize(n+uAxis*dy*1.0+tang*da*1.0);
  float band=nz(vec3(y*70.+(nz(q*30.)-.5)*1.5,2.,5.)), fine=fb(q*190.,4);
  vec3 alb=mix(vec3(.11,.055,.032),vec3(.40,.25,.14),smoothstep(.3,.7,band));
  alb=mix(alb,vec3(.20,.17,.16),smoothstep(.55,.75,nz(vec3(y*23.,9.,1.))));
  alb*=.55+.9*fine;
  float sun=max(dot(n,uSun),0.)*exp(-depth*9.);
  float ao=smoothstep(.25,.72,rock);
  vec3 col=alb*(vec3(2.6,2.3,1.9)*sun + vec3(.55,.75,1.2)*exp(-depth*5.)*(.25+.7*max(dot(n,uAxis),0.))) *(.35+.9*ao);
  // nóng dần xuống sâu: ánh cam hắt từ dưới + mạch nham
  float hot=smoothstep(.06,.75,depth);
  col+=alb*vec3(4.5,1.3,.28)*hot*(.25+1.5*max(-dot(n,uAxis),0.))*(.4+ao);
  float vein=exp(-abs(fb(q*42.,4)-.5)*34.);
  col+=mix(vec3(3.0,.62,.07),vec3(3.5,2.0,.6),smoothstep(.5,1.,depth))*vein*smoothstep(.16,.6,depth);
  col+=vec3(.55,.75,1.0)*exp(-depth/.010)*.8;            // viền miệng
  col*=1.-.93*smoothstep(.02,.34,depth)*(1.-smoothstep(1.0,1.7,depth));   // khoảng tối giữa: thấy độ sâu
  float ring=pow(abs(cos(y*19.)),90.);                                            // gờ tầng thu nhỏ dần
  col*=1.-.55*smoothstep(.1,.5,depth)*(1.-ring);
  col+=mix(vec3(.55,.85,1.5),vec3(3.0,.75,.10),smoothstep(.15,.75,depth))*ring*(.7+.6*rock)*smoothstep(.06,.14,depth);
  col=mix(col, vec3(1.3,.24,.02), smoothstep(1.3,1.9,depth)*.85);
  col+=vec3(3.2,2.2,1.0)*smoothstep(1.7,2.0,depth);
  return col;
}
float cloudAt(vec3 n){
  float c=textureLod(uCloud,uvOf(uRot*n),0.).r;
  return clamp(smoothstep(.04,.85,c)*(.55+.95*(fb(n*260.,3))),0.,1.);
}
void main(){
  vec3 ro=uPos, rd=camRay();
  vec3 ax=uAxis;
  if(dot(ro,ro)<1.){ frag=vec4(shaft(ro,rd,0.001),1.); return; }
  float b=dot(ro,rd), c=dot(ro,ro)-1., disc=b*b-c;
  float tc=max(-b,0.); vec3 qn=ro+rd*tc; float alt=length(qn)-1.;
  vec3 col;
  if(disc<0.||b>0.){
    col=space(rd);
    float day=smoothstep(-.35,.45,dot(normalize(qn),uSun));
    col+=(vec3(.30,.58,1.0)*exp(-max(alt,0.)/.012)*1.3+vec3(.06,.18,.55)*exp(-max(alt,0.)/.05)*.6)*(.15+.85*day);
  } else {
    float t=-b-sqrt(disc); vec3 p=ro+rd*t;
    float ang=length(p-ax*dot(p,ax));
    bool front=dot(p,ax)>0.;
    if(front && ang<uHoleR){ col=shaft(ro,rd,t); }
    else {
      vec3 n=normalize(p); vec3 m=uRot*n;
      float nl=dot(n,uSun), day=smoothstep(-.1,.3,nl), mu=max(dot(n,-rd),0.);
      vec3 a=toLin(textureLod(uMap,uvOf(m),0.).rgb);
      a*=1.+.6*(fb(n*520.,3)-.5);
      float cl=cloudAt(n), sh=cloudAt(normalize(n+uSun*.01));
      float away=front?smoothstep(uHoleR*1.05,uHoleR*1.6,ang):1.; cl*=away; sh*=away;
      col=a*(max(nl,0.)*1.7*(1.-.55*sh)+.03);
      col=mix(col,vec3(1.05,1.03,1.0)*(max(nl,0.)*1.05+.02*day),cl*.94);
      float rim=pow(1.-mu,3.);
      col=mix(col,vec3(.22,.48,1.05)*(.15+.85*day),rim*.85);
      col+=vec3(.02,.06,.16)*day;
    }
    if(front){                                          // vành miệng: đất cháy sẫm, vòng kính sáng, quầng
      float d=(ang-uHoleR)/uHoleR;
      if(d>0.) col*=1.-.55*exp(-d*d/.012);
      col+=vec3(.75,.95,1.25)*exp(-d*d/.00045)*2.4 + vec3(.20,.55,1.1)*exp(-abs(d)/.09)*.55;
      col+=vec3(1.3,.55,.16)*exp(-pow((d+.05)/.05,2.))*.6;
      col+=vec3(.35,.65,1.0)*exp(-pow((d-.22)/.008,2.))*.5;
    }
  }
  frag=vec4(col,1.);
}
