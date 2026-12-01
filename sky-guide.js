(function (root) {
  const radians = Math.PI / 180;
  const wrap = degrees => (degrees % 360 + 360) % 360;

  function horizontalPosition(ra, dec, latitude, longitude, date) {
    const days = date.getTime() / 86400000 - 10957.5;
    const sidereal = wrap(280.46061837 + 360.98564736629 * days + longitude);
    const hourAngle = (sidereal - ra) * radians;
    const declination = dec * radians;
    const lat = latitude * radians;
    const east = -Math.cos(declination) * Math.sin(hourAngle);
    const north = Math.sin(declination) * Math.cos(lat) -
      Math.cos(declination) * Math.cos(hourAngle) * Math.sin(lat);
    const up = Math.sin(declination) * Math.sin(lat) +
      Math.cos(declination) * Math.cos(hourAngle) * Math.cos(lat);
    return {
      elevation: Math.atan2(up, Math.hypot(east, north)) / radians,
      azimuth: wrap(Math.atan2(east, north) / radians)
    };
  }

  function nasaSearch(query) {
    const url = new URL('https://images-api.nasa.gov/search');
    url.search = new URLSearchParams({q:query, media_type:'image', page_size:'4'});
    return url;
  }

  if (typeof module === 'object') {
    module.exports = { horizontalPosition, nasaSearch };
    return;
  }

  const get = id => document.getElementById(id);
  const catalog = root.celestialCatalog;
  const coordinates = get('catalog-coordinates');
  const rows = get('catalog-rows');
  const catalogStatus = get('catalog-status');
  const directions = ['N','NE','L','SE','S','SO','O','NO'];
  let observer;

  root.celestialSky = {
    get observer() { return observer; },
    position(star, date) {
      return observer && horizontalPosition(star[2], star[3], ...observer, date);
    },
    requestLocation() { get('catalog-gps').click(); }
  };

  function showStars() {
    const filter = get('catalog-filter').value.trim().toLocaleLowerCase('pt-BR');
    const now = new Date();
    const table = catalog.filter(([name, constellation]) =>
      (name + ' ' + constellation).toLocaleLowerCase('pt-BR').includes(filter));
    const fragment = document.createDocumentFragment();
    let count = 0;
    for (const [name, constellation, ra, dec, magnitude] of table) {
      const position = observer && horizontalPosition(ra, dec, ...observer, now);
      if (position && position.elevation < 0) continue;
      const row = document.createElement('tr');
      const bearing = position ? directions[Math.round(position.azimuth / 45) % 8] + ' · ' +
        Math.round(position.azimuth) + '° / ' + Math.round(position.elevation) + '°' : '—';
      for (const value of [name, constellation, magnitude.toFixed(1), bearing]) {
        row.insertCell().textContent = value;
      }
      const action = row.insertCell();
      if (position) {
        const guide = document.createElement('button');
        guide.type = 'button';
        guide.textContent = 'Encontrar';
        guide.setAttribute('aria-label', 'Encontrar ' + name);
        guide.onclick = () => {
          root.dispatchEvent(new CustomEvent('celestial-reference-star', {detail:{name,bearing,star:[name,constellation,ra,dec,magnitude]}}));
          get('star-reference').scrollIntoView({block:'center'});
          get('mark-star').focus({preventScroll:true});
        };
        action.appendChild(guide);
      }
      fragment.appendChild(row);
      count++;
    }
    rows.replaceChildren(fragment);
    catalogStatus.textContent = observer
      ? count + ' acima do horizonte às ' + now.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'}) +
        '. Azimute a partir do norte verdadeiro, seguido da altura.'
      : count + ' estrelas. Informe a localização para calcular a direção.';
  }

  coordinates.onsubmit = event => {
    event.preventDefault();
    observer = [get('catalog-lat').valueAsNumber, get('catalog-lon').valueAsNumber];
    try { localStorage.setItem('celestial-observer', JSON.stringify(observer)); } catch {}
    showStars();
    root.dispatchEvent(new Event('celestial-location-change'));
  };
  get('catalog-clear').onclick = () => {
    observer = undefined;
    coordinates.reset();
    try { localStorage.removeItem('celestial-observer'); } catch {}
    showStars();
    root.dispatchEvent(new Event('celestial-location-change'));
  };
  get('catalog-gps').onclick = () => {
    if (!navigator.geolocation) {
      catalogStatus.textContent = 'Informe latitude e longitude para localizar as estrelas.';
      root.dispatchEvent(new Event('celestial-location-error'));
      return;
    }
    catalogStatus.textContent = 'Buscando a localização…';
    navigator.geolocation.getCurrentPosition(({coords}) => {
      get('catalog-lat').value = coords.latitude.toFixed(4);
      get('catalog-lon').value = coords.longitude.toFixed(4);
      coordinates.requestSubmit();
    }, () => {
      catalogStatus.textContent = 'Localização indisponível. Digite latitude e longitude.';
      root.dispatchEvent(new Event('celestial-location-error'));
    }, {timeout:10000, maximumAge:60000});
  };
  get('catalog-filter').oninput = showStars;
  get('guide').addEventListener('toggle', showStars);
  try {
    const saved = JSON.parse(localStorage.getItem('celestial-observer'));
    if (Array.isArray(saved) && saved.length === 2 && saved.every(Number.isFinite)) {
      observer = saved;
      get('catalog-lat').value = saved[0];
      get('catalog-lon').value = saved[1];
    }
  } catch {}
  showStars();

  get('nasa-search').onsubmit = async event => {
    event.preventDefault();
    const status = get('nasa-status');
    const results = get('nasa-results');
    const button = get('nasa-button');
    const query = get('nasa-target').value;
    button.disabled = true;
    results.replaceChildren();
    status.textContent = 'Buscando na NASA…';
    try {
      const response = await fetch(nasaSearch(query), {signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw new Error('NASA API');
      const payload = await response.json();
      const items = payload.collection.items.slice(0, 4);
      for (const item of items) {
        const entry = item.data?.[0];
        if (!entry?.nasa_id || !entry.title) continue;
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = entry.title;
        link.href = 'https://images.nasa.gov/details/' + encodeURIComponent(entry.nasa_id);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        li.appendChild(link);
        results.appendChild(li);
      }
      status.textContent = results.children.length ? '' : 'Nenhuma imagem encontrada.';
    } catch {
      status.textContent = 'A biblioteca da NASA está indisponível. Tente com uma conexão ativa.';
    } finally {
      button.disabled = false;
    }
  };
})(globalThis);
