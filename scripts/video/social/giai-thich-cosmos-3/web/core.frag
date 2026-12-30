// Sao Mộc thủy tinh cắt một góc tám: các tầng chuyển màu mượt, lõi mờ nhoè toả sáng.
uniform sampler2D uMap;
uniform mat3 uRot, uCut;           // thế giới -> hệ hành tinh / hệ góc cắt
uniform float uGlow;
float sdf(vec3 p){
  float s=length(p)-1.; vec3 q=uCut*p;
  float box=max(max(-q.x,-q.y),-q.z);       // âm trong góc x,y,z > 0
  return max(s,-box);
}
vec3 layer(float r, vec3 p){
  float w=(fb(p*4.+vec3(0,uTime*.12,0),3)-.5);
  float rr=r+w*.05;
  vec3 c=vec3(.93,.83,.66);                                            // mây
  c=mix(c, vec3(.66,.38,.20), smoothstep(1.0,.89,rr));                 // khí
  c=mix(c, vec3(.82,.56,.28), smoothstep(.93,.74,rr));                 // đặc dần
  c=mix(c, vec3(.60,.64,.70), smoothstep(.82,.54,rr));                 // lỏng ánh bạc
  c=mix(c, vec3(.24,.34,.56), smoothstep(.66,.34,rr));
  c=mix(c, vec3(1.15,.82,.52), smoothstep(.62,.12,r+w*.42));           // lõi nhoè
  c=mix(c, vec3(1.8,1.5,1.05), smoothstep(.42,.0,r+w*.38));
  float flow=fb(vec3(p*3.2)+fb(p*2.,3)*2.+vec3(0,0,uTime*.1),4);
  c*=.84+.34*flow;
  return toLin(clamp(c,0.,2.));
}
void main(){
  vec3 ro=uPos, rd=camRay();
  float t=length(ro)-1.3; bool hit=false; float glow=0.;
  for(int i=0;i<140;i++){
    vec3 p=ro+rd*t; float d=sdf(p);
    if(d<.0006){ hit=true; break; }
    t+=max(d*.8,.001); if(t>length(ro)+1.6) break;
  }
  vec3 col=space(rd);
  float tc=max(-dot(ro,rd),0.), near=length(ro+rd*tc);
  vec3 sun=normalize(vec3(-.6,.45,.65));
  if(hit){
    vec3 p=ro+rd*t; float r=length(p); vec3 q=uCut*p;
    vec2 e=vec2(.0015,0.);
    vec3 n=normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy), sdf(p+e.yxy)-sdf(p-e.yxy), sdf(p+e.yyx)-sdf(p-e.yyx)));
    float mu=max(dot(n,-rd),0.);
    if(r<.996){                                       // mặt cắt
      col=layer(r,p)*(.62+.5*mu);
      float edge=min(min(abs(q.x)+abs(q.y), abs(q.y)+abs(q.z)), abs(q.x)+abs(q.z));
      col+=vec3(.55,.70,1.)*exp(-edge/.006)*.35*smoothstep(.3,.7,r);
      col+=vec3(.8,.88,1.)*exp(-(1.-r)/.006)*.8;       // vỏ kính
      col+=vec3(1.6,.95,.42)*exp(-r*r/.045)*uGlow;
    } else {
      vec3 m=uRot*normalize(p);
      vec3 w=vec3(fb(m*24.,3), fb(m*24.+19.,3), fb(m*24.+41.,3))-.5;
      vec3 mm=normalize(m+w*.015);
      vec3 tex=textureLod(uMap, vec2(atan(mm.x,mm.z)/6.28318+.5, .5-asin(mm.y)/3.14159), 0.).rgb;
      float l=dot(tex,vec3(.33)); tex=clamp(mix(vec3(l),tex,1.4),0.,1.);
      float nl=max(dot(n,sun),0.), rim=pow(1.-mu,2.4);
      col=toLin(tex)*(.06+1.25*nl)*pow(mu,.2);
      col=mix(col, vec3(.35,.55,1.0)*.9, rim*.75);
    }
  } else {
    col+=vec3(.30,.45,.95)*exp(-max(near-1.,0.)/.02)*.55;
  }
  col+=vec3(1.5,.85,.35)*exp(-near*near/.075)*uGlow*.22;
  frag=vec4(col,1.);
}
