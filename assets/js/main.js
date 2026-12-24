/* ============================================================
   MegaDownloader Revival — 官网脚本
   模块:开场幕布 / 主题 / 双语 / 进场与滚动 / GitHub 同步 /
        粒子网络 + 下载光束 / 仿真窗口(进度·曲线·配额·3D 倾斜)/
        解密文字 / 磁吸按钮 / 光标光晕 / 时间线点亮 / 当前章节高亮
   ============================================================ */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=matchMedia('(pointer: fine)').matches;
var REPO='a1175815821/MegaDownloader-Revival';

/* ========== 开场幕布(每会话只放一次) ========== */
var intro=$('#intro');
if(intro){
  var seenIntro=false; try{seenIntro=sessionStorage.getItem('mdr-intro')==='1'}catch(e){}
  if(reduceMotion||seenIntro){intro.remove()}
  else{
    try{sessionStorage.setItem('mdr-intro','1')}catch(e){}
    intro.hidden=false;
    setTimeout(function(){intro.classList.add('done')},420);
    setTimeout(function(){intro.remove()},1200);
  }
}

/* ========== 主题 ========== */
var themeBtn=$('#themeBtn');
var SUN='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>';
var MOON='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg>';
var MOCK_THEME={zh:{dark:'深色主题',light:'浅色主题'},en:{dark:'dark theme',light:'light theme'}};
function syncMockTheme(){
  var el=$('#mockTheme');if(!el)return;
  var mode=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
  el.textContent=MOCK_THEME[(typeof langNow==='string'&&langNow==='en')?'en':'zh'][mode];
}
function setTheme(t,persist){
  document.documentElement.setAttribute('data-theme',t);
  themeBtn.innerHTML=(t==='dark')?SUN:MOON;
  if(persist!==false){savedTheme=t;try{localStorage.setItem('mdr-theme',t)}catch(e){}}
  var m=$('meta[name="theme-color"]'); if(m) m.setAttribute('content',t==='dark'?'#05060b':'#f4f5fa');
  syncMockTheme();
  syncShots();
}
var savedTheme=null; try{savedTheme=localStorage.getItem('mdr-theme')}catch(e){}
if(savedTheme!=='light'&&savedTheme!=='dark')savedTheme=null;
setTheme(savedTheme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),false);
themeBtn.addEventListener('click',function(){
  setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
});
/* 跟随系统实时切换(未手动指定过主题时) */
var mqLight=matchMedia('(prefers-color-scheme: light)');
if(mqLight.addEventListener){
  mqLight.addEventListener('change',function(e){if(!savedTheme)setTheme(e.matches?'light':'dark',false)});
}

