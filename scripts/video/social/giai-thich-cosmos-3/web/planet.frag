// Sao Mộc nhìn từ không gian: bản đồ Cassini (PIA07782) + xoáy chi tiết thủ tục, mây nổi khối theo nắng, viền khí quyển.
uniform sampler2D uMap;
uniform mat3 uRot;                 // thế giới -> hệ hành tinh
uniform vec3 uSun;
uniform float uExpo, uSpin;
const float FLAT=.935;
vec3 mapAt(vec2 uv, float lod){ return textureLod(uMap, uv, lod).rgb; }
float lum(vec3 c){ return dot(c,vec3(.3,.55,.15)); }
void main(){
  vec3 ro=uPos, rd=camRay();
  vec3 s=vec3(1.,1./FLAT,1.), o=ro*s, d=rd*s;
  float a=dot(d,d), b=dot(o,d), c=dot(o,o)-1., disc=b*b-a*c;
  // quầng khí ngoài mép
  float tc=max(-b/a,0.); vec3 q=o+d*tc; float alt=length(q)-1.;
  vec3 sun=normalize(uSun);
  if(disc<0. || -b<0.){
    vec3 col=space(rd);
    float day=smoothstep(-.35,.45,dot(normalize(q),sun));
    col+=(vec3(.42,.55,.95)*exp(-max(alt,0.)/.010)*.9+vec3(.20,.20,.35)*exp(-max(alt,0.)/.045)*.35)*day;
    frag=vec4(col,1.); return;
  }
  float t=(-b-sqrt(disc))/a; vec3 p=ro+rd*t;
  vec3 n=normalize(p*vec3(1.,1./(FLAT*FLAT),1.));
  vec3 m=uRot*normalize(p*s);
  // xoáy nhỏ: bẻ cong toạ độ bản đồ theo nhiễu, nối liền quanh cầu vì nhiễu lấy theo điểm 3D
  vec3 w=vec3(fb(m*26.,4), fb(m*26.+19.,4), fb(m*26.+41.,4))-.5;
  vec3 w2=vec3(fb((m+w*.05)*95.,3), fb((m+w*.05)*95.+7.,3), 0.)-.5;
  vec3 mm=normalize(m+w*vec3(.022,.011,.022)+w2*vec3(.008,.004,.008));
  vec2 uv=vec2(atan(mm.x,mm.z)/6.28318+.5+uSpin, .5-asin(clamp(mm.y,-1.,1.))/3.14159);
  vec3 tex=mapAt(uv,0.), soft=mapAt(uv,3.5);
  tex=clamp(tex+(tex-soft)*.75,0.,1.);
  // vân sợi chạy dọc vĩ tuyến
  float fil=fb(vec3(mm.x*60., mm.y*330.+w.x*14., mm.z*60.),4)-.5;
  tex*=1.+fil*.34;
  float l=lum(tex); tex=clamp(mix(vec3(l),tex,1.42),0.,1.);
  tex=clamp((tex-.52)*1.22+.50,0.,1.);
  // nổi khối: chênh độ sáng theo hướng nắng = chiều cao mây
  vec3 ts=uRot*sun; ts-=m*dot(ts,m); vec3 mb=normalize(mm+ts*.0035);
  vec2 uvb=vec2(atan(mb.x,mb.z)/6.28318+.5+uSpin, .5-asin(clamp(mb.y,-1.,1.))/3.14159);
  float relief=(lum(mapAt(uv,.5))-lum(mapAt(uvb,.5)))*2.2;
  float mu=max(dot(n,-rd),0.), nl=dot(n,sun);
  float day=smoothstep(-.12,.35,nl);
  // sắc cam ngả đỏ (Vết Đỏ Lớn, đai nâu), mây trắng giữ ngà
  float warm=clamp((tex.r-tex.b)*1.7-.12,0.,1.);
  tex*=mix(vec3(1.),vec3(.97,.76,.64),warm);
  vec2 g=(uv-vec2(.363,.607))*vec2(36.,44.);
  tex*=mix(vec3(1.),vec3(.93,.62,.52),exp(-dot(g,g)*1.1));
  vec3 alb=toLin(tex)*vec3(1.06,1.,.93);
  vec3 col=alb*(pow(max(nl,0.),1.15)*(1.+clamp(relief,-.35,.45))*uExpo)*pow(mu,.22)*day;
  col+=alb*vec3(.015,.022,.045);                                     // mặt đêm lờ mờ
  float rim=pow(1.-mu,2.6);
  col=mix(col, vec3(.45,.58,.95)*(.15+.85*day)*.75, rim*.72*smoothstep(-.3,.3,nl));
  col+=vec3(1.0,.42,.16)*exp(-pow((nl-.04)*7.,2.))*.05;
  frag=vec4(col,1.);
}
