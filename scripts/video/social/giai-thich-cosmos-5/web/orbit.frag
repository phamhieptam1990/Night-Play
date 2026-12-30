// Quỹ đạo: Titan cam mờ sương, Sao Thổ và vành đai choán nền, trời đen.
uniform vec3 uSun, uSatPos, uRingN;
uniform float uSatR, uGlow;
float sph(vec3 ro, vec3 rd, vec3 c, float r){ vec3 o=ro-c; float b=dot(o,rd), h=b*b-dot(o,o)+r*r; return h<0.?1e9:(-b-sqrt(h)); }
float ringDens(float r){
  float x=r/uSatR; if(x<1.24||x>2.32) return 0.;
  float d=.55+.45*nz(vec3(x*38.,.5,.5)); d*=smoothstep(1.24,1.30,x)*smoothstep(2.32,2.24,x);
  d*=1.-.9*smoothstep(.035,.012,abs(x-1.95));
  d*=mix(.45,1.,smoothstep(1.48,1.56,x));
  return d;
}
void main(){
  vec3 ro=uPos, rd=camRay();
  vec3 col=space(rd)*1.1;
  float ts=sph(ro,rd,uSatPos,uSatR), tt=sph(ro,rd,vec3(0.),1.);
  float tr=dot(uSatPos-ro,uRingN)/dot(rd,uRingN);
  if(ts<1e8){
    vec3 n=normalize(ro+rd*ts-uSatPos);
    float lat=dot(n,uRingN);
    float b=nz(vec3(lat*9.+nz(n*3.)*.5,.3,.7))*.6+nz(vec3(lat*27.,1.3,.2))*.4;
    vec3 alb=mix(vec3(.36,.22,.11),vec3(.86,.66,.38),smoothstep(.3,.72,b));
    float nl=max(dot(n,uSun),0.);
    vec3 p=ro+rd*ts; float ks=dot(uSatPos-p,uRingN)/dot(uSun,uRingN);
    float sh=ks>0.?1.-.75*ringDens(length(p+uSun*ks-uSatPos)):1.;
    col=alb*(nl*sh*1.25+.012);
  }
  if(tr>0. && tr<ts && tr<tt){
    vec3 p=ro+rd*tr; float r=length(p-uSatPos), d=ringDens(r);
    if(d>0.){
      float sh=sph(p,uSun,uSatPos,uSatR)<1e8 && sph(p,uSun,uSatPos,uSatR)>0. ? .10:1.;
      col=mix(col,mix(vec3(.45,.31,.18),vec3(.95,.78,.52),nz(vec3(r/uSatR*17.,2.,1.)))*sh,d*.93);
    }
  }
  vec3 oc=-ro; float k=max(dot(oc,rd),0.), dmin=length(ro+rd*k);
  if(tt<1e8){
    vec3 n=normalize(ro+rd*tt);
    vec3 m=n+vec3(0.,0.,0.); 
    float w=fb(m*2.6+vec3(uTime*.02),5), v=fb(m*7.+w*2.,4);
    float lat=n.y+(w-.5)*.35;
    vec3 alb=mix(vec3(.72,.30,.055),vec3(.98,.52,.12),smoothstep(.38,.64,w*.6+v*.4));
    alb*=.88+.24*nz(vec3(lat*11.,.2,.4));
    alb*=1.-.22*smoothstep(.55,.9,n.y);
    float nl=dot(n,uSun), day=smoothstep(-.35,.75,nl);
    float rim=pow(1.-max(dot(n,-rd),0.),2.2);
    col=alb*(day*1.15+.025);
    col=mix(col,vec3(1.0,.52,.18)*(day+.04),rim*.65);
  }
  // lớp sương khí quyển: viền cam rồi lam tím mỏng bên ngoài
  if(k>0.){
    float nl=smoothstep(-.6,.6,dot(normalize(ro+rd*k),uSun));
    float out1=exp(-max(dmin-1.,0.)/.035)*step(1.,dmin);
    col+=vec3(.95,.45,.12)*out1*(.12+.85*nl)*uGlow;
    col+=vec3(.20,.24,.75)*exp(-pow((dmin-1.085)/.022,2.))*(.08+.7*nl)*uGlow;
  }
  frag=vec4(col,1.);
}