/* ========== 双语 ========== */
var I18N={
 "en": {
  "nav.skip": "Skip to main content",
  "stats.note": "*512 MiB completion check · 3.64 s → 0.20 s · <a href=\"#performance\">See measurement details →</a>",
  "boot.after": "After",
  "boot.before": "Before",
  "cl.previous": "previous update",
  "cl.h268": "A systematic fix round: eight everyday problems, fixed at the root.",
  "cl.m1": "Settings reopens with the current configuration, so cancelled edits leave no trace; Check for updates now ignores repeated clicks while a check is in flight instead of stacking result dialogs.",
  "cl.m2": "Reset now matches Retry All and Force Download: permanent failures are skipped, while quota failures and delivered files keep resume progress. Deleting an extracting task stops and rolls back its output, and an extraction interrupted by shutdown resumes on the next start.",
  "cl.m3": "A cloud-subscription folder conflict skips only that subscription instead of aborting the whole check. Public subfile links (modern, legacy #F!, mega://, /folder/…/file/…) expand through one path, and a renamed file entering the extension filter is still recognized.",
  "cl.m4": "Disk-space checks no longer reject downloads that fit; 64 MiB is a reservation warning, not a gate. The same archive with different passwords extracts separately, and streaming library management works again (save, delete and Open VLC now use POST + CSRF).",
  "cl.m5": "Removed the legacy MegaSearchDesktop build and dead code; the release passes 66 regression cases and 1,476 assertions, plus 372 UI-only assertions.",
  "cl.release268": "Read the full 2.6.8 release notes",
  "cl.h267": "Public share subscriptions, plus a faster download and verification path.",
  "cl.k1": "Public share subscriptions: in the add-links preview, select a folder and choose “Subscribe to this folder…”. Backfill existing files or follow only future additions and updates; the dialog shows matched, queued and delivered counts before saving, and the cloud subfolder structure is kept.",
  "cl.k2": "Each public subscription downloads anonymously or with one MEGA account. The share is always checked through its public link, so signing out of an account never hides updates; a task waiting for that account says “Waiting for MEGA sign-in”, and changing the identity only affects files queued afterwards.",
  "cl.k3": "The Subscriptions window gains a “Public shares” source that works without an account, and Settings gains a Subscriptions page to pause all scheduled checks and set defaults for new subscriptions.",
  "cl.k4": "Performance: pooled buffers and system AES batch decryption on the download path (139 → 553 MB/s), whole-chunk CBC + parallel verification (512 MiB: 3.64 s → 0.20 s), a lighter queue tick and no forced GC.",
  "cl.k5": "Fixes: finished tasks now end at 100%, the delete/start race is closed, a repeated failure refreshes its error text and AES setup failures release their handles. Release passes 63 cases and 1,434 assertions.",
  "cl.release267": "Read the full 2.6.7 release notes",
  "cl.h266": "Cloud folder subscriptions, and a queue that explains every wait.",
  "cl.j1": "Favorite drive folders become subscriptions: pick a daily check time and file extensions, and new or changed files queue automatically or land in a pending list. The Subscriptions window groups them per account and keeps the cloud subfolder structure.",
  "cl.j2": "Queue details separate manual pause, schedule, anonymous quota, account quota and an expired account, with the known retry time; a failed package jumps straight to its first failed file.",
  "cl.j3": "Security and language: importing a streaming library no longer resolves DTDs or external entities, library pages render as data; 1,430 strings completed nine language packs, all eleven now share 684 keys.",
  "cl.release266": "Read the full 2.6.6 release notes",
  "cl.g1": "Sign in with several accounts: choose the download identity per task when adding links, switch it later from the queue, and keep sessions on this device with Windows DPAPI.",
  "cl.g2": "Browse your drive or folders shared with you with search, filters and Shift range-select; the queue preview lists local subfolders and files already queued.",
  "cl.g3": "Private files keep a task-owned checkpoint across pause, reset and restart, request only the missing range, and verify the whole file's MetaMAC before delivery.",
  "cl.h1": "The sidebar no longer relayouts every tick during a quota outage — only when the banner flips state.",
  "cl.h2": "The regression runner is now 53 named cases with per-case timing and no aborts on the first failure, ending in a summary of assertions and the slowest case.",
  "cl.h3": "On-demand screenshots, cached builds and real port probing avoid environment failures from reserved ranges; docs moved into audits / guides.",
  "cl.i1": "A persistent failure banner counts failures and retries only non-permanent ones, so permanent errors never burn quota.",
  "cl.i2": "Update checks support manual-only and a custom interval; 511 Simplified Chinese strings were rewritten and upgrade automatically on existing installs.",
  "cl.i3": "Dark and light themes reach WCAG 4.5:1; four dialogs no longer overlap their buttons, and the details panel is compact.",
  "faq.q1": "Do I have to sign in to a MEGA account?",
  "faq.a1": "No. Public links still download <b>anonymously</b>. Signing in adds cloud-drive browsing, private downloads and a per-task account choice. Both packages ship the x64 account module and its VC++ runtime; account downloads need 64-bit Windows, while 32-bit Windows keeps anonymous downloads.",
  "faq.q9": "What if a file is locked or my queue is still restoring?",
  "faq.a9": "Wait for the lock to be released; the app retries automatically. Settings, queues and the media library remain protected until recovery completes, and saving and scheduling wait for readiness. If you edited Settings, keep your inputs and save again after recovery as prompted.",
  "faq.q10": "Will a private download start over after pause or restart?",
  "faq.a10": "No. A private task keeps its own <b>.mega.part</b> checkpoint across pause, reset and restart, requesting only the missing range. The whole file's MetaMAC is verified before delivery, and name clashes get a safe suffix. Since 2.6.8, Reset matches Retry All: quota failures and delivered files keep their progress; since 2.6.9, stopping or disposing closes the underlying stream so a task stuck in a socket read stops right away.",
  "faq.q11": "When do subscriptions check?",
  "faq.a11": "At the daily time you pick while the app is running; cloud subscriptions also need their account online, while public share subscriptions use the public link and need no sign-in. Nothing is checked while the app is closed. New and changed files can queue automatically or wait for confirmation; Settings → Subscriptions can pause all scheduled checks and runs one catch-up check after resuming.",
  "faq.q12": "How is a public share subscription different from a cloud one?",
  "faq.a12": "A public share subscription checks its folder through the public link and <b>needs no sign-in</b>; a cloud subscription is tied to an account, checks folders in your drive and needs that account online. Both live in the Subscriptions window; a public subscription can download anonymously or with one account, and unsubscribing never deletes queued tasks or local files.",
  "faq.q13": "Does deleting an extracting task leave files behind?",
  "faq.a13": "No. Since 2.6.8, deleting a task stops the extraction and rolls back what it wrote; an extraction interrupted by a normal shutdown becomes resumable and runs again on the next start instead of being marked failed.",
  "nav.story": "The Revival",
  "nav.workbench": "Workbench",
  "nav.features": "Capabilities",
  "nav.vs": "vs v1.8",
  "nav.download": "Download",
  "nav.changelog": "Changelog",
  "nav.faq": "FAQ",
  "nav.star": "Star",
  "hero.badge": "Stable releases on GitHub · actively maintained",
  "hero.flag": "2.6.9 · Web remote 2.0",
  "hero.h1a": "The classic MEGA downloader",
  "hero.h1b": "2.6.9.<br>Remote 2.0, hardened.",
  "hero.sub": "Web remote 2.0 arrives: 11 languages, a phone-ready layout, full queue actions and tighter session auth. mega:// registration is now opt-in on first launch, and the rough edges in downloads, extraction, hidden links, settings and subscriptions are filed down too.",
  "hero.cta1": "Free download",
  "hero.cta2": "GitHub Star",
  "hero.note": "✓ Free &amp; open source&nbsp;&nbsp;✓ No admin rights&nbsp;&nbsp;✓ <em>No ads, no bundleware, no tracking</em>",
  "stats.stars": "GitHub Stars",
  "stats.dls": "Total downloads",
  "stats.verify": "less check time*",
  "stats.fixes": "fixes & hardening",
  "stats.langs": "UI languages",
  "mobile.note": "Win 7 SP1+ · portable · MIT",
  "mock.speed": "total throughput",
  "mock.tab1": "All",
  "mock.tab2": "Active",
  "mock.tab3": "Done",
  "mock.tab4": "Failed",
  "mock.running": "running",
  "mock.acct": "Sample account",
  "mock.drive": "My drive",
  "mock.id1": "Work",
  "mock.id2": "Anonymous",
  "mock.subs": "public",
  "quota.wait": "quota recovery in",
  "quota.done": "recovered · resuming",
  "quota.rotate": "rotate",
  "story.kicker": "The Revival",
  "story.title": "It froze in 2018.<br>We brought it <span class=\"grad-text\">back</span>.",
  "story.desc": "Not a clone, not a wrapper — the original v1.8 was decompiled to recover its source, then welded back to today’s MEGA through hundreds of hours of fixes.",
  "story.t1h": "The legend",
  "story.t1p": "Created by Spanish developer <b>Andres Soliño</b>, MegaDownloader was famous for being lightweight, stable and multi-threaded — the most-loved third-party MEGA downloader.",
  "story.t2h": "The freeze",
  "story.t2p": "Upstream stopped at v1.8. Closed source, no word from the author.",
  "story.t3h": "The outage",
  "story.t3p": "MEGA changed its link formats (<b>mega.nz/file, /folder</b>). The old build couldn’t recognize new links and its core features died. Users went hunting for alternatives.",
  "story.t4h": "The revival",
  "story.t4p": "v1.8 was decompiled, then fixed and refactored continuously: <b>200+ fixes and hardening</b>, semantic-versioned releases, every Issue answered.",
  "story.t5h": "The rebuild",
  "story.t5p": "The interface was torn down and rebuilt: <b>a new workbench, two-step batch add, file-tree selection, task search, scheduled downloads</b>. Same engine, new shell — the biggest update since the revival.",
  "story.t6h": "The cloud, subscriptions and remote",
  "story.t6p": "MEGA accounts and the cloud drive arrive: <b>multi-account sign-in, a download identity per task, shared-folder browsing</b>. Favorite folders and public shares become subscriptions; 2.6.9 brings <b>Web remote 2.0</b> and opt-in mega:// registration.",
  "wb.kicker": "Workbench · 2.6.9",
  "wb.title": "A familiar workbench.<br><span class=\"grad-text\">Now managed from your phone.</span>",
  "wb.desc": "2.6 rebuilt the workbench, 2.6.5 added accounts and the cloud drive, and 2.6.6 / 2.6.7 brought cloud and public-share subscriptions. 2.6.9 adds Web remote 2.0 and another hardening pass over downloads, extraction, settings and subscriptions.",
  "wb.t1t": "One window, two steps",
  "wb.t1d": "Paste links → pick files. No more input → preview → confirm dialogs stacked on each other.",
  "wb.t2t": "File tree · tri-state",
  "wb.t2d": "Expand the shared-folder hierarchy, tick whole folders, half-selected states, invert a filter. Duplicates and dead links are skipped.",
  "wb.t3t": "Ctrl+F task search",
  "wb.t3d": "Package names, filenames and relative paths at once; searched in the background, Esc clears it.",
  "wb.t4t": "Scheduled downloads",
  "wb.t4d": "A daily window or a one-off appointment: crosses midnight, pauses at the end, survives restarts.",
  "wb.t5t": "Cloud drive browse",
  "wb.t5d": "Sign in, browse your drive and shared folders, queue files — private tasks stay bound to their account.",
  "wb.t6t": "Cloud subscriptions",
  "wb.t6d": "Mark a favorite folder as a subscription: daily check time and extensions, new files queued or confirmed first.",
  "wb.t7t": "Public share subscriptions",
  "wb.t7d": "Select a public folder in the preview and subscribe: backfill or follow new files, with anonymous or an account.",
  "wb.subsOn": "Subscribed",
  "wb.subsNext": "next check",
  "wb.subsDaily": "Daily check",
  "wb.subsExts": "File types",
  "wb.subsNew": "New files",
  "wb.subsAuto": "Queue automatically",
  "wb.subsAsk": "Confirm first",
  "wb.subsLast": "Last check today 02:00",
  "wb.subsCheck": "Check now",
  "wb.tagNew": "new",
  "wb.tagUpd": "updated",
  "wb.tagDone": "delivered",
  "wb.subsQueued": "queued",
  "wb.subsPending": "pending",
  "wb.subsDone": "delivered",
  "wb.subsNote": "Checks run at the daily time while the app and the account are online; queued transfers still follow your scheduled window.",
  "wb.pubShare": "Public share",
  "wb.pubNoLogin": "No sign-in",
  "wb.pubNext": "next check",
  "wb.pubFiles": "files",
  "wb.pubMatched": "42 matched",
  "wb.pubScope": "What to take",
  "wb.pubFollow": "Follow new only",
  "wb.pubBackfill": "Backfill existing",
  "wb.pubIdentity": "Download identity",
  "wb.pubAcct": "Work account",
  "wb.pubMatch": "matched",
  "wb.pubAdd": "added now",
  "wb.pubNote": "This batch still downloads as usual; after subscribing, new and changed files arrive by version with the cloud folder structure.",
  "wb.pubBtn": "Subscribe to this folder…",
  "wb.pubDone": "Subscribed · daily 02:00",
  "wb.waitQuota": "quota",
  "wb.dWait": "Retry",
  "wb.dAcct": "Sample account",
  "wb.dRole": "My drive",
  "wb.dRoot": "My drive",
  "wb.dWork": "Work",
  "wb.dScope1": "This folder",
  "wb.dScope2": "All files",
  "wb.dType1": "All types",
  "wb.dSearchPh": "Search your drive",
  "wb.dPath1": "My drive / course assets",
  "wb.dPath2": "My drive / work",
  "wb.dPath3": "My drive / archive",
  "wb.dSelected": "selected",
  "wb.dQueued": "1 already queued · skipped on add",
  "wb.dBtn": "Download from drive",
  "wb.dn1": "clip-final.mp4",
  "wb.dn2": "clip-notes.txt",
  "wb.dn3": "Brand.Guidelines.zip",
  "wb.dn4": "assets-backup.rar",
  "wb.dNote": "Private tasks stay with their account; a public link rotates to the next eligible account when quota runs out.",
  "wb.hint": "↑ Pick one — the window on the right is clickable",
  "wb.winTitle": "Workbench",
  "wb.toolAdd": "Add links",
  "wb.toolSearch": "Search",
  "wb.toolSched": "Schedule",
  "wb.g1": "All tasks",
  "wb.g2": "Downloading",
  "wb.g3": "Completed",
  "wb.g4": "Failed",
  "wb.disk": "Free space",
  "wb.details": "Task details",
  "wb.dName": "Name",
  "wb.dIdentity": "Identity",
  "wb.dSize": "Size",
  "wb.dThreads": "Threads",
  "wb.dState": "State",
  "wb.empty": "No matching tasks. Esc clears the search.",
  "wb.s1t": "Paste MEGA links",
  "wb.s1d": "Paste several at once — file / folder / legacy #! / mega:// / ELC are all recognised.",
  "wb.s1note": "Parsing runs in the background and can be stopped",
  "wb.s1btn": "Parse and pick files →",
  "wb.s2d": "3 folders · 214 files · 6.8 GB total",
  "wb.treeSearchPh": "Filter by name or path",
  "wb.s2btn": "Add to queue",
  "wb.selUnit": "files",
  "wb.freePrefix": "Target disk free",
  "wb.treeEmpty": "No matching files.",
  "wb.searchPh": "Search tasks / files / paths",
  "wb.schMode": "Start mode",
  "wb.daily": "Daily",
  "wb.once": "Once",
  "wb.schWin": "Window",
  "wb.recent": "Recently used",
  "wb.nextRun": "Next start",
  "wb.today": "today",
  "wb.pauseAtEnd": "Pause when the window ends",
  "wb.midnight": "Crosses midnight",
  "wb.persist": "Kept after restart",
  "wb.schNote": "The app must stay running; a quota wait is never bypassed by the schedule, and manually paused tasks are never resumed behind your back.",
  "wb.shot1": "Workbench · download identity",
  "wb.shot2": "File pre-flight · folder selection",
  "wb.shot3": "Settings · automatic language",
  "wb.shot4": "Cloud drive · batch selection",
  "wb.shot5": "Download identity in the queue",
  "wb.shotsNote": "2.6.6 native windows, unchanged in 2.6.9 · demonstration data in Simplified Chinese · click an image for full size; the interactive demo is above.",
  "boot.k": "Completion checks & download decryption",
  "boot.h": "The same 512 MiB file.<br><span class=\"grad-text\">3.64 s → 0.20 s to verify.</span>",
  "boot.p": "Completion checks now use whole-chunk CBC with sequential reads and parallel compute; the download hot path uses pooled buffers and system AES batch decryption, measured at about 139 → 553 MB/s. A 16 MiB check drops from 131 ms to 32 ms. Timings vary by device and disk.",
  "boot.c1": "512 MiB completion check",
  "boot.c2": "decrypt 139 → 553 MB/s",
  "boot.c3": "16 MiB · 131 → 32 ms",
  "boot.faster": "less time",
  "boot.source": "See the measurements in the 2.6.7 release notes",
  "vs.rb": "Startup experience",
  "vs.nob": "✕ synchronous work blocks the window",
  "vs.yb": "window first, queue restoration in the background",
  "d.1h": "Adding links",
  "d.1o": "Input → preview dialog → confirm dialog; going back loses your ticks",
  "d.1n": "Two steps in one window; back keeps everything, unchanged links reuse the preview",
  "d.2h": "Importing 500 files",
  "d.2o": "A control per row, every tick scans the whole table, the UI goes white",
  "d.2n": "Virtual list + incremental counts + background build, cancellable halfway",
  "d.3h": "Everyday use",
  "d.3o": "Find a task by eyeballing the list; night downloads mean staying up",
  "d.3n": "Ctrl+F jumps straight there; the schedule starts itself",
  "feat.kicker": "Capability Matrix",
  "feat.title": "Not just a downloader.<br>A whole <span class=\"grad-text\">download and subscription</span> toolkit.",
  "feat.f1h": "Multi-threaded speed & faster checks",
  "feat.f1p": "Multiple concurrent connections per file with smart chunk scheduling. Downloads use pooled buffers and system AES batch decryption, while completion checks run whole-chunk CBC in parallel — a 512 MiB file drops from 3.64 s to about 0.20 s.",
  "feat.f2h": "Quota breaker + breakthrough",
  "feat.f2p": "MEGA quota exhausted? Auto-pause with a countdown, then resume seamlessly. Can’t wait? Enable “breakthrough mode” to hard-retry.",
  "feat.f2chip": "509 / -17 handled automatically",
  "feat.f12h": "Drive & subscriptions",
  "feat.f12p": "Sign in to browse your drive and shared folders. Favorite folders and public shares both become subscriptions — backfill or follow new files, anonymously or with a fixed account.",
  "feat.f12pub": "public",
  "feat.f12follow": "follow new",
  "feat.f12backfill": "backfill",
  "feat.f12anon": "anonymous",
  "feat.f12acct": "work",
  "feat.f13cap": "512 MiB completion check",
  "feat.f3h": "Batch add · hidden links",
  "feat.f3p": "Paste a batch and pick files in two steps. Hidden-link tokens are tracked per placeholder, so undo, paste-back, cut and drag reorder restore the right pairs — and every copy of a repeated URL is encoded.",
  "feat.f3a": "Paste links",
  "feat.f3b": "Pick files",
  "feat.f3c": "Queue",
  "feat.f5a": "hits",
  "feat.f6h": "Scheduled downloads",
  "feat.f6p": "A daily window or a one-off appointment: crosses midnight, pauses at the end, survives restarts. Quota waits are not bypassed.",
  "feat.f9h": "Resume · self-healing",
  "feat.f9p": "Pause, resume and recover after restart. Stopping or disposing closes the underlying stream to wake workers blocked in socket reads; changing the speed limit wakes throttled sleeps, and throttle windows and byte counts update atomically.",
  "feat.f9a": "resumable state persisted",
  "feat.f14h": "Transactional auto-extract",
  "feat.f14p": "RAR / 7Z / ZIP and compound formats like .tar.gz or .zst extract automatically after download. Deleting a task stops and rolls back its output, a shutdown-interrupted extraction resumes on restart, different passwords queue separately, and .partN.rar volumes group correctly.",
  "feat.f14state": "extracting",
  "feat.f14a": "delete → rollback",
  "feat.f14b": "shutdown → resume",
  "feat.f14c": "passwords → split",
  "feat.f11h": "Streaming and a whole toolbox",
  "feat.f11p": "Integrated VLC playback starts before the download finishes; library pages now load bundled jQuery / DataTables with no CDN. Plus steganography tools, ELC containers, dark / light themes and 11 UI languages.",
  "feat.f11a": "🖼️ image/video steganography",
  "feat.f11b": "🔐 ELC containers",
  "feat.f11c": "🌗 dark / light themes",
  "feat.f11d": "🌐 11 UI languages",
  "vs.kicker": "2018 → 2026",
  "vs.title": "Compared to the old days,<br><span class=\"grad-text\">it’s stronger.</span>",
  "vs.old": "Original v1.8 (abandoned 2018)",
  "vs.r1": "New mega.nz/file · /folder links",
  "vs.no1": "✕ not recognized",
  "vs.y1": "fully supported",
  "vs.r2": "Adding links",
  "vs.no2": "✕ one link at a time, dialogs on dialogs",
  "vs.y2": "one window, two steps, batch + file tree",
  "vs.r3": "Task search",
  "vs.no3": "✕ no search at all",
  "vs.y3": "Ctrl+F on package / file / path",
  "vs.r4": "Scheduled downloads",
  "vs.no4": "✕ babysit it yourself",
  "vs.y4": "daily window / one-off appointment",
  "vs.r5": "Large batch import",
  "vs.no5": "✕ confirm each item, UI goes white",
  "vs.y5": "virtual list + background build, cancellable",
  "vs.r6": "When MEGA quota runs out",
  "vs.no6": "✕ hangs, errors out",
  "vs.y6": "auto-pause + countdown resume",
  "vs.r7": "UI themes",
  "vs.no7": "system grey only",
  "vs.y7": "native workbench, dark / light follows system",
  "vs.r9": "MEGA accounts, cloud drive & subscriptions",
  "vs.no9": "✕ anonymous downloads only",
  "vs.y9": "multi-account, drive browsing, cloud / public share subscriptions, private resume",
  "vs.r8": "Maintenance",
  "vs.no8": "✕ abandoned",
  "vs.y8": "200+ fixes, Issues answered",
  "dl.kicker": "Download",
  "dl.title": "Two packages,<span class=\"grad-text\">one program</span>.",
  "dl.desc": "Get the latest stable release from GitHub; settings and queue stay local across upgrades. Download counts are checked every 5 minutes.",
  "dl.a1": "Portable <small data-asset-size=\"zip\">.ZIP</small>",
  "dl.a2": "Extract and run. No installer or admin rights needed.",
  "dl.avsafe": "extract and run",
  "dl.noadmin": "no admin needed",
  "dl.btn": "Download portable",
  "dl.b1": "Single file <small data-asset-size=\"exe\">.EXE</small>",
  "dl.b2": "Download and double-click — dependencies, the x64 account module and its VC++ runtime are all embedded. The effortless option.",
  "dl.onedrop": "single-file launch",
  "dl.noinstall": "no install",
  "dl.btn2": "Download single-file",
  "dl.cfg": "Close the app, then replace the EXE or the ZIP's application files. Settings and queue stay in <b>%LOCALAPPDATA%\\MegaDownloader\\</b>",
  "dl.req": "Windows 7 SP1+ · .NET Framework 4.8 (built into Win10 1903+)",
  "cl.kicker": "Release highlights",
  "cl.title": "Every release counts.",
  "cl.latest": "this update",
  "cl.more": "All releases & full changelog",
  "faq.kicker": "FAQ",
  "faq.title": "Frequently asked.",
  "faq.desc": "Common questions about accounts, public shares, subscriptions, downloads, upgrades and languages. Expand an answer on the right.",
  "faq.help": "Still stuck? Open an Issue ↗",
  "faq.q2": "It says quota exceeded.",
  "faq.a2": "MEGA limits free accounts and IPs. The app <b>auto-pauses and resumes after a countdown</b>; since 2.6.5 a public link <b>rotates to the next eligible account</b>, while a private task stays with its account and shows the retry countdown. If you can’t wait, enable “quota breakthrough mode” in Settings.",
  "faq.q3": "Do I need to rebuild my settings or queue for 2.6.9?",
  "faq.a3": "No. Close the application, then replace the EXE for the single-file edition or replace the application files from the ZIP. Settings and the queue remain in <b>%LOCALAPPDATA%\\MegaDownloader\\</b>; resume data and manual language choices are preserved.",
  "faq.q4": "Does the schedule need the app running?",
  "faq.a4": "Yes — 2.6 offers no wake timers or background service, so the app must stay open. The window crosses midnight, pauses at the end and survives a restart; manually paused tasks are not resumed, and a quota wait is not bypassed.",
  "faq.q5": "Is download speed limited?",
  "faq.a5": "Not by the app — multi-threading will max out your bandwidth. Global or per-task speed caps are there when you want them.",
  "faq.q6": "Do old links still work? Does mega:// touch the registry?",
  "faq.a6": "Legacy #! links, mega:// encrypted links and ELC containers are all supported. Since 2.6.9, mega:// registration is opt-in: first launch asks once (Register / Skip / Never ask), Settings has an explicit toggle, and reading or removing it only touches HKCU. The app is portable and needs no admin rights.",
  "faq.q7": "Mac / Linux version?",
  "faq.a7": "No — it's WinForms, Windows only. Enable the built-in Web remote 2.0 to pause, retry, set speed limits and add links from any device's browser.",
  "faq.q8": "How do I follow the system language?",
  "faq.a8": "Choose the system language option in Settings → General → Language, save and restart. New configurations match the Windows display language; manual choices stay. 11 built-in languages with 824 string keys include Simplified and Traditional Chinese, and the Web remote page follows the app language; English is the fallback.",
  "cta.kicker": "Ready?",
  "cta.h": "Download the classic.<br><span class=\"grad-text\">Again.</span>",
  "cta.sub": "From the rebuilt workbench to accounts, the cloud drive, public share subscriptions and Web remote 2.0, the fixes and speed-ups keep coming. A Star helps more people find the project.",
  "cta.btn1": "Get the latest",
  "cta.btn2": "Give a Star",
  "cta.note": "Found a bug? File an Issue — many recent fixes started as user reports.",
  "foot.tag": "The classic MEGA downloader, ready for today. 2.6.9: Web remote 2.0, opt-in mega:// registration, and hardening across downloads, extraction, hidden links and subscriptions.",
  "foot.h1": "Project",
  "foot.l1": "GitHub repo",
  "foot.l2": "Download latest",
  "foot.l3": "Report an issue",
  "foot.h2": "Site",
  "foot.l4": "Site source",
  "foot.l5": "Production site",
  "foot.l6": "FAQ",
  "foot.legal1": "Unofficial project, not affiliated with MEGA Ltd. Derived from decompilation of third-party published software, solely to fix compatibility and restore usability.",
  "ticker": [
   "v2.6.9 Web remote 2.0 ✓",
   "11 languages · 824 keys ✓",
   "phone-ready remote page ✓",
   "POST + CSRF queue actions ✓",
   "per-IP login lockout ✓",
   "mega:// opt-in ✓",
   "asks once on first launch ✓",
   "stop wakes socket reads ✓",
   "speed limit wakes at once ✓",
   "compound archives via 7-Zip ✓",
   ".partN.rar volumes parse ✓",
   "hidden-link undo stays aligned ✓",
   "clipboard replay queued ✓",
   "failed settings save rolls back ✓",
   "subscription failures isolated ✓",
   "512 MiB verify in 0.20 s ✓",
   "79 cases · 1,784 assertions ✓",
   "MEGA accounts ✓",
   "MIT open source ✓"
  ],
  "update.wrTag": "Web remote 2.0",
  "update.wrTitle": "Manage the queue from your phone",
  "update.wrDesc": "All 11 languages, phone safe areas and 16px inputs; pause / resume / retry / delete, speed presets and quota retry are all there. State changes use POST + CSRF, and sessions are HttpOnly.",
  "update.protoTag": "mega:// protocol",
  "update.protoTitle": "No more silent registry writes",
  "update.protoDesc": "First launch asks once — Register / Skip / Never ask — and Settings keeps an explicit toggle. Reading or removing the registration only touches HKCU.",
  "update.hardenTag": "Download & subscription hardening",
  "update.hardenTitle": "Wake the threads, roll back the saves",
  "update.hardenDesc": "Stopping a download wakes blocked reads and a new speed limit takes effect at once; compound archives go through 7-Zip, hidden-link undo stays aligned and one failing subscription item no longer stalls the round.",
  "feat.f9b": "new speed limit applies at once",
  "feat.f15h": "Web remote 2.0",
  "feat.f15p": "The built-in page speaks all 11 languages and fits phones: safe areas, 16px inputs and incremental rendering. Pause / resume / retry / delete, speed presets, quota retry, link preview, recent logs and browser notifications are all there. Every state change goes through POST + CSRF, with HttpOnly sessions, per-IP login lockout and security headers.",
  "feat.f15c1": "11 languages",
  "feat.f15c2": "per-IP login lockout",
  "feat.f16h": "mega:// is opt-in",
  "feat.f16p": "No more silent registry writes at startup. First launch asks once — Register / Skip / Never ask — and Settings keeps an explicit toggle. Reading or removing the registration only touches HKCU.",
  "feat.f16q": "asks once on first launch",
  "feat.f16a": "Register",
  "feat.f16b": "Skip",
  "feat.f16c": "Never ask",
  "feat.f16d": "Settings toggle",
  "feat.f17h": "Settings & subscription resilience",
  "feat.f17p": "A failed or interrupted save rolls every field back; backup recovery is announced once, and ACL denial is separated from a transient lock. One failing subscription item no longer aborts the round or consumes the day's slot.",
  "feat.f17a": "Save settings",
  "feat.f17c": "save failed",
  "feat.f17b": "rolled back as a whole",
  "feat.f11f": "📦 bundled assets · no CDN",
  "vs.r10": "Phone / browser remote",
  "vs.no10": "✕ none",
  "vs.y10": "Web remote 2.0 · 11 languages · phone-ready",
  "faq.q14": "What is new in Web remote 2.0?",
  "faq.a14": "The built-in page speaks all 11 languages and fits phones. Pause / resume / retry / delete, retry all failed, clear completed, speed limits, recent logs, link preview and browser notifications are all there. Every state change uses POST + CSRF, sessions use HttpOnly cookies with per-IP login lockout, an absolute lifetime cap and idle expiry.",
  "cl.h269": "Web remote 2.0 arrives, plus a cross-module hardening round.",
  "cl.n1": "Web remote 2.0: all 11 UI languages, phone safe areas, 16px inputs, aria-live and incremental rendering; link preview, a recent-log viewer, browser notifications and speed presets. Package pause / resume / retry / remove, retry all failed, clear completed and quota retry all go through POST + CSRF.",
  "cl.n2": "Remote auth hardening: self-managed HttpOnly + SameSite=Lax session cookies, per-IP login lockout, an absolute lifetime cap and idle sliding expiry; security headers, CSP and no-store cover pages and APIs. Streaming-library pages load bundled jQuery / DataTables with no CDN.",
  "cl.n3": "mega:// registration is opt-in: no silent registry writes at startup. First launch asks once — Register / Skip / Never ask — Settings keeps an explicit toggle, and reading or unregistering only touches HKCU.",
  "cl.n4": "Downloads & extraction: stop/dispose closes the underlying stream to wake workers blocked in socket reads; speed-limit changes wake throttled sleeps and throttle accounting is atomic; compound archives go through 7-Zip, .partN.rar volumes parse correctly and different passwords queue separately. Hidden-link tokens are tracked per placeholder, and undo / paste-back / cut / drag reorder restore the matching snapshot.",
  "cl.n5": "A failed or interrupted settings save rolls every field back; backup recovery is announced once and ACL denial is separated from a transient lock; one failing subscription item no longer aborts the round or consumes the daily slot. Release passes 79 regression cases, 1,784 assertions and the UI-only suite (372 assertions).",
  "cl.release269": "Read the full 2.6.9 release notes"
 },
 "zh": {
  "quota.done": "已恢复，继续下载",
  "quota.wait": "配额恢复倒计时",
  "ticker": [
   "v2.6.9 Web 远控 2.0 ✓",
   "11 种语言 · 824 键 ✓",
   "手机适配远控页 ✓",
   "POST + CSRF 队列动作 ✓",
   "按 IP 锁定登录失败 ✓",
   "mega:// 按需注册 ✓",
   "首次启动询问一次 ✓",
   "停止下载唤醒 socket 读 ✓",
   "改限速立即生效 ✓",
   "复合压缩格式走 7-Zip ✓",
   ".partN.rar 分卷识别 ✓",
   "隐藏链接撤销不错位 ✓",
   "剪贴板排队重放 ✓",
   "设置保存失败回滚 ✓",
   "订阅单项异常隔离 ✓",
   "512 MiB 校验 0.20 秒 ✓",
   "79 用例 · 1784 断言 ✓",
   "MEGA 账号 ✓",
   "MIT 开源 ✓"
  ]
 }
};

