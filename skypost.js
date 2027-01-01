const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const project = 'https://github.com/a1175815821/MegaDownloader-Revival';
const root = document.documentElement;
const popup = $('#popup');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let closeTimer;
function closeView() {
  if (!popup.open || popup.classList.contains('closing')) return;
  const finish = () => {
    clearTimeout(closeTimer);
    closeTimer = null;
    popup.classList.remove('closing');
    popup.close();
  };
  if (reducedMotion.matches) return finish();
  popup.classList.add('closing');
  closeTimer = setTimeout(finish, 170);
}
popup.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeView();
});
let lang = preferences.read('lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
let latest,
  slide = 0,
  topic = 0;
const t = (cn, en) => (lang === 'zh' ? cn : en);
const pick = (pair) => t(...pair);

const screenshots = [
  [
    "workspace",
    [
      "传输中心",
      "Transfers"
    ],
    [
      "全新传输中心，集中查看速度、队列与分块进度。",
      "See transfer rates, the queue and chunk progress in the new workspace."
    ]
  ],
  [
    "workspace-inbox",
    [
      "资源收件箱",
      "Inbox"
    ],
    [
      "收集分享、收藏或重新检查，确认后才创建下载任务。",
      "Collect, favorite and recheck shares. Confirm before creating downloads."
    ]
  ],
  [
    "workspace-collection",
    [
      "我的合集",
      "Collections"
    ],
    [
      "按合集浏览文件，重新核对本地目录并优先补齐缺失项。",
      "Browse a collection, recheck its local folder and prioritize missing files."
    ]
  ],
  [
    "workspace-preflight",
    [
      "本地比对",
      "Compare"
    ],
    [
      "按相对路径与大小比对。只勾选缺失项，冲突文件留待核对。",
      "Compare paths and sizes. Select missing files and review conflicts separately."
    ]
  ],
  [
    "workspace-drive",
    [
      "我的云盘",
      "Drive"
    ],
    [
      "浏览账号云盘，搜索文件并批量选择下载。",
      "Browse your drive, search files and select downloads in batches."
    ]
  ],
  [
    "workspace-subscriptions",
    [
      "目录订阅",
      "Subscriptions"
    ],
    [
      "订阅云盘或公开目录，查看检查结果与新增文件。",
      "Subscribe to drive or public folders and review new-file reports."
    ]
  ],
  [
    "workspace-schedule",
    [
      "定时下载",
      "Schedule"
    ],
    [
      "每天或一次性预约，在同一页调整日期、时间与启用状态。",
      "Set a daily or one-time schedule with the date, time and enabled state together."
    ]
  ],
  [
    "workspace-settings",
    [
      "应用设置",
      "Settings"
    ],
    [
      "搜索设置，预览主题和强调色，保存后应用修改。",
      "Search settings, preview the theme and accent, then save your changes."
    ]
  ]
];
const currentHighlight = $('#history .tag b').textContent;
all('.benefit button').forEach((btn) => (btn.onclick = () => openView('demo', Number(btn.dataset.page))));
function renderComparison() {
  const comparison = [
    [
      ['链接', 'Links'],
      ['旧版格式', 'Legacy format'],
      ['新版链接、旧版链接和 ELC', 'Current and legacy links, ELC'],
    ],
    [
      ['添加任务', 'Import'],
      ['单条输入', 'One at a time'],
      ['批量解析和目录勾选', 'Batch import with folder selection'],
    ],
    [
      ['任务管理', 'Queue'],
      ['手动查找和启动', 'Manual browsing and start'],
      ['Ctrl+F 搜索、定时和远控', 'Ctrl+F search, schedules and remote access'],
    ],
    [
      ['账号', 'Accounts'],
      ['仅匿名', 'Anonymous only'],
      ['匿名、多账号和云盘订阅', 'Guest, multiple accounts and subscriptions'],
    ],
    [
      ['配额耗尽', 'Quota reached'],
      ['可能卡住或报错', 'Could stall or fail'],
      ['显示倒计时并自动重试', 'Countdown and automatic retries'],
    ],
  ];
  $('#comparison').innerHTML =
    `<p>${t('Andres Soliño 开发的 MegaDownloader 在 2018 年发布 v1.8 后停止维护。后来 MEGA 改变了分享链接格式，旧版逐渐失去兼容性。Revival 从恢复旧程序的下载能力起步，随后重做了工作台，加入云盘、订阅和手机远控。', 'Andres Soliño’s original MegaDownloader stopped receiving updates after v1.8 in 2018. Changes to MEGA links broke compatibility. Revival restored downloads, rebuilt the workspace and added drive browsing, subscriptions and mobile controls.')}</p>
  <table><thead><tr><th>${t('功能', 'Feature')}</th><th>v1.8</th><th>Revival</th></tr></thead><tbody>${comparison.map((row) => '<tr>' + row.map((value) => '<td>' + pick(value) + '</td>').join('') + '</tr>').join('')}</tbody></table>
  <h3>${t('文件处理性能', 'File processing performance')}</h3><p>${t('在 v2.6.7 的发布测试中，512 MiB 文件的完成校验耗时从 3.64 秒缩短到 0.20 秒，批量 AES 解密速度从约 139 MB/s 提升至 553 MB/s。两项均为本地处理测试，实际下载速度还取决于网络与配额。', 'In the v2.6.7 benchmarks, a 512 MiB verification took 0.20 seconds, down from 3.64. Batch AES processing rose from about 139 to 553 MB/s. These local tests exclude network and quota constraints.')}</p>
  <a href="${project}/releases/tag/v2.6.7" class="text-link" target="_blank" rel="noopener">${t('查看测试说明', 'Read the benchmark notes')} ${icon('open')}</a>`;
}
const viewport = $('#viewport');
const large = $('#large');
const zoomButton = $('#zoom');
function swapImage(img, src) {
  if (img.getAttribute('src') === src) return;
  img.classList.remove('zoom-step');
  img.src = src;
  img.classList.remove('swap');
  void img.offsetWidth;
  img.classList.add('swap');
}
function zoomImage(zoom, x = 0.5, y = 0.5) {
  const changed = viewport.classList.contains('zoomed') !== zoom;
  viewport.classList.toggle('zoomed', zoom);
  zoomButton.setAttribute('aria-pressed', zoom);
  zoomButton.textContent = zoom ? t('适应窗口', 'Fit image') : t('放大查看', 'Zoom in');
  if (changed) {
    large.classList.remove('swap', 'zoom-step');
    void large.offsetWidth;
    large.classList.add('zoom-step');
  }
  viewport.scrollLeft = zoom ? x * large.offsetWidth - viewport.clientWidth / 2 : 0;
  viewport.scrollTop = zoom ? y * large.offsetHeight - viewport.clientHeight / 2 : 0;
}
zoomButton.onclick = () => zoomImage(!viewport.classList.contains('zoomed'));
const failedShots = new Set();
function sourceFor(file) {
  const themes = file === 'workspace'
    ? (root.dataset.theme === 'dark' ? ['-dark', '-light'] : ['-light', '-dark'])
    : [''];
  return themes.map((suffix) => 'assets/img/' + file + suffix + '.png').find((src) => !failedShots.has(src));
}
$('.monitor img').onerror = (event) => {
  failedShots.add(event.target.getAttribute('src'));
  showSlide(slide);
};
function showSlide(index) {
  const sources = screenshots.map(([file]) => sourceFor(file));
  const available = sources.filter(Boolean);
  all('.picker-options button').forEach((button, i) => (button.hidden = !sources[i]));
  $('.picker-options').style.setProperty('--columns', available.length);
  if (!available.length) {
    if (popup.open && popup.dataset.mode === 'lightbox') closeView();
    $('.monitor').hidden = true;
    $('#counter').hidden = true;
    $('#caption').textContent = t(
      '截图暂未加载，请试用在线演示。',
      'Screenshots are unavailable. Try the interactive demo.',
    );
    return;
  }
  const step = index < slide ? -1 : 1;
  slide = (index + screenshots.length) % screenshots.length;
  while (!sources[slide]) slide = (slide + step + screenshots.length) % screenshots.length;
  const [, label, caption] = screenshots[slide];
  const src = sources[slide];
  const alt = pick(label) + t(' · 简体中文示例界面', ' · sample interface in Chinese');
  const thumb = $('.monitor img');
  swapImage(thumb, src);
  thumb.alt = alt;
  $('#caption').textContent = pick(caption);
  $('#counter').textContent = '0' + (available.indexOf(src) + 1) + ' / 0' + available.length;
  $('#original').href = src;
  $('.monitor').href = src;
  if (popup.open && popup.dataset.mode === 'lightbox') {
    swapImage(large, src);
    large.alt = alt;
    $('#dialog-title').textContent = pick(label) + ' · ' + $('#counter').textContent;
    zoomImage(viewport.classList.contains('zoomed'), 0, 0);
  }
  all('.picker-options button').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === slide);
    if (!b.hidden) b.querySelector('span').textContent = '0' + (available.indexOf(sources[i]) + 1);
  });
}
// Horizontal swipes turn pages only when the image fits. At full size, touch pans natively.
for (const surface of [$('.monitor'), viewport]) {
  let touch;
  surface.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 && !surface.classList.contains('zoomed') ? e.touches[0] : null;
    },
    { passive: true },
  );
  surface.addEventListener(
    'touchmove',
    (e) => {
      if (!touch || !e.cancelable) return;
      const dx = e.touches[0].clientX - touch.clientX;
      const dy = e.touches[0].clientY - touch.clientY;
      // Claim sideways movement before it initiates a fling. Vertical scrolling remains native.
      if (Math.abs(dx) > Math.max(8, Math.abs(dy) * 1.5)) e.preventDefault();
    },
    { passive: false },
  );
  surface.addEventListener('touchend', (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) {
      if (e.cancelable) e.preventDefault();
      showSlide(slide + (dx < 0 ? 1 : -1));
    }
  });
}
let pan;
viewport.onpointerdown = (e) => {
  pan = null;
  if (e.pointerType !== 'mouse' || e.button !== 0 || !viewport.classList.contains('zoomed')) return;
  pan = { x: e.clientX, y: e.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
};
viewport.onpointermove = (e) => {
  if (!pan || !e.buttons) return;
  const dx = pan.x - e.clientX,
    dy = pan.y - e.clientY;
  if (!pan.dragging && Math.hypot(dx, dy) < 4) return;
  pan.dragging = true;
  viewport.setPointerCapture(e.pointerId);
  viewport.scrollTo(pan.left + dx, pan.top + dy);
};
viewport.onclick = (e) => {
  if (pan?.dragging || e.target !== large) return;
  const rect = large.getBoundingClientRect();
  zoomImage(
    !viewport.classList.contains('zoomed'),
    (e.clientX - rect.left) / rect.width,
    (e.clientY - rect.top) / rect.height,
  );
};
function earlierLabel() {
  $('.earlier').setAttribute('aria-expanded', !$('#older').hidden);
  $('.earlier span').textContent = $('#older').hidden
    ? t('查看更多历史版本', 'Earlier releases')
    : t('收起历史版本', 'Hide earlier releases');
}
$('.earlier').onclick = () => {
  $('#older').hidden = !$('#older').hidden;
  earlierLabel();
};
const faqSearch = $('#faq-search');
const matchedText = (value) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
const answers = all('#questions details').map((element) => ({
  element,
  group: Number(element.dataset.topic),
  text: matchedText(
    element.textContent +
      ' ' +
      element.querySelector('summary').dataset.en +
      ' ' +
      element.querySelector('p').dataset.en,
  ),
}));
function showQuestions(index) {
  topic = index;
  const words = faqSearch.value.trim().toLowerCase().split(/\s+/).filter(Boolean).map(matchedText);
  const searching = words.length > 0;
  $('#clear-search').hidden = !faqSearch.value;
  all('#categories button').forEach((button, i) =>
    button.setAttribute('aria-pressed', !searching && i === topic),
  );
  const rows = answers.filter(({ group, text }) =>
    searching ? words.every((word) => text.includes(word)) : group === topic,
  );
  $('#questions').replaceChildren(...rows.map(({ element }) => element));
  $('#matches').textContent = !searching
    ? ''
    : rows.length
      ? t(
          '全部分类中找到 ' + rows.length + ' 条结果',
          rows.length + (rows.length === 1 ? ' result' : ' results') + ' across all topics',
        )
      : t(
          '没有找到相关问题。试试其他关键词，或选择下方分类。',
          'No matching questions. Try another keyword or choose a topic below.',
        );
}
faqSearch.oninput = () => showQuestions(topic);
$('#clear-search').onclick = () => {
  faqSearch.value = '';
  showQuestions(topic);
  faqSearch.focus({ preventScroll: true });
};
function renderRelease() {
  if (!latest) return;
  const { version, published, stars, downloads, status } = latest;
  $('#release').textContent = version
    ? version + t(' 稳定版', ' stable')
    : t('GitHub 稳定版', 'Stable release on GitHub');
  $('#published').textContent = published?.slice(0, 10) || '';
  const edition = $('.edition');
  const curated = currentHighlight;
  const different = version && version !== curated;
  edition.querySelector('b').textContent = version ?? curated;
  edition.querySelector('.edition-label').textContent = different
    ? t('查看发布说明', 'Release notes')
    : t('全新传输中心', 'New workspace');
  edition.href = different ? project + '/releases/latest' : '#changelog';
  edition.querySelector('use').setAttribute('href', different ? '#open' : '#right');
  const checksums = $('.checksums');
  checksums.hidden = !latest.checksums;
  if (latest.checksums) checksums.href = latest.checksums.url;
  const missing = [];
  for (const link of all('[data-file]')) {
    const file = latest[link.dataset.file];
    link.hidden = !file;
    if (!file) {
      missing.push(link.dataset.file.toUpperCase());
      continue;
    }
    link.href = file.url;
    link.querySelector('.size').textContent =
      file.size == null ? '' : (file.size / 1048576).toFixed(1) + ' MiB';
  }
  const notice = $('#package-note');
  notice.hidden = !missing.length;
  notice.textContent = missing.length
    ? t(
        '此版本暂未提供 ' + missing.join(' 和 ') + ' 下载，请查看下方 GitHub 发布详情。',
        missing.join(' and ') + ' unavailable for this release. See the release on GitHub below.',
      )
    : '';
  const notes = [];
  if (downloads !== null)
    notes.push(downloads.toLocaleString('en-US') + t(' 次累计下载', ' release downloads'));
  if (stars !== null) notes.push(stars.toLocaleString('en-US') + ' GitHub Stars');
  if (status === 'loading') notes.push(t('正在获取发布信息…', 'Getting release details…'));
  if (status === 'stale')
    notes.push(
      version
        ? t('部分数据未更新', 'Some data could not be refreshed')
        : t(
            '版本信息暂未同步，仍可下载稳定版。',
            'Release details unavailable. The stable downloads are still linked.',
          ),
    );
  $('#sync').textContent = notes.join(' · ');
}

const bilingual = all('[data-en]').map((el) => [el, el.textContent]);
const labels = all('[data-label]').map((el) => [el, el.getAttribute('aria-label')]);
function setLanguage(value) {
  lang = value;
  root.lang = t('zh-CN', 'en');
  document.title =
    'MegaDownloader Revival ' + currentHighlight.slice(1) + ' · ' +
    t('开源的 Windows 版 MEGA 下载器', 'Open-source MEGA downloader for Windows');
  bilingual.forEach(([el, cn]) => (el.textContent = t(cn, el.dataset.en)));
  labels.forEach(([el, cn]) => el.setAttribute('aria-label', t(cn, el.dataset.label)));
  all('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  renderComparison();
  $('.picker-options').innerHTML = screenshots
    .map(
      ([, label], i) =>
        `<button aria-controls="caption"><span>0${i + 1}</span>${pick(label)}${icon('right')}</button>`,
    )
    .join('');
  all('.picker-options button').forEach((button, i) => {
    button.onclick = () => showSlide(i);
    button.onkeydown = (e) => {
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      showSlide(i + step);
      $('.picker-options button[aria-pressed=true]').focus({ preventScroll: true });
    };
  });
  showSlide(slide);
  earlierLabel();
  faqSearch.placeholder = t('搜索问题，如配额、ZIP', 'Search all questions');
  all('#categories button').forEach(
    (button, i) =>
      (button.onclick = () => {
        faqSearch.value = '';
        showQuestions(i);
      }),
  );
  showQuestions(topic);
  renderRelease();
}
function setTheme(theme) {
  root.dataset.theme = theme;
  $('#theme').setAttribute('aria-pressed', theme === 'dark');
  $('#theme use').setAttribute('href', theme === 'dark' ? '#sun' : '#moon');
  $('meta[name=theme-color]').content = theme === 'dark' ? '#1d2948' : '#fffbed';
  showSlide(slide);
}
$('#theme').onclick = () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  chosenTheme = root.dataset.theme;
  preferences.write('theme', chosenTheme);
};
systemTheme.onchange = () => {
  if (!chosenTheme) setTheme(systemTheme.matches ? 'dark' : 'light');
};

function menu(open) {
  $('#links').classList.toggle('expanded', open);
  $('#hamburger').setAttribute('aria-expanded', open);
  $('#hamburger use').setAttribute('href', open ? '#x' : '#menu');
}
function languages(open) {
  $('#options').hidden = !open;
  $('#language').setAttribute('aria-expanded', open);
}
matchMedia('(max-width: 870px)').addEventListener('change', () => menu(false));
$('#hamburger').onclick = () => {
  const open = !$('#links').classList.contains('expanded');
  menu(open);
  if (open) $('#links a').focus({ preventScroll: true });
};
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('#links, #hamburger')) menu(false);
  if (!e.target.closest('.language')) languages(false);
});
$('#language').onclick = () => languages($('#options').hidden);
all('[data-lang]').forEach(
  (b) =>
    (b.onclick = () => {
      setLanguage(b.dataset.lang);
      preferences.write('lang', lang);
      languages(false);
      $('#language').focus();
    }),
);
document.addEventListener('click', (e) => {
  if (!e.target.closest('.language')) languages(false);
  if (!e.target.closest('#hamburger')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#options').hidden) $('#language').focus();
    if ($('#links').classList.contains('expanded')) $('#hamburger').focus();
    languages(false);
    menu(false);
  }
  if (popup.open && popup.dataset.mode === 'lightbox') {
    if (e.target === viewport && viewport.classList.contains('zoomed')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      showSlide(slide + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  }
});
window.addEventListener('resize', () => requestAnimationFrame(currentSection));
const dialogTitles = {
  download: ['下载 Windows 版', 'Download for Windows'],
  demo: ['交互演示', 'Interactive demo'],
  story: ['从原版到 Revival', 'From v1.8 to Revival'],
};
let disposeDemo;
function openView(view, page = 0) {
  clearTimeout(closeTimer);
  closeTimer = null;
  popup.classList.remove('closing');
  disposeDemo?.();
  disposeDemo = null;
  popup.dataset.mode = view;
  all('[data-view]').forEach((el) => (el.hidden = el.dataset.view !== view));
  $('#dialog-title').textContent = view === 'lightbox' ? '' : pick(dialogTitles[view]);
  if (view === 'demo') disposeDemo = window.mountDemo($('#simulation'), lang, page);
  popup.showModal();
  if (view === 'lightbox') {
    viewport.classList.toggle('zoomed', matchMedia('(max-width: 740px)').matches);
    showSlide(slide);
  }
  popup.scrollTop = 0;
}
all('[data-dialog]').forEach((control) => {
  control.setAttribute('aria-haspopup', 'dialog');
  control.onclick = (event) => {
    if (control.tagName === 'A' && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey))
      return;
    event.preventDefault();
    openView(control.dataset.dialog);
  };
});
$('.previous').onclick = () => showSlide(slide - 1);
$('.next').onclick = () => showSlide(slide + 1);
$('.close').onclick = closeView;
popup.onclick = (e) => {
  if (e.target === popup) closeView();
};
popup.onclose = () => {
  popup.classList.remove('closing');
  if (popup.open) return;
  disposeDemo?.();
  disposeDemo = null;
  if (['#workbench', '#vs', '#performance', '#story'].includes(location.hash))
    history.replaceState(null, '', location.pathname + location.search);
  if (document.activeElement === document.body && $('#hamburger').offsetWidth) $('#hamburger').focus();
};
const anchors = all('#links a');
const sections = anchors.map((a) => $(a.hash));
function currentSection() {
  const line = window.innerHeight * 0.36;
  const current = sections.findIndex((el) => {
    const box = el.getBoundingClientRect();
    return box.top <= line && box.bottom >= line;
  });
  anchors.forEach((a, i) =>
    i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
  );
}
let pending = false;
window.addEventListener(
  'scroll',
  () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      currentSection();
      pending = false;
    });
  },
  { passive: true },
);
setLanguage(lang);
setTheme(root.dataset.theme);
currentSection();
window.watchReleases((data) => {
  latest = data;
  renderRelease();
});

// Keep incoming links to the previous site's deeper sections useful.
function openSectionLink() {
  switch (location.hash) {
    case '#workbench':
      openView('demo');
      break;
    case '#vs':
    case '#story':
    case '#performance':
      openView('story');
      if (location.hash === '#performance') popup.scrollTop = popup.scrollHeight;
      break;
    default:
      if (popup.open) closeView();
  }
}
openSectionLink();
window.addEventListener('hashchange', openSectionLink);

const flight = $('.sky');
new IntersectionObserver(([entry]) => flight.classList.toggle('resting', !entry.isIntersecting)).observe(
  flight,
);
