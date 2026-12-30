// Tâm Trái Đất: quả cầu lõi trong sôi sáng, biển ánh sáng dạng dòng đối lưu, ống kính, ô mặt cắt ngày đêm quay.
uniform sampler2D uMap;
uniform vec4 uSph;                 // tâm + bán kính lõi trong
uniform float uTube, uScrollY, uSea, uHeatK, uDim;
uniform vec4 uMini;                // ô mặt cắt: tâm (uv), bán kính (theo chiều cao), độ hiện
uniform float uSpin, uRays, uBokeh;
uniform vec3 uRayCol;
uniform vec3 uColA, uColB, uColC;
float fil(vec3 p){ vec3 w=vec3(fb(p,3),fb(p+5.2,3),fb(p+9.1,3))-.5; return fb(p+w*3.2,5); }
vec3 surface(vec3 n){
  float t=uTime*.12;
  float a=fil(n*4.+vec3(t,-t,0.)), g=fb(n*19.+fb(n*9.,3)*3.+t*3.,4);
  vec3 c=mix(vec3(1.1,.34,.03),vec3(2.0,1.05,.22),smoothstep(.34,.55,a));
  c=mix(c,vec3(3.2,2.6,1.4),smoothstep(.55,.72,a));
  c*=.55+.95*g;
  c+=vec3(2.6,1.7,.6)*exp(-abs(g-.5)*28.)*.55;
  return c;
}
void main(){
  vec3 ro=uPos, rd=camRay();
  // nền: dòng đối lưu nhiều lớp quanh hướng lõi
  vec3 toC=normalize(uSph.xyz-ro);
  float m=max(dot(rd,toC),0.);
  float a=fil(rd*2.6+vec3(0.,uTime*.10,0.)), b=fil(rd*5.5-vec3(uTime*.14,0.,0.));
  vec3 col=mix(uColA,uColB,smoothstep(.36,.62,a));
  col+=uColC*exp(-abs(b-.5)*16.)*(.20+.9*pow(m,3.))*uSea;
  col+=uColC*(pow(m,14.)*.9+pow(m,3.)*.18);
  // lõi trong
  float tHit=1e9;
  if(uSph.w>0.){
    vec3 oc=ro-uSph.xyz; float bb=dot(oc,rd), cc=dot(oc,oc)-uSph.w*uSph.w, di=bb*bb-cc;
    float near=length(oc-rd*bb)/uSph.w;
    if(di>0. && bb<0.){
      tHit=-bb-sqrt(di); vec3 n=normalize(ro+rd*tHit-uSph.xyz); float mu=max(dot(n,-rd),0.);
      col=surface(n)*(.55+.55*pow(mu,.5))*uHeatK+vec3(3.,1.5,.35)*pow(1.-mu,3.)*1.2;
    } else if(bb<0.){
      float x=near-1.; vec3 rel=normalize(rd-toC*dot(rd,toC));
      float ray=fb(rel*5.+vec3(0.,0.,uTime*.25),4);
      col+=vec3(3.0,1.5,.35)*exp(-x/.05)*.9+vec3(1.6,.62,.10)*exp(-x/.35)*(.25+1.5*smoothstep(.4,.75,ray));
    }
  }
  // ống kính quanh người: vòng gân nối xuống lõi
  if(uTube>0.){
    float A=dot(rd.xz,rd.xz), B=dot(ro.xz,rd.xz), C=dot(ro.xz,ro.xz)-9.;
    float t=(-B+sqrt(max(B*B-A*C,0.)))/max(A,1e-5);
    if(t<tHit && t<90.){
      vec3 p=ro+rd*t; float y=p.y-uScrollY*uTime;
      float ang=atan(p.z,p.x);
      float ring=pow(abs(cos(y*1.25)),220.), rib=pow(abs(cos(ang*5.)),300.);
      vec3 n=-normalize(vec3(p.x,0.,p.z)); float fr=pow(1.-abs(dot(n,rd)),2.);
      float f=exp(-t*.035)*uTube;
      col=col*(1.-fr*.25*uTube)+vec3(1.6,.95,.45)*(ring*1.1+rib*.35)*f+vec3(.9,.55,.35)*fr*.30*uTube;
    }
  }
  col*=1.-uDim;
  vec2 sc=(gl_FragCoord.xy/uRes-.5)*vec2(uRes.x/uRes.y,1.);
  if(uRays>0.){                                   // tia sáng toả từ lõi ở dưới khung
    vec2 d=sc-vec2(.06,-.62); float r=length(d), an=atan(d.y,d.x);
    float ray=smoothstep(.46,.78,fb(vec3(an*9.,uTime*.35,2.),4))+.6*smoothstep(.55,.8,fb(vec3(an*23.,uTime*.5,7.),3));
    col+=uRayCol*ray*exp(-r*1.5)*.6*uRays + uRayCol*exp(-r*r/.075)*.9*uRays;
  }
  if(uBokeh>0.){                                  // hạt sáng ba lớp: xa nhỏ, gần to và nhoè
    for(int l=0;l<3;l++){
      float s=l==0?15.:l==1?7.:3.2;
      vec2 q=sc*s+vec2(uTime*(.10+.14*float(l))*s*.25, -uTime*(.12+.10*float(l))*s*.25)+float(l)*13.7;
      vec2 id=floor(q), f=fract(q)-.5; float h=hash13(vec3(id,float(l)+3.));
      if(h>.45) continue;
      vec3 j=hash33(vec3(id,float(l)+9.))-.5;
      float d=length(f-j.xy*.45), rad=l==0?.05:l==1?.09:.19, soft=l==2?.10:.025;
      float g=(1.-smoothstep(rad-soft,rad+soft,d));
      col+=mix(uRayCol,vec3(1.6,1.3,1.0),h)*g*(l==0?1.1:l==1?.55:.20)*uBokeh;
    }
  }
  // ô mặt cắt: Trái Đất bé, đường hầm, chấm người ở tâm, ngày đêm quay vun vút
  if(uMini.w>0.){
    vec2 d=(gl_FragCoord.xy/uRes-vec2(uMini.x,1.-uMini.y))*vec2(uRes.x/uRes.y,1.)/uMini.z;
    float r=length(d);
    vec3 glass=vec3(.004,.010,.028);
    float k=1.-smoothstep(1.34,1.37,r);
    col=mix(col,glass,k*uMini.w*.92);
    col+=vec3(.5,.8,1.3)*exp(-pow((r-1.36)/.010,2.))*uMini.w;
    if(r<1.){
      vec3 n=vec3(d,sqrt(1.-r*r));
      vec3 sun=vec3(sin(uSpin),.15,cos(uSpin));
      float ca=cos(uSpin), sa=sin(uSpin);
      vec3 mm=vec3(ca*n.x-sa*n.z,n.y,sa*n.x+ca*n.z);
      vec3 tex=toLin(textureLod(uMap,vec2(atan(mm.x,mm.z)/6.28318+.5,.5-asin(clamp(mm.y,-1.,1.))/3.14159),2.).rgb);
      float day=smoothstep(-.15,.3,dot(n,sun));
      vec3 e=tex*(.05+1.9*day)+vec3(.1,.25,.6)*pow(1.-n.z,2.);
      if(d.x>0. && d.y<.0+.9){                        // nửa bên phải bổ ra
        float q=r;
        vec3 l=vec3(.45,.09,.03);
        l=mix(l,vec3(1.1,.45,.05),smoothstep(.57,.53,q));
        l=mix(l,vec3(2.0,1.7,1.0),smoothstep(.22,.19,q));
        e=l+vec3(.8,.5,.3)*exp(-pow((q-.97)/.012,2.));
      }
      if(abs(d.x)<.045) e=vec3(.01,.04,.09)+vec3(.4,.8,1.4)*exp(-pow((abs(d.x)-.045)/.012,2.));
      e+=vec3(1.5,2.0,3.0)*exp(-r*r/.0016);
      col=mix(col,e,uMini.w);
    }
    float orbit=exp(-pow((r-1.16)/.008,2.));
    float sa2=atan(d.y,d.x);
    col+=vec3(1.8,1.3,.5)*orbit*uMini.w*(.15+.85*pow(.5+.5*cos(sa2+uSpin),6.));
  }
  frag=vec4(col,1.);
}