var langNow='zh';
try{var sl=localStorage.getItem('mdr-lang');if(sl==='en'||sl==='zh')langNow=sl;else if(!sl&&/^en/i.test(navigator.language))langNow='en';}catch(e){}
var langBtn=$('#langBtn');
/* 保存内联中文原件:zh 是页面默认文案,en 才走字典 */
$$('[data-i18n],[data-i18n-html]').forEach(function(el){el.setAttribute('data-orig',el.innerHTML)});
$$('[data-i18n-ph]').forEach(function(el){el.setAttribute('data-orig-ph',el.getAttribute('placeholder')||'')});
$$('[data-i18n-alt]').forEach(function(el){el.setAttribute('data-orig-alt',el.getAttribute('alt')||'')});
function t(k){return (I18N[langNow]&&I18N[langNow][k])||I18N.en[k]||''}
function applyLang(l){
  langNow=l; document.documentElement.lang=l==='en'?'en':'zh-CN';
  try{localStorage.setItem('mdr-lang',l)}catch(e){}
  langBtn.textContent=(l==='en')?'中':'EN';
  langBtn.setAttribute('aria-label',l==='en'?'切换到中文':'Switch to English');
  themeBtn.setAttribute('aria-label',l==='en'?'Toggle theme':'切换主题');
  $$('[data-i18n],[data-i18n-html]').forEach(function(el){
    if(l==='zh'){el.innerHTML=el.getAttribute('data-orig');return}
    var k=el.getAttribute('data-i18n')||el.getAttribute('data-i18n-html');
    var v=t(k);if(!v)return;
    if(el.hasAttribute('data-i18n-html'))el.innerHTML=v;else el.textContent=v;
  });
  $$('[data-i18n-ph]').forEach(function(el){
    var v=l==='zh'?el.getAttribute('data-orig-ph'):t(el.getAttribute('data-i18n-ph'));
    if(v)el.setAttribute('placeholder',v);
  });
  $$('[data-i18n-alt]').forEach(function(el){
    var v=l==='zh'?el.getAttribute('data-orig-alt'):t(el.getAttribute('data-i18n-alt'));
    if(v)el.setAttribute('alt',v);
  });
  buildTicker();
  syncMenuLabel();
  document.title=l==='en'?'MegaDownloader Revival 2.6.9 — Web remote 2.0':'MegaDownloader Revival 2.6.9 — Web 远控 2.0 与全面加固';
  scramble($('.hero h1 .grad-text'));
  syncMockTheme();
  syncQuotaLabel();
  renderLive();
  wbSyncPanelTitle();
}
langBtn.addEventListener('click',function(){applyLang(langNow==='en'?'zh':'en')});

