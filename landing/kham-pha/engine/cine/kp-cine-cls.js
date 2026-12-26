// Tên lớp: mỗi phần tử có lớp chung kp-<tên> (engine tạo kiểu) và lớp <ns>-<tên> của thế giới (để thế giới ghi đè, script kiểm).
export const classes = (ns) => (...names) => names.map((n) => (ns && ns !== 'kp' ? `kp-${n} ${ns}-${n}` : `kp-${n}`)).join(' ');
