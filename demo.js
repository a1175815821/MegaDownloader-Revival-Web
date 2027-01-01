// All files, accounts and queue changes live only inside this demo.
window.mountDemo = function (container, lang, initialPage = 0) {
  const t = (zh, en) => (lang === 'en' ? en : zh);
  const titles = [
    t('添加链接', 'Add links'),
    t('任务队列', 'Queue'),
    t('定时下载', 'Schedule'),
    t('我的云盘', 'Drive'),
    t('目录订阅', 'Subscribe'),
    t('手机远控', 'Remote'),
    t('资源收件箱', 'Inbox'),
    t('我的合集', 'Collections'),
  ];
  const marks = [
    'M5 0h2v5h5v2H7v5H5V7H0V5h5z',
    'M0 1h2v2H0zM4 1h8v2H4zM0 5h2v2H0zM4 5h8v2H4zM0 9h2v2H0zM4 9h8v2H4z',
    'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zM3 2v1H2v6h1v1h6V9h1V3H9V2zM5 3h2v3h2v2H5z',
    'M0 5h1V4h2V2h1V1h4v1h1v2h2v1h1v5h-1v1H1v-1H0zM2 6v3h8V6H8V5H7V3H5v2H4v1z',
    'M0 0h2v1h2v1h2v1h1v1h1v1h1v1h1v2h1v2h1v2H9v-2H8V8H7V7H6V6H5V5H4V4H2V3H0zM0 5h2v1h2v1h1v1h1v2h1v2H5v-1H4V9H3V8H1V7H0zM0 10h2v2H0z',
    'M2 0h8v12H2zm2 2v7h4V2zm1 8v1h2v-1z',
  ];
  marks.push(marks[0], marks[3]);
  const icon = (n) =>
    `<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${marks[n]}"/></svg>`;
  const button = (label, cls = '') => `<button type="button" class="${cls}">${label}</button>`;
  const tabs = titles
    .map(
      (label, i) =>
        `<button type="button" role="tab" id="sim-tab-${i}" aria-controls="sim-page-${i}">${icon(i)}<span>${label}</span></button>`,
    )
    .join('');
  container.innerHTML = `<div class="sim">
    <div class="sim-tabs" role="tablist" aria-label="${t('演示功能', 'Demo features')}">${tabs}</div>
    ${titles.map((_, i) => `<div role="tabpanel" id="sim-page-${i}" aria-labelledby="sim-tab-${i}" hidden></div>`).join('')}
  </div>`;
  const root = container.firstElementChild;
  const nav = [...root.querySelectorAll('[role=tab]')];
  const pages = [...root.querySelectorAll('[role=tabpanel]')];
  const [add, tasks, schedule, drive, subs, remote, inbox, collections] = pages;
  let current = 0;
  function open(i, focus = true) {
    current = i;
    nav.forEach((tab, j) => {
      tab.setAttribute('aria-selected', i === j);
      tab.tabIndex = i === j ? 0 : -1;
      pages[j].hidden = i !== j;
    });
    if (i === 1) showQueue();
    if (i === 2) previewTime();
    if (i === 3) showDrive();
    if (i === 5) paintRemote();
    if (i === 6) showInbox();
    if (i === 7) showCollection();
    if (focus) nav[i].focus();
  }
  nav.forEach((tab, i) => {
    tab.onclick = () => open(i);
    tab.onkeydown = (e) => {
      const n = nav.length;
      const keys = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 };
      if (e.key in keys) {
        e.preventDefault();
        open(keys[e.key]);
      }
    };
  });

  const queue = [
    { name: 'Clouds.mp4', path: 'Videos / Sky', size: 164, progress: 72 },
    { name: 'Harbor.zip', path: 'Photos / Coast', size: 85, progress: 38, paused: true },
    { name: 'Runway.png', path: 'Photos / Sky', size: 9, progress: 100 },
  ];
  const inQueue = (file) => queue.some((item) => item.name === file.name);
  function enqueue(files) {
    const fresh = files.filter((f) => !inQueue(f));
    queue.unshift(...fresh.map((f) => ({ ...f, progress: 0 })));
    if (fresh.length) {
      query.value = '';
      taskList.scrollTop = 0;
    }
    return fresh.length;
  }
  const search = (label) =>
    `<input type="search" placeholder="${label}" aria-label="${label}" autocomplete="off">`;
  const normalizePath = (s) =>
    s
      .trim()
      .toLowerCase()
      .replace(/\s*[\\/]\s*/g, '/');
  const filter = (files, field) => {
    const term = normalizePath(field.value);
    return files.filter((f) => normalizePath(f.path + '/' + f.name).includes(term));
  };
  const empty = `<p class="sim-empty">${t('没有匹配的文件', 'No files found')}</p>`;
  tasks.innerHTML = `<div class="sim-heading">${search(t('搜索文件、任务包或路径', 'Find a file, package or path'))}<kbd>Ctrl F</kbd></div>
    <div class="sim-list"></div><div class="sim-actions"><p role="status"></p>${button(t('远控面板', 'Remote controls'), 'sim-remote')}</div>`;
  const query = tasks.querySelector('input');
  const taskList = tasks.querySelector('.sim-list');
  tasks.querySelector('.sim-remote').onclick = () => open(5);
  let visibleJobs = [];
  let focused = null;
  const isRunning = (file) => !file.paused && file.progress < 100 && (!focused || file === focused);
  function paintTask({ file, row }) {
    const complete = file.progress >= 100;
    const action = complete ? t('重播', 'Replay') : file.paused ? t('继续', 'Resume') : t('暂停', 'Pause');
    const status = complete
      ? t('已完成', 'Done')
      : file.paused
        ? t('已暂停', 'Paused')
        : focused && focused !== file
          ? t('优先等待', 'Waiting')
          : Math.floor(file.progress) + '%';
    const control = row.querySelector('button');
    row.querySelector('progress').value = file.progress;
    row.querySelector('.sim-percent').textContent = status;
    row.dataset.state = complete ? 'done' : file.paused ? 'paused' : focused && focused !== file ? 'waiting' : 'active';
    const priority = row.querySelector('.sim-focus');
    priority.disabled = complete || file.paused;
    priority.setAttribute('aria-pressed', file === focused);
    priority.textContent = file === focused ? t('结束优先', 'End focus') : t('优先', 'Focus');
    priority.setAttribute('aria-label', priority.textContent + ' ' + file.name);
    if (control.textContent !== action) {
      control.textContent = action;
      control.setAttribute('aria-label', action + ' ' + file.name);
    }
  }
  function showQueue() {
    const files = filter(queue, query);
    taskList.innerHTML =
      files
        .map(
          (file) => `<div class="sim-row job">
      <div class="sim-file">${file.name}<small>${file.path} · ${file.size} MB</small></div>
      <progress max="100" aria-label="${file.name}"></progress>
      <span class="sim-percent"></span><div class="sim-job-controls"><button type="button"></button><button type="button" class="sim-focus"></button></div>
    </div>`,
        )
        .join('') || empty;
    visibleJobs = Array.from(taskList.querySelectorAll('.job'), (row, i) => {
      const file = files[i];
      const job = { file, row };
      row.querySelector('button').onclick = () => {
        if (file.progress >= 100) file.progress = 0;
        else file.paused = !file.paused;
        if (file === focused && file.paused) focused = null;
        visibleJobs.forEach(paintTask);
      };
      row.querySelector('.sim-focus').onclick = () => {
        focused = focused === file ? null : file;
        visibleJobs.forEach(paintTask);
      };
      paintTask(job);
      return job;
    });
    tasks.querySelector('[role=status]').textContent = t(
      `显示 ${files.length} / ${queue.length} 个任务`,
      `Showing ${files.length} of ${queue.length} tasks`,
    );
  }
  query.oninput = showQueue;
  const dialog = container.closest('dialog');
  function shortcuts(e) {
    if (e.key.toLowerCase() === 'f' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (current !== 3) open(1, false);
      const search = pages[current].querySelector('input[type=search]');
      search.focus();
      search.select();
    }
    if (e.key === 'Escape' && e.target.type === 'search' && e.target.value) {
      e.preventDefault();
      e.target.value = '';
      e.target.oninput();
    }
  }
  dialog.addEventListener('keydown', shortcuts);

  const sample = [
    { name: 'Seaside.mp4', size: 256, path: 'Sky Post / Film' },
    { name: 'Trailer.mp4', size: 56, path: 'Sky Post / Film' },
    { name: 'Pilot.png', size: 8, path: 'Sky Post / Art' },
    { name: 'Islands.zip', size: 72, path: 'Sky Post / Art' },
  ];
  const library = [
    queue[1],
    { name: 'Sunset.png', size: 12, path: 'Photos / Coast' },
    { name: 'Marina.jpg', size: 6, path: 'Photos / Coast' },
    { name: 'Atlas.zip', size: 80, path: 'Maps / Coast' },
  ];
  const localLabels = { match: t('路径和大小匹配', 'Path and size match'), missing: t('本地缺失', 'Missing locally'), review: t('冲突待核对', 'Review conflict') };
  function markLocal(files) { files.forEach((f, i) => f.local = ['match', 'missing', 'review', 'missing'][i % 4]); }
  const label = (f, checked) => `<label class="sim-row">
    <input type="checkbox" ${inQueue(f) ? 'checked disabled' : checked ? 'checked' : ''}>
    <span class="sim-file">${f.name}</span><span>${inQueue(f) ? t('已入队', 'Queued') : f.local ? localLabels[f.local] : f.size + ' MB'}</span></label>`;
  function picker(area, files, selected, tree) {
    const groups = tree ? [...new Set(files.map((f) => f.path))] : [''];
    const list = area.querySelector('.sim-list');
    list.innerHTML = groups
      .map(
        (path) => `<div class="sim-group">
      ${tree ? `<label class="sim-row sim-folder"><input type="checkbox">${path}</label>` : ''}
      ${files
        .filter((f) => !tree || path === f.path)
        .map((f) => label(f, selected.has(f)))
        .join('')}
    </div>`,
      )
      .join('');
    if (!files.length) list.innerHTML = empty;
    const submit = area.querySelector('.sim-go');
    function summary() {
      const n = selected.size;
      const size = [...selected].reduce((sum, f) => sum + f.size, 0);
      area.querySelector('[role=status]').textContent = t(
        `已选 ${n} 项 · ${size} MB`,
        `${n} selected · ${size} MB`,
      );
      submit.disabled = !n;
    }
    list.querySelectorAll('.sim-group').forEach((group, i) => {
      const entries = files.filter((f) => !tree || groups[i] === f.path);
      const boxes = [...group.querySelectorAll('input')];
      const folder = tree && boxes.shift();
      function sync() {
        boxes.forEach((box, j) => {
          if (!box.disabled) box.checked ? selected.add(entries[j]) : selected.delete(entries[j]);
        });
        if (folder) {
          folder.checked = boxes.every((box) => box.checked);
          folder.indeterminate = !folder.checked && boxes.some((box) => box.checked);
          folder.disabled = boxes.every((box) => box.disabled);
        }
        summary();
      }
      if (folder)
        folder.onchange = () => {
          boxes.forEach((box) => {
            if (!box.disabled) box.checked = folder.checked;
          });
          sync();
        };
      boxes.forEach((box) => {
        box.onchange = sync;
      });
      sync();
    });
    summary();
    submit.onclick = () => {
      enqueue([...selected]);
      selected.clear();
      if (tree) stepOne();
      open(1);
    };
  }
  const bar = `<div class="sim-actions"><span role="status"></span>${button(t('加入队列', 'Add to queue'), 'sim-go')}</div>`;
  function showPreflight(files = sample) {
    const selected = new Set(files.filter((f, i) => (f.local ? f.local === 'missing' : i !== 1) && !inQueue(f)));
    add.innerHTML = '<div class="sim-heading"><h3>2 / 2　' + t('选择文件', 'Select files') + '</h3>' + button(t('上一步', 'Back'), 'sim-back') + '</div>'
      + '<div class="sim-compare-tools">' + button(t('比对示例文件夹', 'Compare sample folder'), 'sim-compare')
      + button(t('只勾选缺失项', 'Select missing files'), 'sim-missing') + '</div>'
      + '<p class="sim-compare-note"></p><div class="sim-list"></div>' + bar;
    add.querySelector('.sim-back').onclick = stepOne;
    const missing = add.querySelector('.sim-missing');
    const note = add.querySelector('.sim-compare-note');
    missing.disabled = !files.every(f => f.local);
    const comparisonNote = t('示例目录 D:\\Downloads · 只比对相对路径和大小，不能证明内容相同。', 'Sample folder D:\\Downloads · Compares relative paths and sizes only. File contents are not verified.');
    if (!missing.disabled) note.textContent = comparisonNote;
    const render = () => picker(add, files, selected, true);
    add.querySelector('.sim-compare').onclick = () => {
      markLocal(files);
      missing.disabled = false;
      note.textContent = comparisonNote;
      render();
    };
    missing.onclick = () => {
      selected.clear();
      files.filter(f => f.local === 'missing' && !inQueue(f)).forEach(f => selected.add(f));
      render();
    };
    render();
    add.querySelector('.sim-back').focus();
  }
  function stepOne() {
    add.innerHTML = '<h3>1 / 2　' + t('查看示例链接', 'Review the sample link') + '</h3>'
      + '<p>' + t('先查看目录与总大小，也可以比对本地示例文件夹，只勾选缺失项。', 'Review the folders and total size, then compare a sample local folder and select missing files.') + '</p>'
      + '<textarea readonly rows="2" aria-label="' + t('示例链接', 'Sample link') + '">https://mega.nz/folder/SkyPost#sample</textarea>'
      + '<div class="sim-actions">' + button(t('解析示例链接', 'Preview sample files'), 'sim-go') + '</div>';
    add.querySelector('button').onclick = () => showPreflight();
  }
  stepOne();
  drive.innerHTML = `<div class="sim-heading"><h3>${t('我的云盘', 'My drive')} / Coast</h3>${search(t('搜索云盘', 'Search drive'))}</div><div class="sim-list"></div>${bar}`;
  const driveSearch = drive.querySelector('input');
  const chosen = new Set();
  function showDrive() {
    picker(drive, filter(library, driveSearch), chosen, false);
  }
  driveSearch.oninput = showDrive;

  const time = (text, value) => `<label>${text}<input type="time" value="${value}"></label>`;
  schedule.innerHTML = `<h3>${t('每日下载时段', 'Daily download window')}</h3>
    <div class="sim-times">${time(t('开始', 'Start'), '23:00')} ${time(t('结束', 'End'), '07:00')}</div>
    <label class="sim-row"><input type="checkbox" checked>${t('结束时暂停下载', 'Pause when the window ends')}</label>
    <label class="sim-row"><input type="checkbox" checked>${t('重启后沿用计划', 'Keep this schedule after restart')}</label>
    <p class="sim-note" role="status"></p><p>${t('请保持程序运行。手动暂停或等待配额的任务会继续等待。', 'Keep the app running. Manually paused tasks and those waiting for quota stay on hold.')}</p>`;
  let lastMinute;
  function previewTime() {
    lastMinute = new Date().toTimeString().slice(0, 5);
    if (!schedule.querySelector('.sim-once').hidden) {
      const when = schedule.querySelector('[type=datetime-local]').value;
      const enabled = schedule.querySelector('.sim-once [type=checkbox]').checked;
      const status = schedule.querySelector('[role=status]');
      status.textContent = !enabled ? t('预约未启用', 'Schedule disabled')
        : !when || Date.parse(when) <= Date.now() ? t('请选择未来的预约时间', 'Choose a future start time')
        : t('将在 ', 'Starts at ') + when.replace('T', ' ') + t('（本地时间）· 仅预览', ' (local time) · preview only');
      return;
    }
    const [start, end] = [...schedule.querySelectorAll('[type=time]')].map((input) => input.value);
    const [pause, keep] = schedule.querySelectorAll('[type=checkbox]');
    const status = schedule.querySelector('[role=status]');
    if (!start || !end || start === end) {
      status.textContent = t('请设置不同的开始和结束时间', 'Choose different start and end times');
      return;
    }
    const now = lastMinute;
    const overnight = end < start;
    const active = overnight ? now >= start || now < end : now >= start && now < end;
    const day = (next) => (next ? t('明天', 'tomorrow') : t('今天', 'today'));
    const startTime = active
      ? t('当前处于下载时段', 'Active now') + ' ' + start + ' – ' + end
      : t('下次开始', 'Next start') + ' ' + day(now >= start) + ' ' + start;
    const endDay = active ? overnight && now >= start : overnight || now >= start;
    const stop = pause.checked
      ? t(' · 暂停于', ' · Pause') + ' ' + day(endDay) + ' ' + end
      : t(' · 到点继续下载', ' · Keep downloading after the window');
    const once = keep.checked ? '' : t(' · 仅本次运行', ' · This session only');
    status.textContent = startTime + stop + once;
  }
  const appointment = new Date(Date.now() + 60 * 60 * 1000);
  const localAppointment = new Date(appointment.getTime() - appointment.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const modes = document.createElement('div');
  modes.className = 'sim-schedule-modes';
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', t('预约方式', 'Schedule mode'));
  modes.innerHTML = '<button type="button" data-schedule="daily" aria-pressed="true">' + t('每日时段', 'Daily window') + '</button>'
    + '<button type="button" data-schedule="once" aria-pressed="false">' + t('一次性预约', 'One-time') + '</button>';
  const daily = document.createElement('div');
  daily.className = 'sim-daily';
  while (schedule.firstElementChild && !schedule.firstElementChild.matches('[role=status]')) daily.append(schedule.firstElementChild);
  const once = document.createElement('div');
  once.className = 'sim-once';
  once.hidden = true;
  once.innerHTML = '<label>' + t('预约时间', 'Start at') + '<input type="datetime-local" value="' + localAppointment + '"></label>'
    + '<label class="sim-row"><input type="checkbox" checked>' + t('启用预约', 'Enable schedule') + '</label>';
  schedule.prepend(modes, daily, once);
  modes.querySelectorAll('button').forEach(btn => btn.onclick = () => {
    const isDaily = btn.dataset.schedule === 'daily';
    daily.hidden = !isDaily;
    once.hidden = isDaily;
    modes.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    previewTime();
  });

  schedule.oninput = previewTime;

  const options = (title, names, multiple = false) =>
    `<div class="sim-options"><strong>${title}</strong><div>${names
      .map(
        (name, i) =>
          `<button type="button" aria-pressed="${i === 0 || (multiple && i === 1)}">${name}</button>`,
      )
      .join('')}</div></div>`;
  subs.innerHTML = `${options(t('来源', 'Source'), [t('云盘目录', 'Drive folder'), t('公开分享', 'Public share')])}<div class="sim-source"></div>`;
  const slot = subs.querySelector('.sim-source');
  const sources = subs.querySelectorAll('button');
  const nextFiles = ['Flight.mp4', 'Routes.zip', 'Dawn.png'].map((name, i) => ({
    name,
    size: [36, 9, 3][i],
    path: 'Sky Post / Daily',
  }));
  const archives = ['North.jpg', 'South.jpg', 'East.jpg'].map((name) => ({
    name,
    size: 5,
    path: 'Sky Post / Archive',
  }));
  function configure(isPublic) {
    const config = document.createElement('div');
    config.className = 'sim-config';
    const choices = isPublic
      ? options(t('订阅范围', 'Include'), [t('只跟新增', 'New only'), t('补齐已有', 'Existing too')]) +
        options(t('下载身份', 'Download as'), [t('匿名', 'Guest'), t('工作账号', 'Work account')])
      : options(t('文件类型', 'File types'), ['MP4', 'ZIP', 'PNG'], true) +
        options(t('新文件', 'New files'), [t('自动入队', 'Auto queue'), t('先确认', 'Ask first')]);
    const action = isPublic ? t('订阅此目录', 'Subscribe') : t('检查新增', 'Check now');
    config.innerHTML = `${choices}<div class="sim-note" role="status"></div><div class="sim-actions">${button(action, 'sim-go')}</div>`;
    const status = config.querySelector('[role=status]');
    const go = config.querySelector('.sim-go');
    const [first, second] = [...config.querySelectorAll('.sim-options')].map((row) => [
      ...row.querySelectorAll('button'),
    ]);
    const on = (btn) => btn.getAttribute('aria-pressed') === 'true';
    function reset() {
      go.textContent = action;
      go.disabled = !first.some(on);
      status.textContent = isPublic
        ? t(
            'Sky Post / Archive 有 3 个已有文件，可匿名订阅。',
            'Sky Post / Archive has 3 files. You can subscribe as a guest.',
          )
        : t(
            '每天 02:00 检查 Sky Post / Daily，需要账号在线。',
            'Sky Post / Daily is checked at 02:00 daily while signed in.',
          );
      go.onclick = check;
    }
    function check() {
      if (isPublic) {
        const n = on(first[1]) ? enqueue(archives) : 0;
        const user = second.find(on).textContent;
        status.textContent = t(
          `已订阅 · ${user} · 本次加入 ${n} 个文件，之后跟踪新增和更新。`,
          `Subscribed as ${user}. ${n} files added. New and updated files will follow.`,
        );
        go.disabled = true;
        return;
      }
      const found = nextFiles.filter((f, i) => on(first[i]) && !inQueue(f));
      if (!found.length) {
        status.textContent = t(
          '已检查，没有符合条件的新文件。',
          'Checked. No new files match your filters.',
        );
        return;
      }
      const result = found.map((f) => f.name).join(', ');
      const confirm = () => {
        enqueue(found);
        reset();
        status.textContent = t('已入队 · ', 'Queued · ') + result;
      };
      if (on(second[0])) return confirm();
      status.textContent = t('待确认 · ', 'Pending · ') + result;
      go.textContent = t('确认入队', 'Confirm and queue');
      go.onclick = confirm;
    }
    [first, second].forEach((group) =>
      group.forEach((btn) => {
        btn.onclick = () => {
          if (!isPublic && group === first) btn.setAttribute('aria-pressed', !on(btn));
          else group.forEach((b) => b.setAttribute('aria-pressed', b === btn));
          reset();
        };
      }),
    );
    reset();
    return config;
  }
  const configs = [configure(false), configure(true)];
  sources.forEach((btn, i) => {
    btn.onclick = () => {
      sources.forEach((b) => b.setAttribute('aria-pressed', b === btn));
      slot.replaceChildren(configs[i]);
    };
  });
  slot.replaceChildren(configs[0]);
  // These records are examples. Pasting here adds a fixed sample, without clipboard access.
  const shares = [{ name: 'Sky Post', files: sample, favorite: false }];
  inbox.innerHTML = '<div class="sim-heading"><h3>' + t('资源收件箱', 'Share inbox') + '</h3>'
    + button(t('粘贴示例分享', 'Paste sample share'), 'sim-paste') + '</div>'
    + '<p>' + t('自动收集默认关闭。先收集与预检，确认后才创建下载任务。', 'Automatic collection is off by default. Collect and preview first, then confirm before creating downloads.') + '</p>'
    + '<div class="sim-list sim-shares"></div><div class="sim-actions"><span role="status"></span>'
    + button(t('查看我的合集', 'Open collections'), 'sim-collections') + '</div>';
  inbox.querySelector('.sim-paste').onclick = () => {
    shares.push({ name: 'Coast Archive', files: archives, favorite: false });
    inbox.querySelector('.sim-paste').disabled = true;
    showInbox();
  };
  inbox.querySelector('.sim-collections').onclick = () => open(7);
  function showInbox() {
    inbox.querySelector('.sim-shares').innerHTML = shares.map((share, i) => '<div class="sim-row">'
      + '<div class="sim-file">' + share.name + '<small>' + share.files.length + t(' 个示例文件', ' sample files') + '</small></div>'
      + '<button type="button" class="sim-star" data-share="' + i + '" aria-pressed="' + share.favorite + '" aria-label="'
      + t('收藏 ', 'Favorite ') + share.name + '">' + (share.favorite ? '★' : '☆') + '</button>'
      + '<button type="button" class="sim-preview" data-share="' + i + '">' + t('预检', 'Preview') + '</button></div>').join('');
    inbox.querySelector('[role=status]').textContent = t('已收集 ' + shares.length + ' 条 · 下载任务需单独确认', shares.length + ' collected · downloads need confirmation');
    inbox.querySelectorAll('.sim-star').forEach(btn => btn.onclick = () => {
      const i = Number(btn.dataset.share);
      shares[i].favorite = !shares[i].favorite;
      showInbox();
      inbox.querySelectorAll('.sim-star')[i].focus();
    });
    inbox.querySelectorAll('.sim-preview').forEach(btn => btn.onclick = () => {
      open(0, false);
      showPreflight(shares[Number(btn.dataset.share)].files);
    });
  }
  let compared = false;
  collections.innerHTML = '<div class="sim-heading"><h3>Sky Post / ' + t('我的合集', 'Collection') + '</h3>'
    + button(t('重新比对示例目录', 'Recheck sample folder'), 'sim-compare') + '</div>'
    + '<p>' + t('在合集里查看文件，再把已入队的缺失项优先下完。', 'Review collection files and focus on missing items already in the queue.') + '</p>'
    + '<div class="sim-list"></div><p role="status"></p><div class="sim-actions">'
    + button(t('预检缺失文件', 'Preview missing files'), 'sim-review')
    + button(t('优先下载缺失项', 'Prioritize missing'), 'sim-prioritize sim-go') + '</div>';
  collections.querySelector('.sim-compare').onclick = () => { markLocal(sample); compared = true; showCollection(); };
  collections.querySelector('.sim-review').onclick = () => { markLocal(sample); compared = true; open(0, false); showPreflight(); };
  const eligible = () => compared ? sample.filter(f => f.local === 'missing')
    .map(f => queue.find(job => job.name === f.name && !job.paused && job.progress < 100)).filter(Boolean) : [];
  collections.querySelector('.sim-prioritize').onclick = () => {
    const first = eligible()[0];
    if (!first) return;
    focused = first;
    query.value = '';
    open(1);
  };
  function showCollection() {
    collections.querySelector('.sim-list').innerHTML = sample.map(file => '<div class="sim-row"><span class="sim-file">'
      + file.name + '<small>' + file.path + '</small></span><span>'
      + (compared ? localLabels[file.local] : t('尚未比对', 'Not compared')) + '</span></div>').join('');
    const missing = sample.filter(f => f.local === 'missing').length;
    collections.querySelector('[role=status]').textContent = !compared
      ? t('请选择示例目录进行比对。', 'Choose the sample folder to compare.')
      : t('缺失 ' + missing + ' 项。匹配只依据路径和大小，冲突项需核对。', missing + ' missing. Matches use paths and sizes only. Review conflicts.')
        + (eligible().length ? '' : t(' 请先预检并入队，已暂停的任务需手动继续。', ' Preview and queue missing files first. Resume paused tasks manually.'));
    collections.querySelector('.sim-prioritize').disabled = !eligible().length;
  }

  // This panel and the queue share the same in-memory sample transfers.
  remote.innerHTML = `<div class="sim-device">
    <img src="art/remote.png" alt="" width="56" height="50">
    <div><h3>Web ${t('远控', 'Remote')} 2.0</h3>
      <p>${t('在电脑端开启远控后，用手机浏览器打开远控页面即可管理队列。', 'Enable Web Remote on your PC and open its page on your phone to control the queue.')}</p></div>
    </div>
    <div class="sim-dashboard">
      <div class="sim-heading"><strong>${t('总进度', 'Overall progress')}</strong><span class="sim-transfer"></span></div>
      <progress max="100" aria-label="${t('总进度', 'Overall progress')}"></progress>
      <p role="status"></p>
    </div>
    ${options(t('全局限速', 'Speed limit'), [t('不限速', 'Unlimited'), '1 MB/s', '3 MB/s'])}
    <div class="sim-actions">${button(t('查看队列', 'Show queue'), 'sim-queue')}${button('', 'sim-go')}</div>`;
  const toggleAll = remote.querySelector('.sim-go');
  const speeds = remote.querySelectorAll('.sim-options button');
  let speed = 4;
  speeds.forEach((btn, i) => {
    btn.onclick = () => {
      speeds.forEach((entry) => entry.setAttribute('aria-pressed', entry === btn));
      speed = [4, 1, 3][i];
      paintRemote();
    };
  });
  remote.querySelector('.sim-queue').onclick = () => {
    query.value = '';
    open(1);
  };
  toggleAll.onclick = () => {
    const pause = queue.some(isRunning);
    focused = null;
    const replay = queue.every((f) => f.progress === 100);
    for (const file of queue) {
      if (replay) file.progress = 0;
      if (file.progress < 100) file.paused = pause;
    }
    paintRemote();
  };
  function paintRemote() {
    const running = queue.filter(isRunning).length;
    const done = queue.filter((f) => f.progress === 100).length;
    const paused = queue.filter(f => f.paused && f.progress < 100).length;
    const waiting = queue.length - running - paused - done;
    const total = queue.reduce((sum, f) => sum + f.size, 0);
    const received = queue.reduce((sum, f) => sum + (f.progress * f.size) / 100, 0);
    const progress = Math.floor((received / total) * 100);
    remote.querySelector('progress').value = progress;
    remote.querySelector('.sim-transfer').textContent = `${running ? speed : 0} MB/s · ${progress}%`;
    const status = remote.querySelector('[role=status]');
    const summary = t(
      `下载中 ${running} · 已暂停 ${paused} · 已完成 ${done}`,
      `${running} active · ${paused} paused · ${done} done`,
    );
    const display = summary + (waiting ? t(' · 等待优先任务 ' + waiting, ' · ' + waiting + ' waiting for focus') : '');
    if (display !== status.textContent) {
      status.textContent = display;
      toggleAll.textContent = running
        ? t('全部暂停', 'Pause all')
        : paused
          ? t('全部继续', 'Resume all')
          : t('重新演示', 'Replay all');
    }
  }
  open(initialPage, false);
  const timer = setInterval(() => {
    if (document.hidden || !dialog.open) return;
    if (current === 2) {
      const minute = new Date().toTimeString().slice(0, 5);
      if (minute !== lastMinute) previewTime();
    }
    const running = queue.filter(isRunning);
    if (!running.length) return;
    for (const file of running) {
      file.progress = Math.min(100, file.progress + (100 * speed) / running.length / file.size);
    }
    if (focused && focused.progress >= 100) focused = null;
    if (current === 1) visibleJobs.forEach(paintTask);
    if (current === 5) paintRemote();
  }, 1000);
  return () => {
    clearInterval(timer);
    dialog.removeEventListener('keydown', shortcuts);
    container.replaceChildren();
  };
};