/* ========== 手机章节导航 ========== */
var menuBtn=$('#menuBtn'),navLinks=$('#navLinks'),navMobile=matchMedia('(max-width: 860px)');
function syncMenuLabel(){
  if(!menuBtn)return;
  var open=menuBtn.getAttribute('aria-expanded')==='true';
  menuBtn.setAttribute('aria-label',langNow==='en'?(open?'Close navigation':'Open navigation'):(open?'关闭导航':'打开导航'));
}
function setNavOpen(open,focus){
  if(!menuBtn||!navLinks)return;
  menuBtn.setAttribute('aria-expanded',String(open));navLinks.classList.toggle('is-open',open);syncMenuLabel();
  if(focus)(open?$('a',navLinks):menuBtn).focus();
}
if(menuBtn&&navLinks){
  menuBtn.hidden=false;
  menuBtn.addEventListener('click',function(){setNavOpen(menuBtn.getAttribute('aria-expanded')!=='true',true)});
  navLinks.addEventListener('click',function(e){if(e.target.closest('a'))setNavOpen(false,false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menuBtn.getAttribute('aria-expanded')==='true'){e.preventDefault();setNavOpen(false,true)}});
  document.addEventListener('click',function(e){if(!e.target.closest('#nav'))setNavOpen(false,false)});
  if(navMobile.addEventListener)navMobile.addEventListener('change',function(){setNavOpen(false,false)});
}

/* 跑马灯 */
function buildTicker(){
  var items=(I18N[langNow]&&I18N[langNow].ticker)||I18N.en.ticker;
  var html=items.map(function(s){return '<span><i>▸</i>'+s+'</span>'}).join('');
  var track=$('#tickerTrack'); if(track) track.innerHTML=html+html;
}

/* ========== 解密式文字动画(致敬 MEGA 加密) ========== */
var GLYPHS='█▓▒░/\\|#*+=01';
function scramble(el,forceText){
  if(!el)return;
  if(el._scToken)el._scToken.cancel=true;
  var token={cancel:false};el._scToken=token;
  /* 保留 <br> 等标签,只打散文本节点 */
  var src=forceText||el.innerHTML;
  var parts=src.match(/<[^>]*>|[^<]+/g)||[];
  var chars=[];
  parts.forEach(function(p){if(p.charAt(0)!=='<'){for(var i=0;i<p.length;i++)chars.push(p.charAt(i))}});
  if(reduceMotion||!chars.length){el.innerHTML=src;return}
  var len=chars.length,frame=0,total=Math.max(16,Math.round(len*1.15));
  (function step(){
    if(token.cancel)return;
    frame++;
    var reveal=Math.floor((frame/total)*len),ci=0,out='';
    parts.forEach(function(p){
      if(p.charAt(0)==='<'){out+=p;return}
      for(var i=0;i<p.length;i++){
        var ch=chars[ci];
        out+=(ci<reveal||ch===' ')?ch:GLYPHS[(Math.random()*GLYPHS.length)|0];
        ci++;
      }
    });
    el.innerHTML=out;
    if(frame<total)requestAnimationFrame(step);
    else{el.innerHTML=src;if(el._scToken===token)el._scToken=null}
  })();
}

