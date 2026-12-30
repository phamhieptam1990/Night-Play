// Bên trong đại dương hydro: (a) chìm xuống, khí hổ phách đặc dần quanh người thành lỏng bạc-lam;
// (b) ở sâu, xoáy dòng phát sáng khổng lồ quanh nguồn sáng sau lưng người. Không mặt nước, không đường ranh ngang.
uniform vec3 uScroll;
uniform vec2 uCenter;                       // chỗ nguồn sáng / người trên khung (uv từ dưới)
uniform float uSteps, uBurstL, uDepth, uSwirl, uFlashH, uDeepShot;
float ribbon(vec3 q, vec3 w, float k){ return pow(clamp(1.-abs(fb(q+w*2.3,4)-.5)*k,0.,1.),3.); }
void main(){
  vec3 ro=uPos, rd=camRay();
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 sc=(uv-uCenter)*vec2(uRes.x/uRes.y,1.);
  float rr=length(sc), ang=atan(sc.x,-sc.y);
  float jit=hash13(vec3(gl_FragCoord.xy,uJit.x*50.+uJit.y*7.));
  float s=.6+jit*.35, T=1.; vec3 acc=vec3(0.);
  for(int i=0;i<90;i++){
    if(s>52.||T<.03) break;
    float dt=.20+s*.030; vec3 p=ro+rd*s;
    vec3 v=p-vec3(0.,0.,-18.);
    // xoáy: càng gần trục càng vặn mạnh, quay theo thời gian
    float a2=uSwirl*(3.2/(1.+length(v.xy)*.16)+uTime*.42+v.z*.06);
    v.xy=mat2(cos(a2),sin(a2),-sin(a2),cos(a2))*v.xy;
    vec3 q=(v+uScroll)*vec3(.11,mix(.11,.20,uDeepShot),.11);
    vec3 w=vec3(nz(q*1.3+vec3(0,uTime*.09,0)), nz(q*1.3+17.), nz(q*1.3+31.))-.5;
    float near=smoothstep(1.4,5.,s);
    float rib=ribbon(q,w,15.)*near*smoothstep(.30,.62,nz(q*1.9+5.));
    float thin=ribbon(q*2.6+40.,w*1.7,19.)*near*smoothstep(.42,.72,nz(q*4.+11.));
    // độ đặc khí/lỏng: theo tiến trình chìm, loang theo cụm chứ không theo đường ngang
    float blot=nz((p+uScroll*.5)*.16)-.5;
    float liq=clamp(uDepth*1.55-.25+blot*1.3-p.y*.015,0.,1.);
    float gas=smoothstep(.44,.76,fb((p+uScroll*.6)*.26+w*1.1,4))*(1.-liq);
    float ext=.015+liq*.018+gas*.14;
    float a=1.-exp(-ext*dt);
    vec3 cg=vec3(.50,.23,.055)*(.55+1.5*smoothstep(.40,.74,nz(p*.55+w*2.)));
    vec3 cl=mix(vec3(.016,.060,.165), vec3(.002,.012,.050), uDeepShot)*(.6+.9*nz(q*2.+3.));
    vec3 c=mix(cg,cl,liq);
    acc+=T*a*c;
    vec3 ribC=mix(vec3(1.25,.66,.18), mix(vec3(.30,.62,1.0),vec3(.03,.22,.80),smoothstep(3.,14.,length(v.xy))), liq);
    
    acc+=T*dt*ribC*(rib*mix(.36,.50,uDeepShot)+thin*mix(.18,.30,uDeepShot))*exp(-s*.050);
    T*=1.-a; s+=dt;
  }
  vec3 cg=vec3(.55,.27,.07), cl=mix(vec3(.022,.080,.21), vec3(.003,.018,.062), uDeepShot);
  float lit=exp(-rr*rr/mix(.9,.30,uDeepShot));
  vec3 bg=mix(cg,cl,clamp(uDepth*1.3-.15,0.,1.))*(.7+.9*lit);
  vec3 col=acc+T*bg;
  // nguồn sáng: (a) rọi từ trên cao; (b) ngay sau lưng người, ngược sáng
  vec3 warm=vec3(1.45,.95,.42), cool=vec3(.42,.74,1.15);
  vec3 tint=mix(warm,cool,clamp(uDepth*1.4-.3,0.,1.));
  float halo=exp(-rr*rr/.010)*.30+exp(-rr/.15)*.09;
  col+=tint*halo*uDeepShot*(1.+uBurstL);
  vec2 d=(uv-mix(vec2(.66,1.16),uCenter,uDeepShot))*vec2(uRes.x/uRes.y,1.);
  float an=atan(d.x,-d.y), r=length(d);
  float ray=nz(vec3(an*11.,uTime*.45,1.))*.62+nz(vec3(an*29.,uTime*.8,4.))*.38;
  ray=smoothstep(.52,.85,ray)*exp(-r*mix(1.35,2.3,uDeepShot))*smoothstep(.05,.30,r);
  col+=tint*ray*(mix(.55,.20,uDeepShot)+uBurstL+uFlashH*.25);
  col+=warm*(exp(-pow(length((uv-vec2(.66,1.16))*vec2(uRes.x/uRes.y,1.)),2.)/.035)*.6)*(1.-uDeepShot)*(1.+uBurstL*2.5);
  // hạt li ti trôi: cho thấy đang chìm
  for(int k=0;k<3;k++){
    float dist=3.+float(k)*4.5; vec3 p=ro+rd*dist+uScroll*(.7+.3*float(k));
    vec3 g=p*3.0, id=floor(g), f=fract(g)-.5; vec3 o=hash33(id)-.5;
    float dd=length((f-o*.6)*vec3(1.,mix(.35,1.,uDeepShot),1.));
    col+=tint*.30*step(hash13(id+7.),.07)*exp(-dd*dd/.004)*(1.5-.4*float(k));
  }
  // bừng ở chữ "hydrogen": ánh trắng-lam dâng từ sâu bên trong, nền vẫn bạc-lam
  float core=exp(-rr*rr/.030), wide=exp(-rr/.30);
  float fil=.55+.9*nz(vec3(ang*5.,rr*9.-uTime*2.2,7.));
  col+=uFlashH*(vec3(.40,.68,.95)*core*.85 + vec3(.06,.22,.55)*wide*fil*.60);
  col*=1.-uFlashH*.30*smoothstep(.35,1.0,rr);                // rìa tối hơn chút: quầng nổi lên từ giữa
  frag=vec4(col,1.);
}
