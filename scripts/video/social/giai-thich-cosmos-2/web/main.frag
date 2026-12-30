// Nền: 0 Trái Đất, 1 trời sao lạnh, 2 buồng thử, 3 cận trong cơ thể, 4 tối hẳn, 5 mặt lưỡi. Alpha = bán kính nhoè.
uniform vec3 uFwd, uRight, uUp;
uniform vec2 uJit;
uniform float uTan, uTime, uMode;
uniform vec4 uP;
out vec4 o;
vec3 cold(vec3 d, float px){
  vec3 c=stars(d,34.,.09,px)*.8+stars(d,90.,.05,px)*.25+stars(d,16.,.08,px*1.6)*1.3+vec3(.0022,.0050,.0180);
  float n=fbm(d*2.6+1.), m=fbm(d*6.+n*4.);
  c+=vec3(.010,.050,.140)*smoothstep(.42,.85,m)*1.1+vec3(.045,.015,.11)*smoothstep(.5,.8,n)*.8;
  return c;
}
vec3 inside(vec2 uv, float plain){
  vec2 p=uv*vec2(uRes.x/uRes.y,1.);
  vec3 c=mix(vec3(.001,.004,.016),vec3(.006,.022,.062),exp(-dot(p,p)*1.1));
  if(plain<.5){
    for(int l=0;l<2;l++){
      float s=l==0?4.2:7.5; vec2 q=vec2(.82*p.x+.57*p.y,-.57*p.x+.82*p.y)*s+vec2(uTime*.04,float(l)*7.3);
      vec2 g=floor(q), f=fract(q); float a=9., b=9., h=0.;
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 k=vec2(i,j); vec3 r=hash33(vec3(g+k,float(l)+2.)); float dd=length(k+r.xy*.85-f); if(dd<a){ b=a; a=dd; h=r.z; } else if(dd<b) b=dd; }
      float wall=exp(-(b-a)*(l==0?11.:8.)), nucleus=exp(-a*a*22.);
      c+=(vec3(.020,.075,.20)*wall+vec3(.11,.03,.09)*nucleus*h+vec3(.010,.028,.065)*h*(1.-a))*(l==0?.85:.45)*(.35+.65*exp(-dot(p,p)*.9));
    }
  }
  for(int i=0;i<46;i++){
    vec3 h=hash33(vec3(float(i),9.,1.)); vec2 q=(h.xy-.5)*vec2(1.1,2.1); q.y+=.02*sin(uTime*.5+h.z*20.);
    float r=.006+.045*h.z*h.z, dd=length(p*1.-q*.5*2.*vec2(1.,.5));
    c+=mix(vec3(.05,.20,.55),vec3(.55,.20,.10),step(.75,fract(h.z*7.)))*(smoothstep(r,r*.75,dd)*.10+exp(-pow((dd-r*.86)/(r*.12),2.))*.09);
  }
  return c;
}
void main(){
  vec2 frag=gl_FragCoord.xy+uJit;
  vec2 uv=frag/uRes*2.-1.;
  int m=int(uMode+.5);
  vec3 d=normalize(uFwd+(uv.x*uRight*(uRes.x/uRes.y)+uv.y*uUp)*uTan);
  float px=2.*uTan/uRes.y;
  if(m==0) o=vec4(earth(d,px),0.);
  else if(m==1) o=vec4(cold(d,px),0.);
  else if(m==2) o=vec4(chamber(uv,uP.y,uP.z,uP.w),0.);
  else if(m==3) o=vec4(inside(uv,uP.x),0.);
  else if(m==4) o=vec4(sky(d,px)*.05,0.);
  else o=tongue(uv);
}
