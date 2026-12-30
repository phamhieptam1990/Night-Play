// Trái Đất thủy tinh bổ một góc phần tư, giếng chạy xuyên trục; hạt sáng (người rơi) kéo vệt trong giếng.
uniform sampler2D uMap, uCloud;
uniform mat3 uRot, uCut;           // thế giới -> hệ bản đồ / hệ góc cắt (trục y' = giếng)
uniform float uBead, uTrail, uArrive;
const float TR=.055;
float sdf(vec3 p){
  vec3 q=uCut*p;
  float s=length(p)-1.;
  float half_=max(s,q.z);                     // bổ đôi: bỏ nửa z>0
  float core=length(q)-.205;                  // lõi trong nổi khối khỏi mặt cắt
  return max(min(half_,core),-(length(q.xz)-TR));
}
float hgt(vec3 p){                               // độ nổi của vân: dòng đối lưu xoáy
  vec3 w=vec3(fb(p*3.,3), fb(p*3.+5.2,3), fb(p*3.+9.1,3))-.5;
  return fb(p*7.+w*4.5+vec3(0,uTime*.10,0),5);
}
vec3 layer(float r, vec3 p){
  float w=(fb(p*6.+vec3(0,uTime*.15,0),4)-.5);
  float rr=r+w*.040;
  float flow=hgt(p), vein=exp(-abs(flow-.5)*30.);
  vec3 c=vec3(.20,.085,.045);                                                   // vỏ
  c=mix(c, vec3(.42,.055,.030), smoothstep(.975,.955,rr));                       // manti trên
  c=mix(c, vec3(.86,.19,.030), smoothstep(.87,.76,rr));
  c=mix(c, vec3(.60,.075,.025), smoothstep(.72,.60,rr));
  c=mix(c, vec3(1.15,.50,.045), smoothstep(.565,.535,rr));                       // lõi ngoài
  c=mix(c, vec3(1.30,.80,.14), smoothstep(.46,.26,rr));
  c=mix(c, vec3(1.7,1.45,.85), smoothstep(.225,.195,r));                         // lõi trong
  c*=.40+1.25*smoothstep(.28,.72,flow);
  c+=vec3(.9,.42,.08)*vein*smoothstep(.98,.55,rr)*.55;
  float seam=exp(-pow((r-.955)/.005,2.))+exp(-pow((r-.555)/.007,2.));
  float groove=exp(-pow((rr-.735)/.008,2.))+exp(-pow((rr-.87)/.006,2.));
  return pow(c,vec3(1.45))*(1.-.45*groove)+vec3(1.5,.85,.35)*seam*.75;
}
void main(){
  vec3 ro=uPos, rd=camRay();
  float t=max(length(ro)-1.35,0.); bool hit=false;
  for(int i=0;i<160;i++){
    vec3 p=ro+rd*t; float d=sdf(p);
    if(d<.0005){ hit=true; break; }
    t+=max(d*.8,.0008); if(t>length(ro)+1.6) break;
  }
  vec3 col=space(rd);
  float near=length(ro+rd*max(-dot(ro,rd),0.));
  vec3 sun=normalize(vec3(-.55,.5,.65));
  if(hit){
    vec3 p=ro+rd*t; float r=length(p); vec3 q=uCut*p;
    vec2 e=vec2(.0012,0.);
    vec3 n=normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy), sdf(p+e.yxy)-sdf(p-e.yxy), sdf(p+e.yyx)-sdf(p-e.yyx)));
    float mu=max(dot(n,-rd),0.);
    if(r<.996 && length(q.xz)<TR+.004 && r>.2){                 // lòng giếng: kính tối, gân sáng
      float ring=pow(abs(sin(q.y*70.)),24.);
      col=layer(r,p)*.12+vec3(.02,.05,.10)+vec3(.20,.55,1.0)*ring*.35;
      col+=vec3(.5,.85,1.4)*pow(1.-mu,2.)*.6;
    } else if(r<.996){                                  // mặt cắt
      vec3 nn=n;
      if(r>.21){ float e2=.006; float h0=hgt(p);                // vân nổi khối theo nắng
        nn=normalize(n-(vec3(hgt(p+vec3(e2,0,0)),hgt(p+vec3(0,e2,0)),hgt(p+vec3(0,0,e2)))-h0)/e2*.09); }
      float lit=max(dot(nn,sun),0.);
      col=layer(r,p)*(.34+.95*lit)+vec3(1.,.9,.8)*pow(max(dot(reflect(rd,nn),sun),0.),28.)*.22;
      if(r<.21){ col=layer(.19,n*.6+p)*(.55+.6*mu)+vec3(1.4,.8,.25)*pow(1.-mu,2.); }
      col*=1.-.45*exp(-max(r-.205,0.)/.035)*step(.206,r);      // bóng tiếp xúc quanh lõi
      col+=vec3(.8,.88,1.)*exp(-(1.-r)/.006)*.8;
      float ed=length(q.xz)-TR;
      col+=vec3(.55,.85,1.4)*exp(-ed/.004)*1.3+vec3(.2,.4,.9)*exp(-ed/.03)*.25;
    } else {
      vec3 m=uRot*normalize(p);
      vec2 uv=vec2(atan(m.x,m.z)/6.28318+.5, .5-asin(clamp(m.y,-1.,1.))/3.14159);
      vec3 a=toLin(textureLod(uMap,uv,0.).rgb);
      float cl=smoothstep(.05,.9,textureLod(uCloud,uv,0.).r);
      float nl=max(dot(n,sun),0.), rim=pow(1.-mu,2.6);
      col=mix(a*1.5,vec3(.9),cl*.85)*(.08+1.0*nl);
      col=mix(col,vec3(.25,.5,1.1),rim*.8);
    }
  } else {
    col+=vec3(.20,.45,1.0)*exp(-max(near-1.,0.)/.018)*.55+vec3(.05,.12,.35)*exp(-max(near-1.,0.)/.14)*.7;
  }
  // hạt sáng + vệt trong giếng (trục y')
  vec3 o=uCut*ro, d=uCut*rd;
  float b=d.y, den=max(1.-b*b,1e-4);
  float s=(-dot(o,d)*b+o.y)/den;                       // tham số trên trục gần tia nhất
  float y=clamp(s,uBead,min(uBead+uTrail,1.02));
  float tt=max(dot(vec3(0,y,0)-o,d),0.);
  float dist=length(o+d*tt-vec3(0,y,0));
  float fade=1.-clamp((y-uBead)/max(uTrail,.001),0.,1.);
  col+=vec3(.45,.85,1.6)*(exp(-dist*dist/(.011*.011))*2.6+exp(-dist/.03)*.5)*fade*fade*step(.001,uTrail);
  vec3 bp=vec3(0,uBead,0); float db=length(o+d*max(dot(bp-o,d),0.)-bp);
  col+=vec3(1.0,1.3,1.8)*(exp(-db*db/(.02*.02))*2.0+exp(-db/.06)*.5);
  vec3 ex=vec3(0,-1.0,0); float de=length(o+d*max(dot(ex-o,d),0.)-ex);
  col+=vec3(.7,1.0,1.6)*uArrive*(exp(-de*de/.004)*2.+exp(-de/.16)*.6+exp(-pow((de-.10-.22*uArrive)/.012,2.))*.7);
  frag=vec4(col,1.);
}
