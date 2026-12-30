// Windows版だけ：自動アップデートのお知らせを画面上部に出す。
// 新しいバージョンは裏で自動でダウンロードされ、アプリを閉じると自動で更新される。
// 「今すぐ更新」を押すと、その場で再起動して更新する。
const $ = (s) => document.querySelector(s);

export function setupUpdateBar(desktop) {
  if (!desktop || !desktop.onUpdate) return;
  const bar = $('#update-bar');
  const title = bar.querySelector('.update-title');
  const sub = bar.querySelector('.update-sub');
  const progress = bar.querySelector('.update-progress');
  const fill = progress.querySelector('i');
  const go = $('#btn-update');
  const later = $('#btn-update-later');
  let dismissed = false;

  function render(st) {
    if (!st) return;
    const show = ['available', 'downloading', 'downloaded', 'installing', 'error'].includes(st.status);
    // 「閉じる」を押したら、ダウンロード中の知らせは出さない（完了と失敗は出す）
    if (!show || (dismissed && (st.status === 'available' || st.status === 'downloading'))) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    bar.dataset.status = st.status;
    progress.classList.add('hidden');
    go.classList.remove('hidden');
    go.disabled = false;
    later.classList.remove('hidden');
    const ver = st.version ? `v${st.version}` : '';
    if (st.status === 'available' || st.status === 'downloading') {
      title.textContent = `新しいバージョン（${ver}）をダウンロードしています… ${st.percent || 0}%`;
      sub.textContent = '自動で更新します。そのまま遊んでいてかまいません';
      progress.classList.remove('hidden');
      fill.style.width = `${st.percent || 0}%`;
      go.classList.add('hidden');
      later.textContent = '閉じる';
    } else if (st.status === 'downloaded') {
      title.textContent = `新しいバージョン（${ver}）の準備ができました`;
      sub.textContent = 'アプリを閉じると自動で更新されます。すぐ更新するときは「今すぐ更新」（対局中なら、その局の始めから「つづきから」で再開できます）';
      go.textContent = '今すぐ更新';
      later.textContent = 'あとで';
    } else if (st.status === 'installing') {
      title.textContent = '更新しています…';
      sub.textContent = 'まもなく再起動します';
      go.classList.add('hidden');
      later.classList.add('hidden');
    } else if (st.status === 'error') {
      title.textContent = st.message || '更新できませんでした';
      sub.textContent = 'ネットの接続を確かめて、もう一度お試しください';
      go.textContent = 'もう一度';
      later.textContent = 'あとで';
    }
  }

  go.addEventListener('click', () => {
    const s = bar.dataset.status;
    go.disabled = true;
    if (s === 'downloaded') desktop.installUpdate();
    else desktop.downloadUpdate();
  });
  later.addEventListener('click', () => {
    dismissed = true;
    bar.classList.add('hidden');
  });

  desktop.onUpdate((st) => {
    if (st.status === 'downloaded' || st.status === 'error') dismissed = false;
    render(st);
  });
  desktop.getUpdateState().then(render).catch(() => {});
}
