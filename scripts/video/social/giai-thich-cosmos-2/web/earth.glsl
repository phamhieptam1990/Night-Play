// Trái Đất: ảnh NASA Blue Marble + mây/đèn (Solar System Scope) + khí quyển tán xạ một lần.
uniform sampler2D uDay, uCloud, uNight;
uniform vec3 uPos, uSun;
uniform float uStarK;
const float RA=1.030, HS=.0042;
const vec3 BETA=vec3(10.,24.,62.);
vec2 sph(vec3 o, vec3 d, float r){ float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c; if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); return vec2(-b-h,-b+h); }
vec2 uvOf(vec3 n){ return vec2(atan(n.x,n.z)/6.2831853+.5, .5-asin(clamp(n.y,-1.,1.))/3.14159265); }
float cloudAt(vec3 n){
  vec2 u=uvOf(n);
  float c=texture(uCloud,u).r;
  float det=fbm(n*260.)*.6+fbm(n*900.)*.4;
  return clamp(smoothstep(.04,.85,c)*(.55+.95*det),0.,1.);
}
vec3 earth(vec3 d, float px){
  vec2 ta=sph(uPos,d,RA), tg=sph(uPos,d,1.);
  bool hit=tg.x>0.&&tg.x<1e8;
  vec3 col;
  if(hit){
    vec3 n=normalize(uPos+d*tg.x);
    float nl=dot(n,uSun), day=smoothstep(-.12,.25,nl);
    vec3 a=pow(texture(uDay,uvOf(n)).rgb,vec3(2.2));
    float sea=smoothstep(0.,.045,a.b-a.r)*(1.-smoothstep(.12,.3,a.g));
    a*=1.+.5*(fbm(n*520.)-.5);
    vec3 cn=normalize(uPos+d*sph(uPos,d,1.006).x);
    float cl=cloudAt(cn), sh=cloudAt(normalize(n+uSun*.008));
    float lit=max(nl,0.);
    col=a*(lit*1.45*(1.-.55*sh)+.012);
    vec3 r=reflect(d,n);
    col+=vec3(1.6,1.15,.7)*sea*(pow(max(dot(r,uSun),0.),60.)*2.2+pow(max(dot(r,uSun),0.),9.)*.12)*(1.-cl)*day;
    vec3 cc=mix(vec3(1.,.55,.3),vec3(1.),smoothstep(0.,.45,nl))*(lit*1.0+.02*day);
    col=mix(col,cc,cl*.96);
    col+=pow(texture(uNight,uvOf(n)).rgb,vec3(2.2))*vec3(2.2,1.5,.8)*(1.-day)*(1.-cl*.8)*1.6;
  } else {
    col=sky(d,px)*uStarK;
  }
  // khí quyển
  float t0=max(ta.x,0.), t1=hit?tg.x:ta.y;
  if(t1>t0){
    const int N=20; float ds=(t1-t0)/float(N); vec3 od=vec3(0.), sum=vec3(0.);
    float mu=dot(d,uSun);
    for(int i=0;i<N;i++){
      vec3 p=uPos+d*(t0+ds*(float(i)+.5)); float r=length(p);
      float den=exp(-max(r-1.,0.)/HS)*ds;
      od+=BETA*den;
      float sd=dot(p/r,uSun), l=smoothstep(-.2,.25,sd);
      vec3 sunT=mix(vec3(1.,.42,.16),vec3(1.),smoothstep(-.05,.35,sd));
      sum+=den*l*sunT*exp(-od*.75);
    }
    col*=exp(-od*.45);
    col+=sum*BETA*(.75*(1.+mu*mu)*.42);
  }
  // quầng ngoài mỏng và mặt trời loá
  if(!hit){ float b=length(cross(uPos,d)); if(dot(uPos,d)<0.) col+=vec3(.02,.10,.42)*exp(-max(b-1.,0.)/.018)*smoothstep(-.2,.3,dot(normalize(uPos+d*max(-dot(uPos,d),0.)),uSun)); }
  return col;
}
