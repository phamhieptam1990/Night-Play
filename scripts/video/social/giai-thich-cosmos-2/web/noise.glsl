// Nhiễu dùng chung (ghép vào đầu các shader). uN = texture 3D 64^3 ngẫu nhiên, lặp.
uniform highp sampler3D uN;
float vn(vec3 p){ return texture(uN, p/64.0).r; }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+11.7; a*=.5; } return s/.9375; }
float hash13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 hash33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