/* ========== 滚动:进度条 / 导航 / 当前章节 / 时间线 ========== */
var nav=$('#nav'),progress=$('#progress'),timeline=$('.timeline'),timelineItems=$$('.tl-item');
var navAnchors=$$('.nav-links a[href^="#"]');
var navSections=navAnchors.map(function(a){return $(a.getAttribute('href'))}).filter(Boolean);
function onScroll(){
  var y=scrollY;
  nav.classList.toggle('scrolled',y>14);
  var h=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=(h>0?(y/h*100):0)+'%';
  /* 当前章节高亮：以视口上三分之一为判定线 */
  var line=y+innerHeight*.32,cur='';
  navSections.forEach(function(s){if(s.getBoundingClientRect().top+scrollY<=line)cur=s.id});
  navAnchors.forEach(function(a){a.classList.toggle('is-current',a.getAttribute('href')==='#'+cur)});
  var tl=timeline;
  if(tl){
    if(reduceMotion){
      /* 减少动效：整条线和所有节点直接呈完整状态 */
      timelineItems.forEach(function(it){it.classList.add('lit')});
      tl.style.setProperty('--tlp','1');
    }else{
      /* 进度线画到最后一个已点亮的节点，线与节点同步生长 */
      var last=0,litCount=0,h=tl.offsetHeight||1;
      timelineItems.forEach(function(it){
        var lit=it.getBoundingClientRect().top<innerHeight*0.75;
        it.classList.toggle('lit',lit);
        if(lit){litCount++;last=Math.max(last,it.offsetTop+14)}
      });
      tl.style.setProperty('--tlp',(litCount===timelineItems.length?1:Math.min(1,last/h)).toFixed(3));
    }
  }
}
var scrollFrame=null;
function queueScroll(){if(scrollFrame!==null)return;scrollFrame=requestAnimationFrame(function(){scrollFrame=null;onScroll()})}
addEventListener('scroll',queueScroll,{passive:true});
addEventListener('resize',queueScroll,{passive:true});

/* ========== 进场动画(IO 不可用时整页直接可见) ========== */
try{
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.documentElement.classList.add('js');
  $$('[data-reveal]').forEach(function(el){io.observe(el)});
}catch(e){
  document.documentElement.classList.remove('js');
}

/* ========== 能力卡微动效只在卡片可见时运行，离开视野即暂停 ========== */
if(typeof IntersectionObserver==='function'){
  var cellIO=new IntersectionObserver(function(es){
    es.forEach(function(e){e.target.classList.toggle('anim-on',e.isIntersecting)});
  },{rootMargin:'80px 0px'});
  $$('.cell').forEach(function(c){cellIO.observe(c)});
}

/* ========== 数字滚动 ========== */
var fmt=function(n){return n>=1000?n.toLocaleString('en-US'):String(n)};
function countUp(el,val,animate){
  if(!el)return;
  var token=(el._countToken||0)+1;el._countToken=token;
  var suffix=el.getAttribute('data-suffix')||'';
  var dec=parseInt(el.getAttribute('data-decimals')||'0',10)||0;
  var paint=function(v){return (dec?v.toFixed(dec):fmt(Math.round(v)))+suffix};
  if(reduceMotion||animate===false){el.textContent=paint(val);return}
  var t0=null,dur=1300;
  function step(ts){
    if(el._countToken!==token)return;
    if(!t0)t0=ts;
    var p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);
    el.textContent=paint(val*e);
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
/* 未取得数据时保留 --，不把写死的快照冒充实时统计。 */
var LIVE={stars:null,dls:null,release:null},updated={stars:0,dls:0,release:0};
var counted=false;
function showCounts(){
  if(counted)return;counted=true;
  ['stars','dls'].forEach(function(k){if(validCount(LIVE[k]))countUp($('[data-count="'+k+'"]'),LIVE[k])});
  countUp($('[data-count="verify"]'),95);
  countUp($('[data-count="fixes"]'),200);
  countUp($('[data-count="langs"]'),11);
}
var statsEl=$('.stats');
function statsInView(){
  if(!statsEl)return false;
  var r=statsEl.getBoundingClientRect();
  return r.width>0&&r.top<innerHeight&&r.bottom>0;
}
if(statsEl&&typeof IntersectionObserver==='function'){
  var cio=new IntersectionObserver(function(es){
    if(es.some(function(e){return e.isIntersecting})){cio.disconnect();showCounts()}
  },{threshold:.4});
  cio.observe(statsEl);
}else{showCounts()}
function paintStars(n){
  var s='★ '+(n>=1000?(n/1000).toFixed(1)+'k':n);
  ['#ghStars','#ghStars2','#ghStars3'].forEach(function(id){var el=$(id);if(el)el.textContent=s});
}

/* ========== GitHub 同步：统计 5 分钟、稳定版元数据 6 小时；失败保留成功缓存 ========== */
var CACHE_KEY='mdr2-cache-v2',STATS_TTL=5*60*1000,RELEASE_TTL=6*3600*1000;
var API_ROOT='https://api.github.com/repos/'+REPO;
var syncing=false,syncFailed=false,lastAttempt=0,syncTimer=null;
function validCount(n){return typeof n==='number'&&Number.isSafeInteger(n)&&n>=0}
function validTime(n){return typeof n==='number'&&n>0&&n<=Date.now()}
function validRelease(r){
  return r&&typeof r.tag==='string'&&r.tag.length>0&&r.tag.length<=100&&
    typeof r.publishedAt==='string'&&Number.isFinite(Date.parse(r.publishedAt))&&Array.isArray(r.assets);
}
function dateLabel(value){
  var d=new Date(value);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function renderLive(){
  if(!LIVE)return;
  if(!counted&&statsInView())showCounts();
  ['stars','dls'].forEach(function(k){
    if(!validCount(LIVE[k]))return;
    if(k==='stars')paintStars(LIVE[k]);
    if(counted)countUp($('[data-count="'+k+'"]'),LIVE[k],false);
  });
  var r=LIVE.release;
  if(validRelease(r)){
    var date=dateLabel(r.publishedAt),en=langNow==='en';
    $$('[data-ver]').forEach(function(el){el.textContent=r.tag});
    var badge=$('[data-i18n="hero.badge"]');
    if(badge)badge.textContent=r.tag+(en?' stable · ':' 正式版 · ')+date+(en?' · actively maintained':' · 活跃维护中');
    var desc=$('[data-i18n-html="dl.desc"]');
    if(desc)desc.textContent=en?'Current stable release '+r.tag+' ('+date+'). Download counts are checked every 5 minutes.':'当前稳定版本 '+r.tag+'（'+date+'）。下载量每 5 分钟检查更新。';
    document.documentElement.style.setProperty('--lbl-new',JSON.stringify(r.tag+' · '));
    ['zip','exe'].forEach(function(kind){
      var asset=r.assets.find(function(a){
        return a&&typeof a.name==='string'&&a.name.toLowerCase().endsWith('.'+kind)&&
          validCount(a.size)&&typeof a.url==='string'&&a.url.indexOf('https://github.com/'+REPO+'/releases/download/')===0;
      });
      var size=$('[data-asset-size="'+kind+'"]'),link=$('[data-download="'+kind+'"]');
      if(size)size.textContent='.'+kind.toUpperCase()+(asset?' · ≈ '+(asset.size/1000000).toFixed(1)+' MB':'');
      if(link)link.href=asset?asset.url:'https://github.com/'+REPO+'/releases/latest';
    });
    var ld=$('script[type="application/ld+json"]');
    if(ld){try{var j=JSON.parse(ld.textContent);j.softwareVersion=r.tag.replace(/^v/,'');ld.textContent=JSON.stringify(j)}catch(e){}}
  }
  var status=$('#syncStatus');
  if(status){
    var hasStats=validCount(LIVE.stars)&&validCount(LIVE.dls),at=Math.min(updated.stars,updated.dls);
    status.textContent=langNow==='en'?
      (syncFailed?'GitHub update unavailable; '+(hasStats?'showing saved counts.':'counts unavailable.')+' Retrying every 5 minutes.':
        hasStats?'GitHub · updated '+new Date(at).toLocaleString('en-US')+' · checked every 5 minutes':'Fetching GitHub data…'):
      (syncFailed?'GitHub 更新暂不可用；'+(hasStats?'显示上次成功数据。':'暂无法获取统计。')+'每 5 分钟重试。':
        hasStats?'GitHub · 更新于 '+new Date(at).toLocaleString('zh-CN')+' · 每 5 分钟检查':'正在获取 GitHub 数据…');
    status.setAttribute('aria-busy',String(syncing));
  }
}
function readCache(){
  try{
    var c=JSON.parse(localStorage.getItem(CACHE_KEY));
    if(!c||c.version!==2||!c.data||!c.updated)return;
    ['stars','dls','release'].forEach(function(k){
      if(validTime(c.updated[k])&&(k==='release'?validRelease(c.data[k]):validCount(c.data[k]))){
        LIVE[k]=c.data[k];updated[k]=c.updated[k];
      }
    });
  }catch(e){}
}
function saveCache(){
  try{localStorage.setItem(CACHE_KEY,JSON.stringify({version:2,data:LIVE,updated:updated}))}catch(e){}
}
async function github(path){
  var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},12000);
  try{
    var response=await fetch(API_ROOT+path,{signal:controller.signal,cache:'no-cache',headers:{Accept:'application/vnd.github+json'}});
    if(!response.ok)throw new Error('GitHub HTTP '+response.status);
    return {data:await response.json(),next:/<[^>]+>;\s*rel="next"/.test(response.headers.get('Link')||'')};
  }finally{clearTimeout(timer)}
}
async function totalDownloads(){
  var total=0,page=1,result;
  do{
    result=await github('/releases?per_page=100&page='+page++);
    if(!Array.isArray(result.data))throw new Error('Invalid releases');
    result.data.forEach(function(r){
      if(r.draft)return;
      if(!Array.isArray(r.assets))throw new Error('Invalid release assets');
      r.assets.forEach(function(a){
        if(!validCount(a.download_count))throw new Error('Invalid download count');
        total+=a.download_count;
      });
    });
  }while(result.next);
  if(!validCount(total))throw new Error('Invalid download total');
  return total;
}
async function latestRelease(){
  var r=(await github('/releases/latest')).data;
  if(r.draft||r.prerelease)throw new Error('Not a stable release');
  var release={tag:r.tag_name,publishedAt:r.published_at,assets:(r.assets||[]).map(function(a){
    return {name:a.name,size:a.size,url:a.browser_download_url};
  })};
  if(!validRelease(release))throw new Error('Invalid release metadata');
  return release;
}
function scheduleSync(delay){
  clearTimeout(syncTimer);syncTimer=setTimeout(sync,delay||STATS_TTL);
}
async function sync(){
  if(syncing)return;
  if(document.hidden){scheduleSync();return}
  if(Date.now()-lastAttempt<60000){scheduleSync(60000-(Date.now()-lastAttempt));return}
  var now=Date.now(),jobs=[];
  function refresh(key,ttl,fetchValue){
    if(updated[key]&&now-updated[key]<ttl)return;
    jobs.push(Promise.resolve().then(fetchValue).then(function(value){
      LIVE[key]=value;updated[key]=Date.now();saveCache();renderLive();
    }));
  }
  refresh('stars',STATS_TTL,async function(){
    var n=(await github('')).data.stargazers_count;
    if(!validCount(n))throw new Error('Invalid star count');
    return n;
  });
  refresh('dls',STATS_TTL,totalDownloads);
  refresh('release',RELEASE_TTL,latestRelease);
  if(!jobs.length){
    var due=Math.min(updated.stars+STATS_TTL,updated.dls+STATS_TTL,updated.release+RELEASE_TTL);
    scheduleSync(Math.max(1000,due-now));return;
  }
  syncing=true;lastAttempt=now;renderLive();
  var results=await Promise.allSettled(jobs);
  syncFailed=results.some(function(r){return r.status==='rejected'});
  syncing=false;renderLive();scheduleSync();
}
readCache();renderLive();sync();
addEventListener('focus',sync);
addEventListener('online',sync);
document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});

