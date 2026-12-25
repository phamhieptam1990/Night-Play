// Tô minh hoạ dấu hiệu bệnh lên thân tôm (trang Bệnh). Toạ độ aXet lấy ở tư thế gốc:
// x = 0 đuôi .. 1 đầu, y = 0 bụng .. 1 lưng. uBenh: 1 đục cơ, 2 đốm đen, 3 ăn mòn phụ bộ, 4 đen mang, 5 vật bám.

/** vùng mang: hai bên giáp đầu ngực, nửa dưới */
export const laMang = (x, y) => x > 0.52 && x < 0.66 && y < 0.7;

export function ganXet(meshes, world) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  // khung đo theo phần thân (giáp + đuôi + chuỳ), không tính râu và càng dài
  meshes.forEach((m, k) => {
    const part = m.geometry.attributes.aPart, w = world[k];
    for (let i = 0; i < part.count; i++) {
      const id = part.getX(i);
      if (id !== 8 && id !== 6 && id !== 1) continue;
      y0 = Math.min(y0, w[i * 3 + 1]); y1 = Math.max(y1, w[i * 3 + 1]);
      x0 = Math.min(x0, w[i * 3 + 2]); x1 = Math.max(x1, w[i * 3 + 2]);
    }
  });
  return meshes.map((m, k) => {
    const w = world[k], n = m.geometry.attributes.position.count, a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      a[i * 2] = (x1 - w[i * 3 + 2]) / (x1 - x0);      // đầu ở phía z nhỏ
      a[i * 2 + 1] = (w[i * 3 + 1] - y0) / (y1 - y0);
    }
    return a;
  });
}

export const VS_HEAD = 'attribute vec2 aXet; varying vec2 vXet;\n';
export const VS_MAIN = 'vXet = aXet;\n';
export const FS_HEAD = 'varying vec2 vXet; uniform float uBenh, uBenhK;\n';

// chạy trên màu tuyến tính, trước khi làm tông; id bộ phận: 1 chuỳ 2 râu 3 càng 4 chân bò 5 chân bơi 6 đuôi 7 mắt 8 giáp
export const FS_MAIN = `if (uBenh > .5) {
  int bp = int(vPart + .5); vec3 c0 = gl_FragColor.rgb; vec3 c1 = c0; float m = 0.;
  vec2 uv = vMapUv;
  // đỉnh nội suy giữa chân và giáp ra mã bộ phận lạ (5, 6, 7) ở giữa thân: trả về giáp, khỏi hằn vạch
  if ((bp == 5 || bp == 6 || (bp == 7 && vXet.y < .78)) && vXet.x > .45) bp = 8;
  // sườn giáp bị buộc vào xương chân (bp 4) nhưng là vỏ thân: tính như giáp
  if (bp == 4 && vXet.y > .46 && vXet.x < .72) bp = 8;
  if (uBenh < 1.5) {                       // đục trắng cơ: đậm ở đuôi, nhạt dần về đầu, còn thấy vân đốt qua vỏ
    float lan = 1. - smoothstep(.02, .88, vXet.x + (vn(vXet*vec2(11.,6.)) - .5)*.10);
    float sang = dot(c0, vec3(.3,.6,.1));
    // khe đốt: vệt mảnh hơi trong hơn, nghiêng theo lưng
    float dot_ = smoothstep(.0, .5, abs(fract((vXet.x - (vXet.y - .5)*.07)*13.) - .5));
    float co = .10 + 1.7*sang + .30*sqrt(sang);              // giữ khối sáng tối của vỏ
    c1 = mix(vec3(.50,.55,.54), vec3(.70,.74,.72), vn(uv*48.)) * co * mix(.72, 1.04, dot_);
    // chỉ theo toạ độ thân (không theo mã bộ phận, khỏi hằn mảng răng cưa ở sườn giáp); chân thấp dưới bụng thì nhạt
    m = pow(lan, 1.15) * .80 * smoothstep(-.15, .30, vXet.y);
  } else if (uBenh < 2.5) {                // đốm nâu đen trên vỏ và chân
    float d = vn(uv*26.)*.7 + vn(uv*61.)*.3;
    m = smoothstep(.66, .73, d) * float(bp == 8 || bp == 6 || bp == 4 || bp == 3);
    c1 = mix(vec3(.05,.022,.008), vec3(.008,.004,.002), smoothstep(.73,.82,d));
  } else if (uBenh < 3.5) {                // chân, râu mòn đỏ nâu; đầu sậm đen
    float d = vn(uv*34.)*.6 + vn(uv*90.)*.4;
    float chi = float(bp == 2 || bp == 4 || bp == 5 || bp == 3);
    float dau = smoothstep(.56, .70, vXet.x) * float(bp == 8 || bp == 1);
    m = max(chi * (.55 + .45*smoothstep(.4,.6,d)), dau * .85);
    c1 = mix(vec3(.12,.026,.01), vec3(.015,.008,.006), max(smoothstep(.45,.65,d), dau));
    if (chi > .5 && vn(uv*47.+9.) > .78) discard;                  // khuyết, mòn
  } else if (uBenh < 4.5) {                // mang đỏ nâu, xám đen: thấm mờ dưới vỏ giáp
    vec2 q = (vXet - vec2(.572,.53)) * vec2(8.8, 4.6);
    float d = length(q) + (vn(uv*16.) - .5)*.55 + (vn(uv*47.) - .5)*.25;
    float to = float(bp != 1 && bp != 7) * smoothstep(.36, .58, vXet.y);   // sườn giáp có đỉnh mang mã chân, càng: không lọc theo mã
    m = (1. - smoothstep(.25, 1.4, d)) * to * .93;
    float soi = vn(vec2(vXet.x*190. + vXet.y*60., vXet.y*34.));   // tơ mang xếp lớp
    vec3 nau = mix(vec3(.085,.028,.016), vec3(.016,.014,.015), smoothstep(.30,.68, vn(uv*27.)*.7 + (1. - d)*.35));
    c1 = nau * (.55 + .9*soi) * (.6 + 1.6*dot(c0, vec3(.3,.6,.1)));
  } else {                                  // vật bám lấm tấm ở chuỳ, chân, đuôi
    float d = vn(uv*120.)*.65 + vn(uv*260.)*.35;
    m = smoothstep(.58, .66, d) * float(bp == 1 || bp == 4 || bp == 5 || bp == 6);
    c1 = mix(vec3(.55,.45,.16), vec3(.92,.88,.62), vn(uv*300.));
  }
  gl_FragColor.rgb = mix(c0, c1, m * uBenhK);
}`;
