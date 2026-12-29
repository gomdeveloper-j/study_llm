// 학습 기록의 모양과 병합. t에는 항목별 수정 시각이 있어 기기마다 다른 수정을 항목 단위로 합친다.
// t의 키: d1(완료), c1-idea(단계 체크), m1(메모), sm(메모 동기화 설정)
const emptyState = () => ({ck: {}, done: {}, memo: {}, t: {}, sm: false});

function cleanState(o) {
  const out = emptyState(), obj = x => x && typeof x === 'object' ? x : {};
  const day = k => /^([1-9]|[12]\d|30)$/.test(k);
  o = obj(o);
  for (const k of Object.keys(obj(o.done)).sort()) if (day(k) && /^\d{4}-\d{2}-\d{2}$/.test(o.done[k])) out.done[k] = o.done[k];
  for (const k of Object.keys(obj(o.ck)).sort()) if (/^([1-9]|[12]\d|30)-(review|idea|src|lab|quiz)$/.test(k) && o.ck[k]) out.ck[k] = true;
  for (const k of Object.keys(obj(o.memo)).sort()) if (day(k) && typeof o.memo[k] === 'string' && o.memo[k]) out.memo[k] = o.memo[k].slice(0, 5000);
  for (const k of Object.keys(obj(o.t)).sort()) if (/^(sm|[dm]\d+|c\d+-[a-z]+)$/.test(k) && Number.isFinite(o.t[k])) out.t[k] = o.t[k];
  out.sm = o.sm === true;
  return out;
}

function mergeState(a, b) {
  a = cleanState(a); b = cleanState(b);
  const out = emptyState();
  const parts = [['done', 'd'], ['ck', 'c'], ['memo', 'm']];
  for (const [f, p] of parts) {
    const ids = new Set([...Object.keys(a[f]), ...Object.keys(b[f])]);
    for (const s of [a, b]) for (const k in s.t) if (k[0] === p && k !== 'sm') ids.add(k.slice(1));
    for (const id of ids) {
      const ta = a.t[p + id] || 0, tb = b.t[p + id] || 0, x = a[f][id], y = b[f][id];
      let v = ta > tb ? x : tb > ta ? y : x || y;
      // 시각을 모르는 두 메모가 다르면 어느 쪽도 버리지 않는다
      if (f === 'memo' && ta === tb && x && y && x !== y) v = [x, y].sort().join('\n\n---\n\n');
      if (v) out[f][id] = v;
      if (ta || tb) out.t[p + id] = Math.max(ta, tb);
    }
  }
  const sa = a.t.sm || 0, sb = b.t.sm || 0;
  out.sm = sa > sb ? a.sm : sb > sa ? b.sm : a.sm || b.sm;
  if (sa || sb) out.t.sm = Math.max(sa, sb);
  return cleanState(out);
}

// 서버로 보낼 형태. 메모 동기화를 끄면 메모와 그 수정 시각을 뺀다
function remoteState(s) {
  s = cleanState(s);
  if (!s.sm) { s.memo = {}; for (const k in s.t) if (/^m\d/.test(k)) delete s.t[k]; }
  return s;
}
const hasRecord = s => [s.done, s.ck, s.memo].some(x => Object.values(x).some(Boolean));

// 참여자에게 공개되는 요약
const summary = s => ({days: Object.keys(s.done).map(Number).sort((a, b) => a - b), last: Object.values(s.done).sort().pop() || ''});

// 오늘 또는 어제까지 이어진 연속 학습일
function streak(s, today) {
  const dates = new Set(Object.values(s.done));
  const [y, m, d] = today.split('-').map(Number);
  const at = i => new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10);
  let i = dates.has(at(0)) ? 0 : 1, n = 0;
  while (dates.has(at(i))) { n++; i++; }
  return n;
}