/* Animate only visible elements, at most 30 frames per second. */
function animateVisible(target,paint){
  if(!target)return;
  var visible=typeof IntersectionObserver!=='function',frame=null,last=0;
  function running(){return visible&&!document.hidden}
  function loop(ts){
    frame=null;if(!running())return;
    if(!last||ts-last>=1000/30){last=ts;paint(ts)}
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    if(running()){if(frame===null){last=0;frame=requestAnimationFrame(loop)}}
    else if(frame!==null){cancelAnimationFrame(frame);frame=null}
  }
  if(typeof IntersectionObserver==='function'){
    var observer=new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;sync()});
    observer.observe(target);
  }
  document.addEventListener('visibilitychange',sync);sync();
}
function syncPageVisibility(){document.documentElement.toggleAttribute('data-page-hidden',document.hidden)}
document.addEventListener('visibilitychange',syncPageVisibility);syncPageVisibility();

/* ========== 粒子网络 + 下载光束 ========== */
var cv=$('#net'),ctx=cv?cv.getContext('2d'):null;
if(ctx){
var DPR=Math.min(devicePixelRatio||1,2),W=0,H=0,pts=[],beams=[],mouse={x:-9e3,y:-9e3};
function sizeNet(){
  W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);
  var n=Math.min(84,Math.round(W*H/17000));
  pts=[];for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.34,vy:(Math.random()-.5)*.34,r:Math.random()*1.5+.7,c:Math.random()<.72?0:1});
}
function drawNet(){
  ctx.clearRect(0,0,W,H);
  for(var i=0;i<pts.length;i++){
    var p=pts[i];
    p.x+=p.vx;p.y+=p.vy;
    if(p.x<-20)p.x=W+20;if(p.x>W+20)p.x=-20;if(p.y<-20)p.y=H+20;if(p.y>H+20)p.y=-20;
    var dm=Math.hypot(p.x-mouse.x,p.y-mouse.y);
    if(dm<130){p.x+=(mouse.x-p.x)*.0022;p.y+=(mouse.y-p.y)*.0022}
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);
    ctx.fillStyle=p.c?'rgba(139,92,255,.55)':'rgba(255,70,85,.5)';ctx.fill();
  }
  for(var a=0;a<pts.length;a++){
    for(var b=a+1;b<pts.length;b++){
      var dx=pts[a].x-pts[b].x,dy=pts[a].y-pts[b].y,d2=dx*dx+dy*dy;
      if(d2<16900){
        ctx.strokeStyle='rgba(160,120,255,'+(0.14*(1-d2/16900))+')';
        ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.stroke();
      }
    }
    var mx=pts[a].x-mouse.x,my=pts[a].y-mouse.y,md2=mx*mx+my*my;
    if(md2<25600){
      ctx.strokeStyle='rgba(255,70,85,'+(0.20*(1-md2/25600))+')';
      ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke();
    }
  }
  /* 下载光束:偶发划过的“数据流星” */
  if(beams.length<4&&Math.random()<.008){
    var ang=(Math.random()<.5?-1:1)*(Math.PI/5)+(Math.random()-.5)*.3;
    beams.push({x:Math.random()*W,y:Math.random()*H*.8,a:ang,sp:11+Math.random()*8,life:1});
  }
  if(beams.length){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(var k=beams.length-1;k>=0;k--){
      var bm=beams[k];
      bm.x+=Math.cos(bm.a)*bm.sp;bm.y+=Math.sin(bm.a)*bm.sp;bm.life-=.014;
      if(bm.life<=0||bm.x<-140||bm.x>W+140||bm.y>H+140){beams.splice(k,1);continue}
      var tail=95*bm.life;
      var tx=bm.x-Math.cos(bm.a)*tail,ty=bm.y-Math.sin(bm.a)*tail;
      var g=ctx.createLinearGradient(bm.x,bm.y,tx,ty);
      g.addColorStop(0,'rgba(255,120,90,'+(0.85*bm.life)+')');
      g.addColorStop(.35,'rgba(255,70,85,'+(0.4*bm.life)+')');
      g.addColorStop(1,'rgba(255,70,85,0)');
      ctx.strokeStyle=g;ctx.lineWidth=2;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(bm.x,bm.y);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.beginPath();ctx.arc(bm.x,bm.y,2.1,0,6.2832);
      ctx.fillStyle='rgba(255,200,150,'+(0.9*bm.life)+')';ctx.fill();
    }
    ctx.restore();
  }
}
sizeNet();addEventListener('resize',sizeNet);
addEventListener('pointermove',function(e){mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
addEventListener('pointerleave',function(){mouse.x=-9e3;mouse.y=-9e3});
if(reduceMotion){drawNet()}else{
  animateVisible(cv,drawNet);
}
}

/* ========== 光标光晕(指针移动时启动，到位后停止) ========== */
var glowEl=$('#glow'),gx=innerWidth/2,gy=innerHeight/2,gtx=gx,gty=gy,glowOn=false;
if(glowEl&&finePointer&&!reduceMotion){
  var glowFrame=null;
  function paintGlow(){
    glowFrame=null;if(document.hidden)return;
    gx+=(gtx-gx)*.11;gy+=(gty-gy)*.11;
    glowEl.style.transform='translate('+gx.toFixed(1)+'px,'+gy.toFixed(1)+'px) translate(-50%,-50%)';
    if(Math.abs(gtx-gx)+Math.abs(gty-gy)>.2)glowFrame=requestAnimationFrame(paintGlow);
  }
  addEventListener('pointermove',function(e){gtx=e.clientX;gty=e.clientY;if(!glowOn){glowOn=true;glowEl.classList.add('on')}if(glowFrame===null&&!document.hidden)glowFrame=requestAnimationFrame(paintGlow)},{passive:true});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&glowFrame!==null){cancelAnimationFrame(glowFrame);glowFrame=null}});
}

/* ========== 仿真窗口:进度 / 速度 / 配额 / 3D 倾斜 ========== */
var spark=$('#spark'),sctx=spark?spark.getContext('2d'):null;
var SPARK_H=52,SPARK_W=0;
function fitSpark(){
  if(!spark)return;
  var dpr=Math.min(devicePixelRatio||1,2);
  SPARK_W=Math.max(120,Math.round(spark.clientWidth||320));
  spark.width=Math.round(SPARK_W*dpr);
  spark.height=Math.round(SPARK_H*dpr);
  if(sctx)sctx.setTransform(dpr,0,0,dpr,0,0);
}
var S=[3,4,3.6,5,4.2,6,5.5,7,6.4,8,7.2,9,8.4,10,9.1,11,10,12,11,13,12.2,14,13,15,14,16,15,17,16,18];
var rows=$$('.row').map(function(r){return{el:r,bar:$('[data-bar]',r),pct:$('[data-pct]',r),spd:$('[data-spd]',r),rate:parseFloat(r.getAttribute('data-rate')),base:parseFloat(r.getAttribute('data-base')),p:Math.random()*60}});
var quota=$('#quotaChip'),qTime=$('#quotaTime'),qIco=$('#quotaIco'),qLabelEl=$('#quotaLabel');
var qSec=287,qMode='wait';
function fmtQ(s){var m=Math.floor(s/60),ss=Math.floor(s%60);return (m<10?'0':'')+m+':'+(ss<10?'0':'')+ss}
function syncQuotaLabel(){
  if(!qLabelEl)return;
  var key=(qMode==='resume')?'quota.done':'quota.wait';
  qLabelEl.setAttribute('data-i18n',key);
  qLabelEl.textContent=t(key)||(key==='quota.done'?'已恢复，继续下载':'配额恢复倒计时');
}
function drawSpark(){
  if(!sctx)return;
  if(!SPARK_W)fitSpark();
  var w=SPARK_W||320,h=SPARK_H;
  sctx.clearRect(0,0,w,h);
  var mx=20;
  var grad=sctx.createLinearGradient(0,0,w,0);
  grad.addColorStop(0,'#ff4655');grad.addColorStop(1,'#ffc53d');
  sctx.beginPath();
  for(var i=0;i<S.length;i++){
    var x=i/(S.length-1)*w, y=h-4-(S[i]/(mx+6))*(h-10);
    i?sctx.lineTo(x,y):sctx.moveTo(x,y);
  }
  sctx.strokeStyle=grad;sctx.lineWidth=2;sctx.lineJoin='round';sctx.stroke();
  sctx.lineTo(w,h);sctx.lineTo(0,h);sctx.closePath();
  var fg=sctx.createLinearGradient(0,0,0,h);
  fg.addColorStop(0,'rgba(255,70,85,.22)');fg.addColorStop(1,'rgba(255,70,85,0)');
  sctx.fillStyle=fg;sctx.fill();
  var li=S.length-1,ly=h-4-(S[li]/(mx+6))*(h-10);
  sctx.beginPath();sctx.arc(w-2,ly,3,0,6.2832);sctx.fillStyle='#ffc53d';sctx.fill();
}
function miniGraph(){
  var c=$('#miniGraph');if(!c)return;var g2=c.getContext('2d');if(!g2)return;
  var w=0,h=72,phase=0;
  function fit(){
    var dpr=Math.min(devicePixelRatio||1,2);
    w=Math.max(120,Math.round(c.clientWidth||320));
    c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
    g2.setTransform(dpr,0,0,dpr,0,0);
  }
  fit();
  function draw(){
    g2.clearRect(0,0,w,h);phase+=reduceMotion?0:.05;
    for(var k=0;k<3;k++){
      g2.beginPath();
      for(var x=0;x<=w;x+=4){
        var y=h/2+Math.sin(x*.021+phase+k*1.9)*(10+k*7)*Math.sin(phase*.6+k)*.9+Math.sin(x*.05-phase*1.3+k*3)*4;
        x?g2.lineTo(x,y):g2.moveTo(x,y);
      }
      g2.strokeStyle=k===0?'rgba(255,70,85,.9)':k===1?'rgba(255,138,61,.55)':'rgba(139,92,255,.4)';
      g2.lineWidth=k===0?2:1.3;g2.stroke();
    }
  }
  addEventListener('resize',function(){fit();if(reduceMotion)draw()});
  if(reduceMotion){draw()}else{
    animateVisible(c,draw);
  }
}
function tick(ts){
  var dt=Math.min((ts-(tick.last||ts))/1000,.05);tick.last=ts;
  var total=0;
  rows.forEach(function(r){
    if(!reduceMotion){
      r.p+=r.rate*dt*7;
      if(r.p>=100){r.p=Math.random()*6}
    }else{r.p=66+r.rate*5}
    var pc=r.p;
    if(r.bar)r.bar.style.width=pc+'%';
    if(r.pct)r.pct.textContent=Math.round(pc)+'%';
    var jit=1+Math.sin(ts/470+r.rate*9)*.06+(Math.random()-.5)*.015;
    var s=r.base*jit*(0.8+pc/250);
    if(r.spd)r.spd.textContent=s.toFixed(1)+' MB/s';
    total+=s;
  });
  var tt=$$('[data-total]');
  if(tt.length){var tv=total.toFixed(1)+' MB/s';tt.forEach(function(el){el.textContent=tv})}
  if(sctx){
    if(!reduceMotion){
      spark.t=(spark.t||0)+dt;
      if(spark.t>.09){spark.t=0;S.push(Math.max(2,Math.min(19,total/2.1)));S.shift();drawSpark()}
    }
  }
  if(quota){
    qSec-=dt;
    if(qMode==='wait'){
      if(qSec<=0){qMode='resume';quota.classList.add('resume');qIco.textContent='🚀';qSec=4;syncQuotaLabel();}
    }else{
      if(qSec<=0){qMode='wait';quota.classList.remove('resume');qIco.textContent='⏳';qSec=287;syncQuotaLabel();}
    }
    if(qTime)qTime.textContent=qMode==='wait'?fmtQ(Math.max(qSec,0)):'';
  }
}
if(!reduceMotion){animateVisible($(".mock-col"),tick)}else{
  rows.forEach(function(r){if(r.bar)r.bar.style.width='66%';if(r.pct)r.pct.textContent='66%';if(r.spd)r.spd.textContent=r.base.toFixed(1)+' MB/s'});
  if(qTime)qTime.textContent=fmtQ(179);drawSpark();
}
miniGraph();

