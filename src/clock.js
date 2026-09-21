(() => {
  const time = document.querySelector('#local-time');
  const place = document.querySelector('#local-place');
  const control = document.querySelector('.location-control');
  const source = document.querySelector('#location-source');
  const status = document.querySelector('#location-status');
  const connect = document.querySelector('#connect-location');
  const disconnect = document.querySelector('#disconnect-location');
  if (!time || !place || !control) return;

  const consentKey = 'portfolio-location-consent';
  let watchId = null;
  let request = null;
  let generation = 0;
  let city = null;
  let locationZone = null;
  let formatter = null;
  let formattedZone = null;
  let lastLookup = 0;
  let lastPosition = null;
  let tick = null;

  function hasConsent() {
    try { return sessionStorage.getItem(consentKey) === 'yes'; } catch { return false; }
  }
  function saveConsent(enabled) {
    try {
      if (enabled) sessionStorage.setItem(consentKey, 'yes');
      else sessionStorage.removeItem(consentKey);
    } catch { /* Location still works for this page when storage is unavailable. */ }
  }
  function validZone(zone) {
    if (typeof zone !== 'string' || !zone) return null;
    try { new Intl.DateTimeFormat('en', { timeZone: zone }).format(); return zone; }
    catch { return null; }
  }
  function deviceZone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  }
  function zonePlace(zone) {
    return zone.includes('/') && !zone.startsWith('Etc/') ? zone.split('/').at(-1).replaceAll('_', ' ') : zone;
  }
  function updateClock() {
    const zone = locationZone || deviceZone();
    if (zone !== formattedZone) {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone, day: '2-digit', month: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      });
      formattedZone = zone;
    }
    const now = new Date();
    const parts = formatter.formatToParts(now);
    const value = type => parts.find(part => part.type === type)?.value || '';
    time.textContent = `${value('day')}.${value('month')}, ${value('hour')}:${value('minute')}:${value('second')}`;
    time.dateTime = now.toISOString();
    time.setAttribute('aria-label', `${zone} 현재 시간`);
    place.textContent = city || zonePlace(zone);
    place.title = city ? '현재 위치 · 클릭하여 위치 설정' : `기기 시간대 기준 (${zone}) · 클릭하여 현재 위치 연결`;
    source.textContent = city
      ? (locationZone ? `현재 위치 · ${zone}` : `현재 위치 · 시간은 기기 설정 (${zone}) 기준`)
      : `기기 시간대 (${zone}) 기준입니다. 실제 도시는 위치 연결 후 표시됩니다.`;
  }
  function scheduleClock() {
    clearTimeout(tick);
    updateClock();
    if (!document.hidden) tick = setTimeout(scheduleClock, 1000 - (Date.now() % 1000));
  }
  function clearTracking() {
    generation++;
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    watchId = null;
    request?.abort();
    request = null;
    city = null;
    locationZone = null;
    lastLookup = 0;
    lastPosition = null;
    disconnect.hidden = true;
    connect.disabled = false;
    connect.textContent = '현재 위치 연결';
    updateClock();
  }
  function fail(message, revoke = false) {
    clearTracking();
    if (revoke) saveConsent(false);
    status.textContent = message;
  }
  async function updatePosition(position, currentGeneration) {
    if (currentGeneration !== generation || document.hidden) return;
    const { latitude, longitude } = position.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      fail('위치를 확인하지 못했습니다. 기기 시간대로 표시합니다.');
      return;
    }
    const now = Date.now();
    // At most one lookup per minute; recheck after movement or 15 minutes.
    const moved = !lastPosition || Math.hypot(latitude-lastPosition.latitude, longitude-lastPosition.longitude) >= .01;
    if (request || (lastLookup && (now-lastLookup < 60_000 || (!moved && now-lastLookup < 900_000)))) return;
    lastLookup = now;
    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      // Called only with consent and fresh browser-provided coordinates.
      const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
      url.search = new URLSearchParams({ latitude, longitude, localityLanguage: 'en' }).toString();
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Location lookup unavailable');
      const result = await response.json();
      if (currentGeneration !== generation) return;
      const name = [result.city, result.locality, result.principalSubdivision, result.countryName]
        .find(value => typeof value === 'string' && value.trim());
      if (!name) throw new Error('No location label');
      city = name.trim();
      const entries = Array.isArray(result.localityInfo?.informative) ? result.localityInfo.informative : [];
      locationZone = validZone(result.timezone?.ianaTimeId) || entries
        .map(entry => validZone(entry.name)).find(Boolean) || null;
      lastPosition = { latitude, longitude };
      connect.disabled = false;
      connect.textContent = '위치 다시 확인';
      status.textContent = '위치 연결됨 · 이동 시 자동 갱신합니다.';
      updateClock();
    } catch {
      if (currentGeneration === generation) fail('도시 정보를 가져오지 못했습니다. 기기 시간대로 표시합니다. 다시 연결할 수 있습니다.');
    } finally {
      clearTimeout(timeout);
      if (request === controller) request = null;
    }
  }
  function startTracking() {
    clearTracking();
    if (!window.isSecureContext || !navigator.geolocation) {
      fail('이 브라우저에서는 위치 연결을 사용할 수 없습니다. HTTPS 또는 localhost에서 다시 시도해 주세요.', true);
      return;
    }
    saveConsent(true);
    const currentGeneration = generation;
    connect.disabled = true;
    connect.textContent = '위치 확인 중…';
    disconnect.hidden = false;
    status.textContent = '브라우저의 위치 권한을 허용해 주세요.';
    try {
      watchId = navigator.geolocation.watchPosition(
        position => updatePosition(position, currentGeneration),
        error => {
          if (currentGeneration !== generation) return;
          const messages = {
            1: '위치 권한이 허용되지 않았습니다. 기기 시간대로 표시합니다.',
            2: '현재 위치를 확인할 수 없습니다. 기기 시간대로 표시합니다.',
            3: '위치 확인 시간이 초과됐습니다. 기기 시간대로 표시합니다.',
          };
          fail(messages[error.code] || messages[2], error.code === 1);
        },
        { enableHighAccuracy: false, timeout: 15_000, maximumAge: 0 },
      );
    } catch { fail('위치 연결을 시작하지 못했습니다. 기기 시간대로 표시합니다.', true); }
  }

  connect.addEventListener('click', startTracking);
  disconnect.addEventListener('click', () => {
    saveConsent(false);
    clearTracking();
    status.textContent = '위치 연결을 해제했습니다. 기기 시간대로 표시합니다.';
  });
  control.addEventListener('keydown', event => {
    if (event.key === 'Escape') { control.open = false; place.focus(); }
  });
  document.addEventListener('click', event => {
    if (!control.contains(event.target)) control.open = false;
  });
  document.addEventListener('visibilitychange', () => {
    scheduleClock();
    if (document.hidden) clearTracking();
    else if (hasConsent()) startTracking();
  });
  window.addEventListener('pagehide', () => { clearTimeout(tick); clearTracking(); });
  window.addEventListener('pageshow', event => {
    scheduleClock();
    if (event.persisted && hasConsent()) startTracking();
  });
  scheduleClock();
  if (hasConsent() && !document.hidden) startTracking();
})();
