// 로그인, 기록 동기화, 참여자 목록. FIREBASE_CONFIG가 없으면 아무 일도 하지 않는다.
// 화면은 index.html의 App이 맡고, 여기서는 상태만 바꾼 뒤 App.accountChanged()를 부른다.
const Cloud = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const FLAG = 'llm30-signed';
  const C = {on: !!FIREBASE_CONFIG, phase: FIREBASE_CONFIG ? 'idle' : 'off', user: null, member: null, admin: false, people: null, waiting: [], note: '', saved: ''};
  let A, F, auth, db, loading, timer, running = null, dirty = false;

  const say = e => ({
    'auth/popup-blocked': '브라우저가 로그인 창을 막았습니다. 팝업을 허용한 뒤 다시 눌러주세요.',
    'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없습니다. 공개 주소로 접속하거나 Firebase의 승인된 도메인에 추가해 주세요.',
    'auth/network-request-failed': '네트워크에 연결하지 못했습니다.',
    'permission-denied': '권한이 없습니다. 승인 상태나 보안 규칙을 확인해 주세요.',
    'unavailable': '서버에 연결하지 못했습니다. 기록은 이 브라우저에 남아 있습니다.'
  })[e.code] || `처리하지 못했습니다 (${e.code || e.message}).`;
  const quiet = e => ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code);
  const flag = v => { try { v ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); } catch {} };
  const ref = (c, uid = C.user.uid) => F.doc(db, c, uid);
  const paint = () => App.accountChanged();

  function load() {
    return loading ??= (async () => {
      C.phase = 'loading'; paint();
      try {
        const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${SDK}firebase-${n}.js`)));
        const {emulator, ...cfg} = FIREBASE_CONFIG, inst = app.initializeApp(cfg);
        A = a; F = f; auth = A.getAuth(inst); db = F.getFirestore(inst);
        if (emulator && ['localhost', '127.0.0.1'].includes(location.hostname)) {
          A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
          F.connectFirestoreEmulator(db, '127.0.0.1', 8088);
        }
        A.onAuthStateChanged(auth, u => changed(u).catch(e => { C.phase = 'error'; C.note = say(e); paint(); }));
      } catch (e) { loading = null; C.phase = 'error'; C.note = '로그인 기능을 불러오지 못했습니다. 네트워크나 광고 차단 설정을 확인해 주세요.'; paint(); }
    })();
  }

  async function changed(u) {
    Object.assign(C, {user: u, member: null, admin: false, people: null, waiting: [], note: ''});
    flag(!!u);
    if (!u) { App.useAccount(null); C.phase = 'out'; return paint(); }
    C.phase = 'loading'; paint();
    const [m, ad] = await Promise.all([F.getDoc(ref('members')), F.getDoc(ref('admins'))]);
    if (C.user !== u) return;
    C.member = m.exists() ? m.data() : null; C.admin = ad.exists();
    C.phase = C.member ? 'in' : 'new';
    if (C.member) { App.useAccount(u.uid); await sync(); }
    await people(); paint();
  }

  // 서버와 이 브라우저의 기록을 합친다. 달라진 것이 있을 때만 쓴다
  async function once() {
    const uid = C.user.uid;
    const merged = await F.runTransaction(db, async tx => {
      const [p, m] = [await tx.get(ref('private', uid)), await tx.get(ref('members', uid))];
      if (!m.exists()) throw Object.assign(new Error('참여 정보가 없습니다'), {code: 'gone'});
      const old = p.exists() ? cleanState(JSON.parse(p.data().json)) : null;
      const out = mergeState(App.state(), old || emptyState()), json = JSON.stringify(remoteState(out)), sum = summary(out), d = m.data();
      if (!old || JSON.stringify(old) !== json) tx.set(ref('private', uid), {json, saved: F.serverTimestamp()});
      if (JSON.stringify([d.days, d.last]) !== JSON.stringify([sum.days, sum.last])) tx.update(ref('members', uid), sum);
      return {out, member: {...d, ...sum}};
    });
    if (C.user?.uid !== uid) return;
    C.member = merged.member; App.absorb(merged.out);
    C.saved = new Date().toLocaleTimeString('ko-KR', {hour: '2-digit', minute: '2-digit'});
  }
  function sync() {
    if (!C.user || !C.member) return Promise.resolve(false);
    if (running) { dirty = true; return running; }
    clearTimeout(timer);
    return running = (async () => {
      try {
        do { dirty = false; await once(); } while (dirty && C.user);
        C.note = ''; return true;
      } catch (e) {
        if (e.code === 'gone') { C.member = null; C.phase = 'new'; App.useAccount(null); C.note = '참여 정보가 삭제되었습니다. 다시 등록할 수 있습니다.'; }
        else C.note = say(e);
        return false;
      } finally { running = null; paint(); }
    })();
  }
  function touched() { if (C.member) { clearTimeout(timer); timer = setTimeout(sync, 1500); if (running) dirty = true; } }

  async function people() {
    if (!C.user || !(C.admin || C.member?.approved)) return;
    const col = F.collection(db, 'members');
    const rows = s => s.docs.map(d => ({uid: d.id, ...d.data()}));
    try {
      const [ok, wait] = await Promise.all([
        F.getDocs(F.query(col, F.where('approved', '==', true))),
        C.admin ? F.getDocs(F.query(col, F.where('approved', '==', false))) : null]);
      C.people = rows(ok).sort((a, b) => b.last.localeCompare(a.last) || a.nick.localeCompare(b.nick));
      C.waiting = wait ? rows(wait) : [];
    } catch (e) { C.note = say(e); }
  }

  const act = fn => async (...a) => { try { C.note = ''; await fn(...a); } catch (e) { if (!quiet(e)) C.note = say(e); } paint(); };
  const api = {
    C, load, touched,
    start() { let s; try { s = localStorage.getItem(FLAG); } catch {} if (C.on && s) load(); },
    login: act(() => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'}); return A.signInWithPopup(auth, p); }),
    logout: act(async () => {
      if (C.member && !await sync()) { C.note += ' 저장하지 못한 기록이 있을 수 있어 로그아웃하지 않았습니다.'; return; }
      const uid = C.user.uid, keep = !C.member || (!App.state().sm && Object.keys(App.state().memo).length);
      await A.signOut(auth);
      if (!keep) App.forget(uid);
    }),
    register: act(async (nick, bring, sm) => {
      const uid = C.user.uid;
      await F.setDoc(ref('members'), {nick, approved: false, days: [], last: '', joined: F.serverTimestamp()});
      C.member = (await F.getDoc(ref('members'))).data(); C.phase = 'in';
      App.useAccount(uid); if (bring) App.bringLocal(); App.setMemoSync(sm);
      await sync(); await people();
    }),
    bring: act(async () => { App.bringLocal(); await sync(); await people(); }),
    memoSync: act(async v => { App.setMemoSync(v); await sync(); }),
    rename: act(async nick => { await F.updateDoc(ref('members'), {nick}); C.member.nick = nick; await people(); C.note = '별명을 바꿨습니다.'; }),
    refresh: act(async () => { const m = await F.getDoc(ref('members')); if (m.exists()) C.member = m.data(); await sync(); await people(); }),
    approve: act(async (uid, ok) => { await F.updateDoc(ref('members', uid), {approved: ok}); if (uid === C.user.uid) C.member.approved = ok; await people(); }),
    reject: act(async uid => { await F.deleteDoc(ref('members', uid)); await people(); }),
    remove: act(async () => {
      const u = C.user;
      await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
      clearTimeout(timer); if (running) await running;
      C.member = null; C.phase = 'loading'; paint();
      try {
        await F.deleteDoc(ref('private', u.uid)); await F.deleteDoc(ref('members', u.uid));
        App.keepAsLocal(u.uid);
        await A.deleteUser(u);
      } catch (e) { await changed(u); throw e; }
      C.note = '서버의 기록과 계정을 삭제했습니다. 이 브라우저의 기록은 남아 있습니다.';
    })
  };
  addEventListener('visibilitychange', () => { if (C.member) sync(); });
  addEventListener('online', () => { if (C.member) sync(); });
  return api;
})();
