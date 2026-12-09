/* Nạp danh mục khoá (index.json) và tệp từng cấp; thiếu tệp thì trả null để giao diện hiện "Sắp có". */
const cache = {};
const get = (url) =>
  cache[url] ||
  (cache[url] = fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((j) => {
      if (!j) delete cache[url];
      return j;
    }));
export const loadIndex = () => get("/ngoaingu/data/course/index.json");
export const loadLevel = (file) => (file ? get(file) : Promise.resolve(null));
export const LANGS = ["en", "ja", "ko"];
export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
/* chữ hai ngôn ngữ {vi,en} hoặc chuỗi thường -> chuỗi theo ngôn ngữ giao diện */
export const loc = (x, ui) => (x == null ? "" : typeof x === "string" ? x : x[ui] || x.vi || x.en || "");
