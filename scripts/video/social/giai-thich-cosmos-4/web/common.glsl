// Phần chung của ba shader nền: tia máy quay, nhiễu trơn từ texture 3D, trời sao.
uniform vec2 uRes, uJit, uShift;
uniform vec3 uPos, uFwd, uRight, uUp;
uniform float uTan, uTime, uFish;
out vec4 frag;
vec3 camRay(){
  vec2 p=(gl_FragCoord.xy+uJit)/uRes*2.-1.-uShift;
  if(uFish>0.){                                  // ống kính mắt cá: góc tỉ lệ với khoảng cách tới tâm
    vec2 q=vec2(p.x*uRes.x/uRes.y,p.y); float r=max(length(q),1e-5), a=r*uFish; q/=r;
    return uFwd*cos(a)+(uRight*q.x+uUp*q.y)*sin(a);
  }
  return normalize(uFwd + uRight*p.x*uTan*uRes.x/uRes.y + uUp*p.y*uTan);
}
float nz(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return textureLod(uN,(i+f+.5)/64.,0.).r; }
float fb(vec3 p, int n){ float a=.5,s=0.,w=0.; for(int i=0;i<n;i++){ s+=a*nz(p); w+=a; p=p.zxy*2.07+vec3(11.7,3.1,7.9); a*=.55; } return s/w; }
vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 space(vec3 d){
  float px=2.*uTan/uRes.y;
  vec3 col=stars(d,34.,.11,px)*.8+stars(d,90.,.11,px)*.34+stars(d,200.,.10,px)*.15;
  float band=exp(-pow(dot(d,normalize(vec3(.5,.8,.2)))*2.6,2.));
  col+=vec3(.0016,.0030,.0095)+vec3(.006,.010,.030)*smoothstep(.42,.8,fbm(d*7.+3.))*band;
  return col;
}