/* 3D 倾斜 + 玻璃反光 */
var mock=$('.mock'),mockCol=$('.mock-col');
if(mock&&mockCol&&finePointer&&!reduceMotion){
  mockCol.addEventListener('pointermove',function(e){
    var r=mock.getBoundingClientRect();
    var px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    mock.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg');
    mock.style.setProperty('--rx',((.5-py)*6.5).toFixed(2)+'deg');
    mock.style.setProperty('--gx',(px*100).toFixed(1)+'%');
    mock.style.setProperty('--gy',(py*100).toFixed(1)+'%');
  },{passive:true});
  mockCol.addEventListener('pointerleave',function(){
    mock.style.setProperty('--ry','0deg');mock.style.setProperty('--rx','0deg');
  });
}

/* ========== 磁吸按钮 ========== */
if(finePointer&&!reduceMotion){
  $$('.btn').forEach(function(b){
    b.addEventListener('pointermove',function(e){
      var r=b.getBoundingClientRect();
      var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      b.style.setProperty('--bx',(dx*.14).toFixed(1)+'px');
      b.style.setProperty('--by',(dy*.22).toFixed(1)+'px');
    },{passive:true});
    b.addEventListener('pointerleave',function(){b.style.removeProperty('--bx');b.style.removeProperty('--by')});
  });
}

/* ========== Bento 聚光灯 ========== */
if(finePointer)$$('.cell').forEach(function(c){
  c.addEventListener('pointermove',function(e){
    var b=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-b.left)+'px');
    c.style.setProperty('--my',(e.clientY-b.top)+'px');
  },{passive:true});
});

/* ========== 工作台 2.6 演示(两步添加 / 文件树 / 搜索 / 定时) ========== */
var wbWin=$('.wb-win'),wbPanelTitle=$('#wbPanelTitle'),wbView='add';
var WB_TITLE={zh:{add:'粘贴 MEGA 链接',pick:'选择文件',sched:'定时下载',drive:'我的云盘',subs:'云盘订阅',pub:'公开分享订阅'},en:{add:'Paste MEGA links',pick:'Pick files',sched:'Scheduled downloads',drive:'My drive',subs:'Cloud subscriptions',pub:'Public share subscriptions'}};
if(wbPanelTitle)wbPanelTitle.removeAttribute('data-i18n');
function wbSyncPanelTitle(){
  if(!wbPanelTitle)return;
  var l=(langNow==='en')?'en':'zh';
  wbPanelTitle.textContent=WB_TITLE[l][wbView]||'';
}
function wbShowView(v){
  wbView=v;
  $$('.wb-view').forEach(function(el){el.classList.toggle('on',el.getAttribute('data-view')===v)});
  if(wbWin){
    wbWin.setAttribute('data-step',v==='pick'?'2':'1');
    var dots=$$('.wb-steps i');
    if(dots[0])dots[0].classList.add('on');
    if(dots[1])dots[1].classList.toggle('on',v==='pick');
  }
  wbSyncPanelTitle();
}
function wbSetMode(mode){
  if(!wbWin)return;
  wbWin.setAttribute('data-mode',mode);
  $$('.wb-tab').forEach(function(b){
    var on=b.getAttribute('data-wb-mode')===mode;
    b.classList.toggle('is-on',on);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;
    if(on)wbWin.setAttribute('aria-labelledby',b.id);
  });
  if(mode==='flow')wbShowView('add');
  else if(mode==='tree')wbShowView('pick');
  else if(mode==='schedule')wbShowView('sched');
  else if(mode==='drive')wbShowView('drive');
  else if(mode==='subs')wbShowView('subs');
  else if(mode==='pub')wbShowView('pub');
  else if(mode==='search'){
    var inp=$('#wbSearch');
    if(inp){wbFilterTasks();try{inp.focus({preventScroll:true})}catch(e){inp.focus()}}
  }
  if(mode==='list')wbPanelTitle&&(wbPanelTitle.textContent='');
}
var wbTabs=$$('.wb-tab');
wbTabs.forEach(function(b,index){
  b.id='wb-tab-'+b.getAttribute('data-wb-mode');b.setAttribute('aria-controls','wbDemo');b.tabIndex=index===0?0:-1;
  b.addEventListener('click',function(){wbSetMode(b.getAttribute('data-wb-mode'))});
  b.addEventListener('keydown',function(e){
    var next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(index+1)%wbTabs.length;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(index+wbTabs.length-1)%wbTabs.length;
    else if(e.key==='Home')next=0;else if(e.key==='End')next=wbTabs.length-1;else return;
    e.preventDefault();wbSetMode(wbTabs[next].getAttribute('data-wb-mode'));wbTabs[next].focus();
  });
});
$('#wbNext')&&$('#wbNext').addEventListener('click',function(){wbShowView('pick')});
/* 云盘演示:点行(或空格 / 回车)切换勾选并同步计数 */
var wbDrive=$('.wb-dlist');
function wbDriveCount(){
  var n=$$('.wb-ditem.on',wbDrive||document).length;
  $$('[data-drive-count]').forEach(function(el){el.textContent=String(n)});
}
function wbDriveToggle(row){
  if(!row)return;
  var on=row.classList.toggle('on');
  row.setAttribute('aria-checked',on?'true':'false');
  var box=$('.cbx',row);if(box)box.textContent=on?'✓':'';
  wbDriveCount();
}
if(wbDrive){
  wbDrive.addEventListener('click',function(e){
    wbDriveToggle(e.target.closest?e.target.closest('.wb-ditem'):null);
  });
  wbDrive.addEventListener('keydown',function(e){
    if(e.key!==' '&&e.key!=='Enter')return;
    var row=e.target.closest?e.target.closest('.wb-ditem'):null;
    if(!row)return;
    e.preventDefault();wbDriveToggle(row);
  });
  wbDriveCount();
}
$('#wbDriveAdd')&&$('#wbDriveAdd').addEventListener('click',function(){
  var el=$('#wbToast'),n=$$('.wb-ditem.on',wbDrive||document).length;
  if(!el)return;
  el.textContent=(langNow==='en'?'Queued from drive':'已从云盘加入队列')+' · '+n+' '+(langNow==='en'?'files':'个文件');
  el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2600);
});
/* 云盘订阅演示:扩展名筛选 / 入队方式 / 检查新增 */
var wbSubs=$('#wbSubs'),wbSubsList=$('#wbSubsList'),wbSubsCheck=$('#wbSubsCheck');
$$('.wb-exts [data-ext]').forEach(function(chip){
  chip.addEventListener('click',function(){chip.classList.toggle('on')});
});
var wbSubMode=$('#wbSubMode');
if(wbSubMode){
  $$('i',wbSubMode).forEach(function(opt){
    opt.addEventListener('click',function(){
      $$('i',wbSubMode).forEach(function(o){o.classList.toggle('on',o===opt)});
    });
  });
}
if(wbSubsCheck&&wbSubs){
  var subsChecked=false;
  wbSubsCheck.addEventListener('click',function(){
    if(wbSubs.classList.contains('is-scanning'))return;
    wbSubs.classList.add('is-scanning');
    wbSubsCheck.disabled=true;
    setTimeout(function(){
      wbSubs.classList.remove('is-scanning');
      wbSubsCheck.disabled=false;
      if(!subsChecked){
        subsChecked=true;
        var row=document.createElement('div');
        row.className='wb-subitem fresh';
        row.innerHTML='<span class="stag new">'+(langNow==='en'?'new':'新增')+'</span><span class="dn">2026-11-assets.7z</span><span class="dp">'+
          (langNow==='en'?'My drive / archive':'我的云盘 / 归档')+'</span><span class="st ok">'+
          (langNow==='en'?'queued':'已入队')+'</span>';
        wbSubsList.insertBefore(row,wbSubsList.firstChild);
        $$('[data-subs-new]').forEach(function(el){el.textContent=String(parseInt(el.textContent,10)+1)});
      }
      var el=$('#wbToast');
      if(el){
        el.textContent=langNow==='en'?'Check finished · 1 new file queued':'检查完成 · 新增 1 个文件已入队';
        el.classList.add('on');
        clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2600);
      }
    },950);
  });
}
/* 公开分享订阅演示:补齐范围 / 下载身份 / 订阅 */
var wbPubScope=$('#wbPubScope'),wbPubId=$('#wbPubId'),wbPubBtn=$('#wbPubBtn');
function wbPubAdd(){
  var backfill=wbPubScope&&$$('i',wbPubScope)[1]&&$$('i',wbPubScope)[1].classList.contains('on');
  $$('[data-pub-add]').forEach(function(el){el.textContent=backfill?'39':'0'});
}
if(wbPubScope){
  $$('i',wbPubScope).forEach(function(opt){
    opt.addEventListener('click',function(){
      $$('i',wbPubScope).forEach(function(o){o.classList.toggle('on',o===opt)});
      wbPubAdd();
    });
  });
  wbPubAdd();
}
if(wbPubId){
  $$('i',wbPubId).forEach(function(opt){
    opt.addEventListener('click',function(){$$('i',wbPubId).forEach(function(o){o.classList.toggle('on',o===opt)})});
  });
}
if(wbPubBtn){
  wbPubBtn.addEventListener('click',function(){
    if(wbPubBtn.classList.contains('is-done'))return;
    wbPubBtn.classList.add('is-done');
    var add=parseInt(($('[data-pub-add]')||{}).textContent,10)||0;
    var el=$('#wbToast');
    if(!el)return;
    el.textContent=(langNow==='en'?'Subscribed · daily 02:00 check':'已订阅 · 每日 02:00 检查')+
      (add>0?' · '+add+(langNow==='en'?' files queued':' 个文件加入队列'):'');
    el.classList.add('on');
    clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2800);
  });
}
/* 能力卡:订阅范围与身份的轻量切换 */
$$('.pm-opts').forEach(function(box){
  $$('i',box).forEach(function(opt){opt.addEventListener('click',function(){$$('i',box).forEach(function(o){o.classList.toggle('on',o===opt)})})});
});
$$('.pm-ids').forEach(function(box){
  $$('i',box).forEach(function(opt){opt.addEventListener('click',function(){$$('i',box).forEach(function(o){o.classList.toggle('on',o===opt)})})});
});
$('#wbPanelClose')&&$('#wbPanelClose').addEventListener('click',function(){wbSetMode('list')});
$('#wbPanelClose')&&$('#wbPanelClose').addEventListener('keydown',function(e){
  if(e.key==='Enter'||e.key===' '){e.preventDefault();wbSetMode('list')}
});

