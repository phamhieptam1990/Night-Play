// Nối câu đố theo vai (quiz-roles-src.js) vào landing/titanic/data/quiz.json -> roles[id]. Kiểm: mỗi vai 5 câu, 3 đáp án, đúng ∈ 0..2, nguồn có trong roles.json.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..', '..', 'landing', 'titanic', 'data');
const src = require('./quiz-roles-src.js'), q = JSON.parse(fs.readFileSync(path.join(D, 'quiz.json'), 'utf8')), roles = JSON.parse(fs.readFileSync(path.join(D, 'roles.json'), 'utf8'));
const ids = new Set(roles.roles.map((r) => r.id)), srcs = new Set(roles.sources.map((s) => s.id)); q.roles = {};
for (const [id, list] of Object.entries(src)) {
  if (!ids.has(id) || list.length !== 5) throw new Error('vai/số câu sai: ' + id);
  q.roles[id] = list.map(([qv, qe, a, ok, wv, we, s]) => { if (a.length !== 3 || ok < 0 || ok > 2 || s.some((x) => !srcs.has(x))) throw new Error('câu sai: ' + qv);
    return { q: { vi: qv, en: qe }, a: a.map(([vi, en]) => ({ vi, en })), ok, why: { vi: wv, en: we }, sources: s }; });
}
fs.writeFileSync(path.join(D, 'quiz.json'), JSON.stringify(q, null, 1) + '\n'); console.log('quiz.json roles:', Object.keys(q.roles).length, 'vai x 5 câu');
