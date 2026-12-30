// Trời sao thủ tục theo hướng (dùng cho tia đã bị bẻ cong).
vec3 stars(vec3 d, float scale, float dens, float px){
  vec3 p=d*scale, c=floor(p), col=vec3(0.);
  for(int i=0;i<8;i++){
    vec3 o=c+vec3(i&1,(i>>1)&1,(i>>2)&1)-step(fract(p),vec3(.5));
    float h=hash13(o+scale); if(h>dens) continue;
    vec3 sp=o+.2+.6*hash33(o*1.7+3.1);
    float ang=length(normalize(sp)-d);
    float b=pow(hash13(o*2.3+7.),6.0)*2.6+.08;
    float r=max(px*.9,.00045);
    float g=exp(-ang*ang/(r*r))*b + exp(-ang/(r*2.6))*b*b*.06;
    vec3 tint=mix(vec3(.55,.72,1.3),vec3(1.3,.95,.7),hash13(o*5.1));
    col+=tint*g;
  }
  return col;
}
vec3 sky(vec3 d, float px){
  vec3 col=stars(d,34.,.13,px)*.85+stars(d,90.,.13,px)*.36+stars(d,200.,.12,px)*.16;
  vec3 axis=normalize(vec3(.34,.86,.38));
  float band=exp(-pow(dot(d,axis)*3.2,2.));
  float n=fbm(d*5.+3.), n2=fbm(d*11.+n*3.);
  float cloud=smoothstep(.38,.8,n2)*band;
  col+=vec3(.0022,.0050,.0180)+vec3(.003,.006,.020)*n*n;
  col+=vec3(.016,.034,.105)*cloud*1.2 + vec3(.045,.020,.085)*pow(band,3.)*smoothstep(.45,.75,n)*.55;
  col*=1.-.55*band*smoothstep(.52,.72,fbm(d*17.));      // dải bụi tối trong ngân hà
  col+=stars(d,330.,.35,px)*band*.16;
  return col;
}