/* 文件树:三态勾选 + 统计 */
var wbTree=$('#wbTree');
function wbCb(row){return $('.cb',row)}
function wbSetCb(row,state){
  var cb=wbCb(row);if(!cb)return;
  cb.classList.toggle('on',state==='on');
  cb.classList.toggle('part',state==='part');
  cb.checked=state==='on';
  cb.indeterminate=state==='part';
}
function wbKids(dir){
  var out=[],n=dir.nextElementSibling;
  while(n&&!(n.classList&&n.classList.contains('dir'))){
    if(n.classList&&n.classList.contains('file'))out.push(n);
    n=n.nextElementSibling;
  }
  return out;
}
function wbVisible(row){return !row.classList.contains('hide')}
function wbFormatSize(v){return (Math.round(v*100)/100).toFixed(2).replace(/\.?0+$/,'')+' GB'}
function wbRefreshTree(){
  if(!wbTree)return;
  $$('.tr.dir',wbTree).forEach(function(dir){
    var kids=wbKids(dir),on=0;
    kids.forEach(function(k){var c=wbCb(k);if(c&&c.classList.contains('on'))on++});
    wbSetCb(dir,on===0?'off':(on===kids.length?'on':'part'));
  });
  var count=0,size=0;
  $$('.tr.file',wbTree).forEach(function(f){
    var c=wbCb(f);
    if(c&&c.classList.contains('on')){count++;size+=parseFloat(f.getAttribute('data-size')||'0')}
  });
  var cEl=$('[data-pick-count]'),sEl=$('[data-pick-size]');
  if(cEl)cEl.textContent=String(count);
  if(sEl)sEl.textContent=wbFormatSize(size);
}
if(wbTree){
  wbTree.addEventListener('click',function(e){
    var row=e.target.closest?e.target.closest('.tr'):null;
    if(!row||e.target===wbCb(row))return;
    wbCb(row).click();
  });
  wbTree.addEventListener('change',function(e){
    var row=e.target.closest?e.target.closest('.tr'):null;
    if(!row||e.target!==wbCb(row))return;
    if(row.classList.contains('dir')){
      var kids=wbKids(row),checked=e.target.checked;
      kids.forEach(function(k){wbSetCb(k,checked?'on':'off')});
    }else{
      wbSetCb(row,e.target.checked?'on':'off');
    }
    wbRefreshTree();
  });
  var treeSearch=$('#wbTreeSearch');
  treeSearch&&treeSearch.addEventListener('input',function(){
    var q=this.value.trim().toLowerCase(),files=$$('.tr.file',wbTree),visible=0;
    files.forEach(function(f){
      var dir=f.previousElementSibling;
      while(dir&&!dir.classList.contains('dir'))dir=dir.previousElementSibling;
      var name=$('.tx',f),parent=dir&&$('.tx',dir);
      var path=(parent?parent.textContent+'/':'')+(name?name.textContent:'');
      var hit=!q||path.toLowerCase().indexOf(q.replace(/\\/g,'/'))>-1;
      f.classList.toggle('hide',!hit);if(hit)visible++;
    });
    $$('.tr.dir',wbTree).forEach(function(dir){
      var kids=wbKids(dir),any=kids.some(wbVisible),self=!q||dir.textContent.toLowerCase().indexOf(q)>-1;
      if(q&&self&&!any){kids.forEach(function(k){k.classList.remove('hide')});visible+=kids.length}
      dir.classList.toggle('hide',q&&!self&&!any);
    });
    wbTree.classList.toggle('empty',Boolean(q)&&visible===0);
  });
  wbRefreshTree();
}
wbShowView('add');
$('#wbConfirm')&&$('#wbConfirm').addEventListener('click',function(){
  var n=$$('.tr.file',wbTree||document).filter(function(f){
    var c=wbCb(f);return c&&c.classList.contains('on');
  }).length;
  var el=$('#wbToast');if(!el)return;
  el.textContent=(langNow==='en'?'Added to queue':'已加入下载队列')+' · '+n+' '+(langNow==='en'?'files':'个文件');
  el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2600);
});

/* 任务搜索 */
var wbSearchInput=$('#wbSearch');
function wbFilterTasks(){
  if(!wbSearchInput)return;
  var q=wbSearchInput.value.trim().toLowerCase(),rows=$$('.wb-row'),shown=0;
  rows.forEach(function(r){
    var hay=((r.getAttribute('data-name')||'')+' '+r.textContent).toLowerCase();
    var hit=!q||hay.indexOf(q)>-1;
    r.classList.toggle('hide',!hit);if(hit)shown++;
  });
  var list=$('#wbList');
  if(list)list.classList.toggle('empty',shown===0);
}
if(wbSearchInput){
  wbSearchInput.addEventListener('input',wbFilterTasks);
  wbSearchInput.addEventListener('keydown',function(e){
    if(e.key==='Escape'){this.value='';wbFilterTasks();this.blur()}
  });
}

/* 截图槽位:逐张验证并跟随网站主题,缺少当前主题时使用另一张 */
var shotStates;
function syncShots(){
  if(!shotStates)return;
  var theme=document.documentElement.getAttribute('data-theme')==='light'?1:0,shown=0;
  shotStates.forEach(function(s){
    var src=s.loaded[theme]?s.urls[theme]:(s.loaded[1-theme]?s.urls[1-theme]:null);
    s.fig.hidden=!src;
    if(src){
      if(s.img.getAttribute('src')!==src)s.img.setAttribute('src',src);
      var link=$('a',s.fig);if(link)link.setAttribute('href',src);
      shown++;
    }
  });
  var host=$('[data-shots]');if(host)host.hidden=shown===0;
  var note=$('[data-shots-note]');if(note)note.hidden=shown===0;
}
(function(){
  var host=$('[data-shots]'),figs=$$('.shot',host||document);
  if(!host||!figs.length)return;
  shotStates=[];
  figs.forEach(function(fig){
    var state={fig:fig,img:$('img',fig),urls:(fig.getAttribute('data-shot')||'').split(',').map(function(s){return s.trim()}),loaded:[false,false]};
    if(!state.img)return;
    shotStates.push(state);
    state.urls.slice(0,2).forEach(function(url,i){
      if(!url)return;
      var probe=new Image();
      probe.onload=function(){state.loaded[i]=true;syncShots()};
      probe.onerror=function(){state.loaded[i]=false;syncShots()};
      probe.src=url;
    });
  });
  syncShots();
})();

/* ========== FAQ 手风琴 ========== */
$$('.faq-item').forEach(function(it,i){
  var q=$('.faq-q',it),a=$('.faq-a',it);
  if(a){a.id='faq-a-'+(i+1);a.setAttribute('role','region');q.setAttribute('aria-controls',a.id)}
  q.setAttribute('aria-expanded','false');
  q.addEventListener('click',function(){
    var open=it.classList.contains('open');
    $$('.faq-item.open').forEach(function(o){o.classList.remove('open');$('.faq-q',o).setAttribute('aria-expanded','false')});
    if(!open){it.classList.add('open');q.setAttribute('aria-expanded','true')}
  });
});

/* ========== 启动 ========== */
applyLang(langNow);
fitSpark();
drawSpark();
onScroll();
addEventListener('resize',function(){fitSpark();drawSpark()});
/* 幕布掀开后再播一次解码(仅中文首屏;英文下 forceText 会把中文快照写回去) */
if(!reduceMotion)setTimeout(function(){
  var el=$('.hero h1 .grad-text');
  if(el)scramble(el,langNow==='zh'?(el.getAttribute('data-orig')||undefined):undefined);
},680);
})();
