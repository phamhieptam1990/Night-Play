// Ghép cuối: nền HDR (có thể nhoè xa) + lớp diễn viên Blender + bụi tiền cảnh + quầng sáng + vệt loá + hạt phim.
uniform sampler2D uBg, uFg, uB1, uB2, uB3, uB4, uB5, uStreak;
uniform vec2 uRes, uLight;
uniform float uDefocus, uExp, uTime, uBloom, uHasFg, uFgGain, uDust, uFlash, uFade, uSeed, uStreakK, uDustV;
uniform vec2 uDustDir, uBurstAt;
uniform float uBurst;
uniform vec3 uFgTint, uShadow, uGlint;      // uShadow: tâm (uv) + bán kính (theo chiều cao); uGlint: vị trí + độ sáng
uniform float uRush, uRed, uT, uDur;
uniform vec2 uHole;
out vec4 frag;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 bgAt(vec2 uv){
  if(uDefocus<=0.) return texture(uBg,uv).rgb;
  vec3 s=vec3(0.); float w=0.;
  for(int i=0;i<48;i++){
    float a=float(i)*2.39996, r=sqrt(float(i)/48.)*uDefocus;
    vec2 o=vec2(cos(a),sin(a))*r*vec2(uRes.y/uRes.x,1.);
    vec3 c=texture(uBg,uv+o).rgb; float k=1.+dot(c,vec3(.3));
    s+=c*k; w+=k;
  }
  return s/w;
}
// bụi và tia lửa lướt qua: mỗi lớp là lưới ô, mỗi ô một hạt kéo vệt theo uDustDir
vec3 dust(vec2 uv){
  vec3 col=vec3(0.);
  vec2 dir=normalize(uDustDir), nrm=vec2(-dir.y,dir.x);
  vec2 p=vec2(uv.x*uRes.x/uRes.y, uv.y);
  for(int l=0;l<3;l++){
    float sc=(l==0?26.:l==1?12.:4.5);
    float sp=uDustV*(l==0?.22:l==1?.5:1.1);
    vec2 q=vec2(dot(p,dir), dot(p,nrm))*sc;
    q.x-=uTime*sp*sc;
    vec2 cell=floor(q), f=fract(q)-.5;
    float h=hash13(vec3(mod(cell.x,sc*8.),cell.y,float(l)));
    if(h>(l==2?.10:.16)) continue;
    vec3 j=hash33(vec3(cell.y,mod(cell.x,sc*8.),float(l)+4.))-.5;
    vec2 d=f-j.xy*.5;
    float len=.03+uDustV*(l==2?.13:.09), wid=(l==2?.022:.028);
    float g=exp(-d.x*d.x/(len*len)*2.2-d.y*d.y/(wid*wid))*(1.-smoothstep(.36,.5,max(abs(f.x),abs(f.y))));
    vec3 tint=mix(vec3(1.6,.75,.25),vec3(.5,.7,1.4),step(.75,hash13(vec3(cell,9.))));
    col+=tint*g*(l==2?.40:l==1?.6:.5)*(.9+j.z);
  }
  return col;
}
// bung tia: vệt lửa toả từ tâm hố lúc đại cảnh bật lại
vec3 burst(vec2 uv){
  vec2 d=(uv-uBurstAt)*vec2(uRes.x/uRes.y,1.);
  float r=length(d), a=atan(d.y,d.x)/6.28318+.5;
  vec3 col=vec3(0.);
  for(int l=0;l<2;l++){
    float n=l==0?150.:70., i=floor(a*n), h=hash13(vec3(i,float(l),3.)), h2=hash13(vec3(i,float(l),8.));
    float across=(fract(a*n)-.5)/n*6.28318*r;
    float head=.08+(1.-pow(1.-uBurst,2.4))*(.25+h*.9)+h2*.10, len=(.02+.16*h2)*(1.-uBurst*.6);
    float along=clamp((r-(head-len))/len,0.,1.)*step(r,head);
    col+=mix(vec3(1.8,.75,.18),vec3(1.9,1.3,.6),step(.82,h2))*along*along*exp(-across*across/(.0013*.0013))*step(h,.45);
  }
  return col*pow(1.-uBurst,1.6)*1.05;
}
// lướt tới: bụi và đá vụn lao từ xa ra hai bên màn hình, quanh tâm hố
vec3 rush(vec2 uv){
  vec2 d=(uv-uHole)*vec2(uRes.x/uRes.y,1.);
  float r=length(d), a=atan(d.y,d.x)/6.28318+.5;
  vec3 col=vec3(0.);
  for(int l=0;l<3;l++){
    float n=l==0?130.:l==1?60.:22., i=floor(a*n), h=hash13(vec3(i,float(l),21.)), h2=hash13(vec3(i,float(l),33.));
    float sp=floor((.45+.5*h2)*(l==2?1.5:1.)*uDur)/uDur;          // số vòng nguyên: nối vòng liền
    float ph=fract(h+uT*sp);
    float head=.06+ph*ph*1.35, len=.012+ph*ph*(l==2?.20:.12)*uRush;
    float across=(fract(a*n)-.5-(h2-.5)*.5)/n*6.28318*r;
    float wid=(l==2?.0030:.0011)*(.35+1.4*ph);
    float along=clamp((r-(head-len))/len,0.,1.)*step(r,head);
    col+=mix(vec3(1.7,.85,.3),vec3(.55,.75,1.4),step(.78,h2))*along*exp(-across*across/(wid*wid))*smoothstep(.05,.3,ph)
      *step(h2,l==2?.30:.6)*(l==2?.55:.8)*along;
  }
  return col*min(uRush,1.4)*.8;
}
// chấm sáng của người ở mép bóng đen khi nhìn từ rất xa
vec3 glint(vec2 uv){
  vec2 d=(uv-uGlint.xy)*vec2(uRes.x/uRes.y,1.);
  float r=length(d);
  float core=exp(-r*r/(.0032*.0032))*1.6, halo=exp(-r/.014)*.45;
  float ray=(exp(-abs(d.y)/.0011-abs(d.x)/.030)+exp(-abs(d.x)/.0011-abs(d.y)/.022))*.8;
  return mix(vec3(.9,.95,1.2),vec3(1.5,.34,.14),uRed)*(core+halo+ray)*uGlint.z;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=bgAt(uv);
  vec3 halo=texture(uB3,uv).rgb;
  if(uHasFg>0.){
    vec2 t=vec2(uv.x*.5, 1.-uv.y);
    vec3 pm=texture(uFg,t).rgb; float a=texture(uFg,t+vec2(.5,0.)).r;
    // viền hắt sáng nền tràn vào mép diễn viên
    float ab=0.; for(int i=0;i<8;i++){ float an=float(i)*.785; ab+=texture(uFg,t+vec2(.5,0.)+vec2(cos(an)*.5,sin(an)*uRes.x/uRes.y)*.012).r; }
    float edge=clamp(a-ab/8.,0.,1.);
    vec3 f=lin(pm)*2.*uFgGain*uFgTint;
    c=c*(1.-a*.92)+f+halo*edge*1.6;
  }
  // trong bóng đen không cho quầng sáng và vệt loá tràn vào: bóng đen phải đen
  vec2 sd=(uv-uShadow.xy)*vec2(uRes.x/uRes.y,1.);
  float shade=(1.-smoothstep(uShadow.z*.94,uShadow.z*1.01,length(sd)))*(1.-smoothstep(.02,.30,max(c.r,max(c.g,c.b))));
  c+=dust(uv)*uDust*(1.-.7*shade);
  if(uRush>0.) c+=rush(uv)*(1.-.6*shade);
  if(uGlint.z>0.) c+=glint(uv);
  if(uBurst>=0.) c+=burst(uv)*(1.-.9*shade);
  vec3 bloom=texture(uB1,uv).rgb*.30+texture(uB2,uv).rgb*.30+texture(uB3,uv).rgb*.34+texture(uB4,uv).rgb*.36+texture(uB5,uv).rgb*.40;
  c+=bloom*uBloom*(1.-.95*shade);
  vec3 st=vec3(0.);
  for(int i=-64;i<=64;i++){
    float x=float(i)/64.;
    st+=texture(uStreak, uv+vec2(x*.50,0.)).rgb*exp(-abs(x)*3.4);
  }
  c+=st/36.*vec3(.45,.55,.85)*uStreakK*.6*(1.-shade);
  c*=uExp;
  // loé vàng nóng: nhân sáng phần đã sáng + phủ vàng nhẹ, không làm xám vùng tối
  c=c*(1.+uFlash*vec3(3.0,1.8,.5))+vec3(.55,.24,.02)*uFlash*(1.-.5*shade);
  vec2 v=(uv-.5)*vec2(1.,1.25);
  c*=1.-.55*smoothstep(.18,.75,dot(v,v)*1.6);
  c=aces(c);
  c=pow(c,vec3(1./2.2));
  float n=hash13(vec3(gl_FragCoord.xy,uSeed))+hash13(vec3(gl_FragCoord.yx,uSeed+3.))-1.;
  c+=n*(.012+.018*(1.-dot(c,vec3(.333))))*.9;
  frag=vec4(c*uFade,1.);
}
