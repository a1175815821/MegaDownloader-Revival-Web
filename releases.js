(() => {
  'use strict';

  const repo = 'a1175815821/MegaDownloader-Revival';
  const api = 'https://api.github.com/repos/' + repo;
  const releases = 'https://github.com/' + repo + '/releases';
  const cacheKey = 'github.v3';
  const curated = document.querySelector('#history .tag b').textContent.trim();
  const filenames = { exe: 'MegaDownloader.exe', zip: 'MegaDownloader-Revival-win-x86.zip', checksums: 'SHA256SUMS.txt' };
  const minute = 60_000;

  async function request(path) {
    const response = await fetch(api + path, { signal: AbortSignal.timeout(12_000) });
    if (!response.ok) {
      const error = new Error('GitHub HTTP ' + response.status);
      if (response.status === 403 || response.status === 429) {
        const reset = Number(response.headers.get('X-RateLimit-Reset')) * 1000;
        const delay = Number(response.headers.get('Retry-After')) * 1000;
        error.retryAt = Math.max(reset || 0, Date.now() + (delay || minute));
      }
      throw error;
    }
    return response;
  }

  function count(value) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid GitHub count');
    return value;
  }

  async function stars() {
    const project = await (await request('')).json();
    return count(project.stargazers_count);
  }

  async function downloads() {
    let total = 0;
    for (let page = 1; ; page++) {
      const response = await request('/releases?per_page=100&page=' + page);
      for (const release of await response.json()) {
        if (release.draft) continue;
        for (const file of release.assets) total += count(file.download_count);
      }
      if (!/rel="next"/.test(response.headers.get('Link'))) return total;
    }
  }

  function directLink(format) {
    return { url: releases + '/latest/download/' + filenames[format], size: null };
  }

  function packageInfo(files, format) {
    const file = files.find((item) => item.name.toLowerCase() === filenames[format].toLowerCase());
    return file ? { url: file.browser_download_url, size: file.size } : null;
  }

  async function latest() {
    const data = await (await request('/releases/latest')).json();
    if (
      !data.tag_name ||
      data.draft ||
      data.prerelease ||
      !Number.isFinite(Date.parse(data.published_at))
    ) {
      throw new Error('Expected a published stable release');
    }
    return {
      version: 'v' + data.tag_name.replace(/^v/i, ''),
      published: data.published_at,
      exe: packageInfo(data.assets, 'exe'),
      zip: packageInfo(data.assets, 'zip'),
      checksums: packageInfo(data.assets, 'checksums'),
    };
  }

  const sources = [
    ['release', latest, 360 * minute],
    ['stars', stars, 5 * minute],
    ['downloads', downloads, 5 * minute],
  ];

  window.watchReleases = function (callback) {
    let cache = {};
    try {
      cache = JSON.parse(preferences.read(cacheKey)) || {};
    } catch {
      // Rebuild an incomplete cache with the next successful response.
    }
    // A website release should refresh older metadata even inside the six-hour cache.
    if (cache.release?.curated !== curated) delete cache.release;
    let timer,
      busy = false;
    const retries = new Map();
    const due = ([key, , ttl]) => (cache[key]?.time ?? 0) + ttl;
    const nextCheck = (source) => Math.max(due(source), retries.get(source[0]) ?? 0);
    function notify(status) {
      const release = cache.release?.value;
      callback({
        version: release?.version ?? null,
        published: release?.published ?? null,
        exe: release ? release.exe : directLink('exe'),
        zip: release ? release.zip : directLink('zip'),
        checksums: release ? release.checksums : directLink('checksums'),
        stars: cache.stars?.value ?? null,
        downloads: cache.downloads?.value ?? null,
        status,
      });
    }
    const stale = () => sources.some((source) => due(source) <= Date.now());
    async function refresh() {
      clearTimeout(timer);
      if (busy || document.hidden) return;
      const pending = sources.filter((source) => nextCheck(source) <= Date.now());
      if (pending.length) {
        busy = true;
        await Promise.all(
          pending.map(async ([key, load]) => {
            try {
              const value = await load();
              cache[key] = { value, time: Date.now() };
              if (key === 'release') cache[key].curated = curated;
              retries.delete(key);
              preferences.write(cacheKey, JSON.stringify(cache));
            } catch (error) {
              retries.set(key, Math.max(Date.now() + minute, error.retryAt || 0));
            }
            notify(stale() ? 'loading' : 'ready');
          }),
        );
        busy = false;
        notify(stale() ? 'stale' : 'ready');
      }
      if (document.hidden) return;
      const delay = Math.min(...sources.map(nextCheck)) - Date.now();
      timer = setTimeout(refresh, Math.max(1000, delay));
    }
    notify(stale() ? (Object.keys(cache).length ? 'stale' : 'loading') : 'ready');
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', () => {
      retries.clear();
      refresh();
    });
    refresh();
  };
})();
