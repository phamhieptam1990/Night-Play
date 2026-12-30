// Nền cận cảnh: xanh băng, đường chân cồn cát nhoè xa, vài đốm sáng mềm và hạt băng trôi.
uniform float uK;
void main(){
  vec3 rd=camRay(); vec2 p=(gl_FragCoord.xy/uRes-.5)*vec2(uRes.x/uRes.y,1.);
  vec3 col=mix(vec3(.010,.045,.085),vec3(.004,.010,.030),smoothstep(-.05,.5,p.y));
  float hz=-.02+(nz(vec3(p.x*3.+uTime*.05,1.,1.))-.5)*.16;
  col+=vec3(.07,.24,.36)*exp(-pow((p.y-hz)/.10,2.));
  float dune=smoothstep(hz+.02,hz-.03,p.y);
  col=mix(col,vec3(.003,.014,.030)+vec3(.010,.035,.06)*fb(vec3(p*vec2(3.,11.),2.),3),dune);
  for(int i=0;i<26;i++){
    vec3 h=hash33(vec3(float(i)*3.1,7.,2.));
    vec2 c=vec2((h.x-.5)*.7, fract(h.y-uTime*.012*(.4+h.z))-.5);
    float r=.010+.034*h.z*h.z;
    float d=length(p-c);
    col+=mix(vec3(.10,.32,.55),vec3(.30,.55,.75),h.x)*smoothstep(r,r*.82,d)*(.20+.25*h.y)*uK;
  }
  frag=vec4(col,1.);
}
