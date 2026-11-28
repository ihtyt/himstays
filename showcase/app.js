/* HimStays showcase – front-end only. All data lives in the browser (localStorage). */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const GST = 0.12;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ymd = s => s.split('-').map(Number);
  const today = () => iso(new Date());
  const addDays = (s, n) => { const [y, m, d] = ymd(s); return iso(new Date(y, m - 1, d + n)); };
  const nightsBetween = (a, b) => { const p = s => { const [y, m, d] = ymd(s); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
  const fmtDate = s => { const [y, m, d] = ymd(s); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s));
  const qs = o => { const p = new URLSearchParams(); Object.entries(o).forEach(([k, v]) => { if (v !== '' && v != null) p.set(k, v); }); const s = p.toString(); return s ? '?' + s : ''; };
  const initial = n => (String(n || '?').trim()[0] || '?').toUpperCase();

  /* ---------- state (localStorage with in-memory fallback) ---------- */
  const KEY = 'himstays.showcase.v1';
  const defaults = () => ({ user: null, wishlist: [], bookings: [], reviews: {}, hosted: [], taxes: false, feedback: [] });
  const load = () => {
    try { const raw = localStorage.getItem(KEY); const s = Object.assign(defaults(), raw ? JSON.parse(raw) : {}); return s; }
    catch { return defaults(); }
  };
  let state = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } };

  /* ---------- data ---------- */
  const REGIONS = ['Manali', 'Shimla', 'Dharamshala', 'Kasol', 'Kinnaur', 'Jibhi & Tirthan', 'Bir'];
  const CATS = ['Trending', 'Great Views', 'Cabins', 'Treehouses', 'Lakes & Rivers', 'Snow', 'Family', 'Heritage'];
  const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=70`;
  const AM = {
    a: ['Mountain view', 'Wi-Fi', 'Hot water', 'Bonfire', 'Home-cooked meals', 'Heater'],
    b: ['Forest view', 'Hot water', 'Breakfast included', 'Trekking guide', 'Parking', 'Balcony'],
    c: ['Lake access', 'Kitchen', 'Bonfire', 'Heater', 'Parking', 'Pets welcome'],
    d: ['Valley view', 'Wi-Fi', 'Garden', 'Kitchen', 'Heater', 'Home-cooked meals'],
    e: ['Deck with valley view', 'Hot water', 'Guided village walk', 'Traditional dining', 'Parking', 'Heater'],
  };
  const SEED = [
    { id: 'snowline-retreat', title: 'Snowline Retreat', place: 'Old Manali, Manali', region: 'Manali', price: 3200, guests: 4, beds: 2, alt: 2050, cats: ['Trending', 'Great Views', 'Snow'], host: 'Tenzin Dorje', img: 'photo-1587381420270-3e1a5b9e6904', am: AM.a, desc: 'A warm log cabin below the snowline, with the high peaks right outside the door. Wake up to snow on the summit, spend the evening around a crackling bonfire and walk to the café lane in ten minutes.' },
    { id: 'deodar-treehouse', title: 'Deodar Treehouse', place: 'Tirthan Valley, Kullu', region: 'Jibhi & Tirthan', price: 2800, guests: 2, beds: 1, alt: 1600, cats: ['Trending', 'Treehouses'], host: 'Meera Thakur', img: 'photo-1521401830884-6c03c1c87ebb', am: AM.b, desc: 'Sleep among the deodars in a round treehouse pod above the Tirthan river. Falling water for a lullaby, birdsong for an alarm, and a breakfast basket hoisted up each morning.' },
    { id: 'prashar-lake-cabin', title: 'Prashar Lake Lodge', place: 'Prashar Lake, Mandi', region: 'Jibhi & Tirthan', price: 3600, guests: 4, beds: 2, alt: 2730, cats: ['Great Views', 'Lakes & Rivers', 'Cabins'], host: 'Rohit Sharma', img: 'photo-1470165301023-58dab8118cc9', am: AM.c, desc: 'A green-roofed lodge on the shore of a still mountain lake, backed by pines and rock. Meadows, a pagoda temple and endless sky, perfect for a slow, screen-free weekend.' },
    { id: 'pine-ridge-chalet', title: 'Pine Ridge Chalet', place: 'Kufri, Shimla', region: 'Shimla', price: 5400, guests: 6, beds: 3, alt: 2510, cats: ['Snow', 'Family'], host: 'Anjali Verma', img: 'photo-1618140052121-39fc6db33972', am: AM.a, desc: 'A spacious timber chalet ringed by pines, minutes from Kufri\'s snow point. Three bedrooms, a big shared kitchen and a sun deck made for families and small groups.' },
    { id: 'apple-orchard-cottage', title: 'Apple Orchard Cottage', place: 'Kotgarh, Shimla', region: 'Shimla', price: 2400, guests: 4, beds: 2, alt: 1900, cats: ['Family', 'Cabins'], host: 'Sunil Negi', img: 'photo-1586375300773-8384e3e4916f', am: AM.d, desc: 'A cottage at the end of a leafy garden path inside a working apple orchard. Pick fruit in season, share a home-cooked Himachali thali with your hosts and watch the valley light change by the hour.' },
    { id: 'parvati-view-cabin', title: 'Parvati Valley Cabin', place: 'Kasol, Kullu', region: 'Kasol', price: 3000, guests: 3, beds: 2, alt: 1640, cats: ['Trending', 'Cabins', 'Great Views', 'Lakes & Rivers'], host: 'Karan Chauhan', img: 'photo-1464822759023-fed622ff2c3b', am: AM.c, desc: 'A cosy cabin with a front-row seat to the Parvati valley. Trailheads to Kheerganga start nearby and the village café scene is a pleasant stroll away.' },
    { id: 'kalpa-timber-lodge', title: 'Kalpa Timber Lodge', place: 'Kalpa, Kinnaur', region: 'Kinnaur', price: 7800, guests: 6, beds: 3, alt: 2960, cats: ['Heritage', 'Great Views'], host: 'Thakur Devi Singh', img: 'photo-1566073771259-6a8506099945', am: AM.e, desc: 'A Kinnauri-style wood-and-stone lodge facing Kinnaur Kailash, run by the family that has lived here for generations. Expect siddu for dinner, stories by the fire and a sunrise that turns the peak gold.' },
    { id: 'cedar-lodge', title: 'Cedar Lakeside Lodge', place: 'McLeod Ganj, Dharamshala', region: 'Dharamshala', price: 3900, guests: 4, beds: 2, alt: 2082, cats: ['Trending', 'Lakes & Rivers', 'Cabins'], host: 'Dolma Lhamo', img: 'photo-1439066615861-d1af74d74000', am: AM.b, desc: 'A quiet lodge beside a still forest lake, a short drive from the Dalai Lama Temple. Prayer flags, pine forest and the Triund trail close by.' },
    { id: 'bir-skyview-glamp', title: 'Bir Skyview Glamping', place: 'Bir, Kangra', region: 'Bir', price: 2600, guests: 2, beds: 1, alt: 1525, cats: ['Great Views'], host: 'Vikram Rana', img: 'photo-1504280390367-361c6d9f38f4', am: AM.b, desc: 'A roomy canvas tent with the flaps open to the forest and the hills, a short walk from the paragliding landing site. Quiet, leafy and perfect for two.' },
    { id: 'jibhi-lakeside-tents', title: 'Jibhi Lakeside Camp', place: 'Jibhi, Kullu', region: 'Jibhi & Tirthan', price: 3400, guests: 4, beds: 2, alt: 1550, cats: ['Lakes & Rivers', 'Family'], host: 'Neha Kaushal', img: 'photo-1602391833977-358a52198938', am: AM.c, desc: 'Comfortable tents pitched on a lake shore with pines and peaks all around. Mornings are for waterfalls and afternoons for a book by the water.' },
    { id: 'narkanda-summit-retreat', title: 'Narkanda Summit Retreat', place: 'Narkanda, Shimla', region: 'Shimla', price: 6200, guests: 6, beds: 3, alt: 2708, cats: ['Snow', 'Family', 'Great Views'], host: 'Gopal Dutt', img: 'photo-1493246507139-91e8fad9978e', am: AM.a, desc: 'A ski-season favourite with a fireplace lounge and open views of the snow ranges at golden hour. Easy road access from Shimla, even in winter.' },
    { id: 'hillside-pool-villa', title: 'Hillside Pool Villa', place: 'Mashobra, Shimla', region: 'Shimla', price: 6800, guests: 8, beds: 4, alt: 2150, cats: ['Family', 'Great Views'], host: 'Mrs. Kapoor', img: 'photo-1602343168117-bb8ffe3e2e9f', am: AM.d, desc: 'A modern four-bedroom villa with a heated pool, a sunlit veranda and a library. Wonderfully quiet at night, yet a short drive from the Ridge and Mall Road.' },
  ].map(l => ({ ...l, photo: U(l.img) }));

  const POOL = [
    { n: 'Aarav S.', r: 5, d: 'Oct 2026', t: 'Woke up to snow on the peaks and chai on the porch. The host was incredibly warm.' },
    { n: 'Priya M.', r: 5, d: 'Sep 2026', t: 'Spotless, quiet and exactly like the photos. The home-cooked dinner was the highlight.' },
    { n: 'Rohan K.', r: 4, d: 'Aug 2026', t: 'Beautiful location. The last stretch of road is rough, but worth every bump.' },
    { n: 'Sara T.', r: 5, d: 'Jul 2026', t: 'Perfect for a digital detox. Hot water, great bonfire, zero stress.' },
    { n: 'Kabir D.', r: 4, d: 'Jun 2026', t: 'Cosy rooms and lovely views. Wi-Fi is patchy, which honestly felt like a feature.' },
    { n: 'Ishita G.', r: 5, d: 'May 2026', t: 'Our kids loved it. Safe, spacious, and the staff arranged a short trek for us.' },
    { n: 'Dev P.', r: 4, d: 'Apr 2026', t: 'Great value for the location. Would happily book again in winter.' },
    { n: 'Meghna R.', r: 5, d: 'Mar 2026', t: 'Stunning sunsets and the kindest hosts. Felt like staying with family.' },
  ];

  const ACT = {
    'Manali': [['Sunrise at Solang Valley', 'Adventure', 'm'], ['Hadimba Temple & cedar walk', 'Culture', 'm'], ['Jogini Falls trek', 'Nature', 'm'], ['Old Manali café crawl', 'Food', 'a'], ['Paragliding over Solang', 'Adventure', 'a'], ['Beas riverside picnic', 'Nature', 'a'], ['Mall Road & Tibetan momos', 'Food', 'e'], ['Soak at Vashisht hot springs', 'Relaxation', 'e'], ['Bonfire & stargazing', 'Relaxation', 'e']],
    'Shimla': [['Jakhu Temple sunrise hike', 'Nature', 'm'], ['Chadwick Falls forest walk', 'Nature', 'm'], ['Tara Devi forest trail', 'Adventure', 'm'], ['Christ Church & The Ridge walk', 'Culture', 'a'], ['Viceregal Lodge tour', 'Culture', 'a'], ['Kufri horse ride & snow point', 'Adventure', 'a'], ['Sunset coffee on Mall Road', 'Food', 'e'], ['Himachali dham at a local kitchen', 'Food', 'e'], ['Slow evening at your stay', 'Relaxation', 'e']],
    'Dharamshala': [['Triund trek (first stretch)', 'Adventure', 'm'], ['Namgyal Monastery visit', 'Culture', 'm'], ['Cricket stadium views', 'Nature', 'm'], ['Dalai Lama Temple walk', 'Culture', 'a'], ['Tibetan kitchen lunch', 'Food', 'a'], ['Bhagsu waterfall', 'Nature', 'a'], ['Momo & thukpa dinner', 'Food', 'e'], ['Yoga & meditation session', 'Relaxation', 'e'], ['Sunset at Naddi village', 'Relaxation', 'e']],
    'Kasol': [['Kheerganga trek', 'Adventure', 'm'], ['Manikaran Sahib gurdwara', 'Culture', 'm'], ['Malana village visit', 'Culture', 'm'], ['Parvati river picnic', 'Nature', 'a'], ['Tosh village walk', 'Nature', 'a'], ['Café brunch by the river', 'Food', 'a'], ['Riverside bonfire', 'Relaxation', 'e'], ['Fresh trout dinner', 'Food', 'e'], ['Hammock & book hour', 'Relaxation', 'e']],
    'Kinnaur': [['Kalpa sunrise on Kinnaur Kailash', 'Nature', 'm'], ['Chitkul last-village drive', 'Adventure', 'm'], ['Kalpa monastery & Narayan Nagini temple', 'Culture', 'm'], ['Roghi village walk', 'Nature', 'a'], ['Apple orchard tour', 'Food', 'a'], ['Baspa river rafting', 'Adventure', 'a'], ['Local siddu dinner', 'Food', 'e'], ['Stargazing from the fort', 'Relaxation', 'e'], ['Fireside stories with your hosts', 'Culture', 'e']],
    'Jibhi & Tirthan': [['Jalori Pass drive', 'Adventure', 'm'], ['Serolsar Lake trek', 'Nature', 'm'], ['Great Himalayan National Park trail', 'Adventure', 'm'], ['Trout fishing on the Tirthan', 'Adventure', 'a'], ['Jibhi waterfall walk', 'Nature', 'a'], ['Chehni Kothi tower visit', 'Culture', 'a'], ['Home-cooked Himachali thali', 'Food', 'e'], ['Riverside reading & chai', 'Relaxation', 'e'], ['Bonfire & folk songs', 'Culture', 'e']],
    'Bir': [['Paragliding at Billing', 'Adventure', 'm'], ['Sherabling monastery', 'Culture', 'm'], ['Yoga at your stay', 'Relaxation', 'm'], ['Tea estate walk', 'Nature', 'a'], ['Pottery workshop', 'Culture', 'a'], ['Organic café lunch', 'Food', 'a'], ['Sunset at Chogyal', 'Relaxation', 'e'], ['Bonfire & momos', 'Food', 'e'], ['Rajgundha village stroll', 'Nature', 'e']],
  };
  const FALLBACK = { m: 'Slow morning & breakfast at your stay', a: 'Wander the nearest village at your own pace', e: 'Chai and views from the balcony' };
  const INTERESTS = ['Adventure', 'Nature', 'Culture', 'Food', 'Relaxation'];

  /* ---------- derived data ---------- */
  const allListings = () => [...state.hosted, ...SEED];
  const findListing = id => allListings().find(l => l.id === id);
  const seedReviews = l => {
    const i = SEED.findIndex(s => s.id === l.id);
    if (i < 0) return [];
    return [0, 1, 2].map(k => POOL[(i * 3 + k) % POOL.length]);
  };
  const reviewsFor = l => [...(state.reviews[l.id] || []), ...seedReviews(l)];
  const ratingOf = l => {
    const r = reviewsFor(l);
    if (!r.length) return { avg: 'New', n: 0 };
    return { avg: (r.reduce((a, x) => a + x.r, 0) / r.length).toFixed(1), n: r.length };
  };
  const nightly = l => state.taxes ? l.price * (1 + GST) : l.price;

  /* ---------- ui primitives ---------- */
  function toast(msg, type = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  let modalCleanup = null;
  function openModal(html, opts = {}) {
    closeModal();
    const root = $('#modal-root');
    root.innerHTML = `<div class="overlay" data-action="overlay"><div class="modal ${opts.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'Dialog')}"><button class="x" data-action="close" aria-label="Close">✕</button>${html}</div></div>`;
    modalCleanup = opts.onClose || null;
    document.body.classList.add('noscroll');
    const f = root.querySelector('input:not([type=hidden]), button.btn');
    if (f && !opts.noFocus) f.focus();
  }
  function closeModal() {
    const root = $('#modal-root');
    if (!root.firstChild) return;
    if (voice && voice.btn && root.contains(voice.btn)) cancelVoice();   // mic inside this dialog
    root.innerHTML = '';
    document.body.classList.remove('noscroll');
    const c = modalCleanup; modalCleanup = null;
    if (c) c();
  }

  function imgTag(l, cls = 'photo') {
    if (!l.photo) return `<div class="fallback" role="img" aria-label="${esc(l.title)}">⛰</div>`;
    return `<img class="${cls}" src="${esc(l.photo)}" alt="${esc(l.title)}" loading="lazy">`;
  }
  // Broken photo (offline / blocked) -> graceful illustrated fallback. 'error' doesn't bubble, so capture.
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.classList.contains('photo')) {
      const d = document.createElement('div');
      d.className = 'fallback'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', t.alt || ''); d.textContent = '⛰';
      t.replaceWith(d);
    }
  }, true);

  /* ---------- voice input (browser speech recognition) ---------- */
  // Resolved lazily so support is checked at render time. Chrome/Edge send audio to their
  // speech service for transcription; nothing is sent anywhere by this app itself.
  const getSR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  let voice = null;                                   // the one active recognition session

  const micBtn = (target, label, kind = '', big = false) =>
    `<button type="button" class="mic ${big ? 'big' : ''}" data-action="mic" data-target="${target}" data-kind="${kind}" aria-pressed="false" aria-label="${esc(label)}" title="${getSR() ? esc(label) : 'Voice input needs Chrome, Edge or Safari'}" ${getSR() ? '' : 'disabled'}>🎙</button>`;

  function resetMic(v) { if (v.btn) { v.btn.classList.remove('live'); v.btn.setAttribute('aria-pressed', 'false'); } clearTimeout(v.timer); }
  function finishVoice() { if (voice) { try { voice.rec.stop(); } catch { /* already stopped */ } } }   // lets onEnd run
  function cancelVoice() {                                                                          // silent abort
    if (!voice) return;
    const v = voice; voice = null; v.cancelled = true; resetMic(v);
    try { v.rec.abort(); } catch { /* ignore */ }
  }
  const VOICE_ERR = {
    'not-allowed': 'Microphone is blocked. Click the lock icon in the address bar, allow the microphone, then try again.',
    'service-not-allowed': 'Voice input is blocked in this browser.',
    'audio-capture': 'No microphone was found.',
    'network': 'Speech recognition needs an internet connection.',
    'no-speech': "I didn't hear anything. Tap the mic and try again.",
  };
  function startVoice({ btn, continuous = false, silenceMs = 2500, onText, onEnd }) {
    cancelVoice();
    const SR = getSR();
    if (!SR) { toast('Voice input needs Chrome, Edge or Safari. You can still type.', 'error'); return; }
    const rec = new SR();
    rec.lang = 'en-IN'; rec.interimResults = true; rec.continuous = continuous; rec.maxAlternatives = 1;
    const v = { rec, btn, final: '', err: null, ended: false, cancelled: false, timer: null };
    const arm = ms => { clearTimeout(v.timer); v.timer = setTimeout(() => { try { rec.stop(); } catch { /* ignore */ } }, ms); };
    voice = v;
    if (btn) { btn.classList.add('live'); btn.setAttribute('aria-pressed', 'true'); }
    arm(silenceMs + 5000);                                         // give the user time to start talking
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) v.final += r[0].transcript + ' '; else interim += r[0].transcript;
      }
      arm(silenceMs);                                              // auto-stop after a pause
      onText((v.final + interim).trim());
    };
    rec.onerror = e => {
      v.err = e.error;
      if (e.error === 'aborted') return;
      toast(VOICE_ERR[e.error] || `Voice input failed (${e.error}).`, 'error');
    };
    rec.onend = () => {
      if (v.ended) return; v.ended = true;
      if (v.cancelled) return;
      if (voice === v) voice = null;
      resetMic(v);
      onEnd(v.final.trim(), v.err);
    };
    try { rec.start(); } catch { voice = null; resetMic(v); toast('Could not start the microphone.', 'error'); }
  }

  /* ---------- turning speech into a trip request (runs locally, no AI service) ---------- */
  const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const MULT = { hundred: 100, thousand: 1000, lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000 };
  const isNumTok = t => t in NUMW || t in MULT;
  // "thirty five thousand" -> "35000", "two lakh fifty thousand" -> "250000"
  function wordsToDigits(s) {
    const toks = s.split(/\s+/), out = [];
    for (let i = 0; i < toks.length; i++) {
      const clean = toks[i].replace(/[.,!?;:]+$/, '');
      if (!isNumTok(clean)) { out.push(toks[i]); continue; }
      if (clean in MULT && /^\d+(\.\d+)?$/.test(out[out.length - 1] || '')) { out.push(toks[i]); continue; }   // "1.5 lakh": keep the unit word
      let total = 0, cur = 0, j = i;
      for (; j < toks.length; j++) {
        const t = toks[j].replace(/[.,!?;:]+$/, '');
        if (t === 'and' && j + 1 < toks.length && isNumTok(toks[j + 1].replace(/[.,!?;:]+$/, ''))) continue;
        if (!isNumTok(t)) break;
        if (t in NUMW) cur += NUMW[t];
        else if (t === 'hundred') cur = (cur || 1) * 100;
        else if (t === 'thousand') { total += (cur || 1) * 1000; cur = 0; }
        else { total += (cur || 1) * 100000; cur = 0; }
      }
      out.push(String(total + cur)); i = j - 1;
    }
    return out.join(' ');
  }
  const normalize = s => wordsToDigits(String(s).toLowerCase().replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/\s+/g, ' ').trim());

  const DEST_ALIAS = {
    'Manali': ['manali', 'solang', 'rohtang', 'naggar', 'atal tunnel'],
    'Shimla': ['shimla', 'simla', 'kufri', 'narkanda', 'mashobra', 'kotgarh', 'chail'],
    'Dharamshala': ['dharamshala', 'dharamsala', 'mcleod', 'mcleodganj', 'triund', 'palampur'],
    'Kasol': ['kasol', 'parvati', 'kheerganga', 'tosh', 'manikaran', 'malana'],
    'Kinnaur': ['kinnaur', 'kalpa', 'sangla', 'chitkul'],
    'Jibhi & Tirthan': ['jibhi', 'tirthan', 'jalori', 'shoja', 'gushaini', 'prashar'],
    'Bir': ['bir', 'billing'],
  };
  const INT_KEYS = {
    Adventure: /trek|hik(e|ing)|paraglid|raft|advent|thrill|camp|skiing|biking|zip/,
    Nature: /nature|waterfall|forest|scenic|scenery|views?\b|lake|river|valley|snow|stargaz/,
    Culture: /temple|monaster|cultur|heritage|histor|village|museum|spiritual|gurdwara/,
    Food: /\bfood|\beat|caf[eé]|momo|cuisine|restaurant|dham\b|dhaam|trout|foodie/,
    Relaxation: /relax|chill|peace|calm|quiet|\bspa\b|yoga|unwind|slow|meditat|detox/,
  };

  function findBudget(t) {
    const num = '(\\d+(?:\\.\\d+)?)', cur = '(?:₹|rs\\.?|rupees?|inr)', un = '(k|thousand|lakhs?|lacs?)';
    const mult = u => !u ? 1 : /^(k|thousand)$/.test(u) ? 1000 : 100000;
    const STRONG = /^(budget|spend|spending|afford|total|maximum|max|limit)/;
    const pats = [
      new RegExp(`(budget|spend|spending|afford|under|within|upto|up to|around|about|total|maximum|max|limit)\\D{0,25}?${cur}?\\s*${num}\\s*${un}?`, 'g'),
      new RegExp(`${cur}\\s*${num}\\s*${un}?`, 'g'),
      new RegExp(`${num}\\s*${un}\\b`, 'g'),
      new RegExp(`${num}\\s*${cur}`, 'g'),
      new RegExp(`${num}\\s*${un}?\\s*(?:${cur}\\s*)?(?:budget|in total|total|max)\\b`, 'g'),   // "30000 budget"
      new RegExp(`\\b(\\d{4,})\\b(?!\\s*(?:days?|nights?|people|persons?|m\\b|metres?|meters?|feet|ft))`, 'g'),
    ];
    pats.forEach((p, pi) => { p.pi = pi; });
    for (const p of pats) {
      for (const m of t.matchAll(p)) {
        const hasUnit = p.pi === 0 ? !!m[3] : p.pi === 5 ? false : !!m[2];
        const amount = p.pi === 0 ? m[2] : m[1];
        const v = parseFloat(amount) * mult(p.pi === 0 ? m[3] : p.pi === 5 ? '' : m[2]);
        const explicit = hasUnit || /₹|rs|rupee|inr/.test(m[0]);
        const strong = p.pi === 0 && STRONG.test(m[1]);
        if (!explicit && !strong && v < 1000) continue;     // "around 4 days" is not a budget
        if (p.pi === 5 && v < 2000) continue;               // a lone number must look like money
        if (v >= 500) {
          const after = t.slice(m.index + m[0].length, m.index + m[0].length + 20);
          return { v: Math.round(v), perDay: /^\s*(?:rupees?\s*)?(?:per|a|each)\s*day|^\s*(?:rupees?\s*)?daily/.test(after) };
        }
      }
    }
    return null;
  }

  function parseTripRequest(raw) {
    const t = normalize(raw);
    const r = { dest: null, days: null, people: null, budget: null, interests: [], notes: [] };

    let best = Infinity;                                   // destination: earliest mention wins
    for (const [d, words] of Object.entries(DEST_ALIAS)) for (const w of words) {
      const m = new RegExp(`\\b${w}\\b`).exec(t);
      if (m && m.index < best) { best = m.index; r.dest = d; }
    }

    let m;
    if ((m = t.match(/(\d+)[\s-]*(?:days?|din)\b/)) && !/per\s*$/.test(t.slice(0, m.index))) r.days = +m[1];
    else if ((m = t.match(/(\d+)[\s-]*nights?\b/))) r.days = +m[1] + 1;
    else if ((m = t.match(/(\d+)\s*weeks?\b/))) r.days = +m[1] * 7;
    else if (/long weekend/.test(t)) r.days = 3;
    else if (/weekend/.test(t)) r.days = 2;
    else if (/\b(a|1)\s*week\b|\bweek long\b|\bweeklong\b/.test(t)) r.days = 7;
    else if (/\bcouple of days\b/.test(t)) r.days = 2;

    if ((m = t.match(/with\s+(\d+)\s+(?:friends?|buddies|colleagues|cousins)/))) r.people = 1 + +m[1];
    else if ((m = t.match(/(?:family|group|party|team)\s+of\s+(\d+)/))) r.people = +m[1];
    else if ((m = t.match(/(\d+)\s*(?:people|persons?|travell?ers|adults|pax|guests|members|of us)\b/))) r.people = +m[1];
    else if ((m = t.match(/\b(?:we are|we're|there are)\s+(\d+)\b/))) r.people = +m[1];
    else if (/\b(solo|alone|myself|by myself|just me)\b/.test(t)) r.people = 1;
    else {
      const partner = /\b(wife|husband|partner|spouse|girlfriend|boyfriend|fianc[eé]e?|honeymoon|anniversary)\b/.test(t)
        || /\bcouple\b(?!\s+of\s+(?:days|nights))/.test(t) || /\b(?:me and my|with my) (?:friend|brother|sister|colleague|cousin)\b/.test(t);
      const kids = t.match(/(\d+)\s*(?:kids?|children|child|toddlers?)/);
      if (partner || kids) r.people = 1 + (partner ? 1 : 0) + (kids ? +kids[1] : 0);
    }

    const b = findBudget(t);
    if (b) {
      r.budget = b.v;
      if (b.perDay && r.days) { r.budget = b.v * r.days; r.notes.push(`Treated ${inr(b.v)} as a per-day budget (${inr(r.budget)} in total).`); }
    }
    r.interests = INTERESTS.filter(i => INT_KEYS[i].test(t));
    return r;
  }

  // "Hi, my name is akshay verma." -> "Akshay Verma"
  function cleanName(s) {
    let n = String(s).replace(/[.,!?]+/g, ' ').trim();
    n = n.replace(/^(?:hello|hi|hey|namaste)\s+/i, '')
      .replace(/^(?:my name is|my name's|my name|i am|i'm|im|this is|it is|it's|call me|name is)\s+/i, '')
      .replace(/\s+(?:please|thanks|thank you)$/i, '')
      .replace(/[^\p{L}\s'-]/gu, '').replace(/\s+/g, ' ').trim();
    n = n.split(' ').slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    return n.slice(0, 40);
  }
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  // Turn what we understood into the "system prompt" that drives plan generation.
  function buildSystemPrompt(say, f) {
    return [
      'You are the HimStays trip planner for Himachal Pradesh.',
      `Traveller request (verbatim): "${say}"`,
      'Constraints extracted from the request:',
      `- Destination: ${f.dest}`,
      `- Duration: ${f.days} day${f.days > 1 ? 's' : ''}${f.days > 1 ? ` (${f.days - 1} night${f.days > 2 ? 's' : ''})` : ''}`,
      `- Travellers: ${f.people}`,
      `- Total budget: ${inr(f.budget)}`,
      `- Interests: ${f.interests.join(', ')}`,
      'Rules: keep the total within budget; recommend one HimStays listing in the region that sleeps everyone;',
      'plan morning, afternoon and evening for each day; prefer the stated interests; never repeat an activity.',
    ].join('\n');
  }

  /* ---------- router ---------- */
  const app = $('#app');
  function parseHash() {
    const raw = location.hash.slice(1) || '/';
    const [path, q = ''] = raw.split('?');
    return { path, parts: path.split('/').filter(Boolean), params: new URLSearchParams(q) };
  }
  const curPath = () => parseHash().path;
  function go(p) { if (location.hash === '#' + p) route(); else location.hash = p; }

  let planRun = 0;
  function route() {
    closeModal();
    cancelVoice();                               // never keep listening after navigating
    planRun++;                                   // cancels any in-flight planner animation
    $('#nav').classList.remove('open');
    $('.burger').setAttribute('aria-expanded', 'false');
    $$('.menu.open').forEach(m => m.classList.remove('open'));
    const { parts, params } = parseHash();
    const [a, b] = parts;
    let nav = 'home';
    if (!a) viewHome(params);
    else if (a === 'listing' && b) { viewListing(b, params); nav = ''; }
    else if (a === 'bookings') { viewBookings(); nav = 'bookings'; }
    else if (a === 'wishlist') { viewWishlist(); nav = 'wishlist'; }
    else if (a === 'planner') { viewPlanner(params); nav = 'planner'; }
    else if (a === 'host') { viewHost(); nav = 'host'; }
    else { viewNotFound(); nav = ''; }
    $$('[data-nav]').forEach(el => el.classList.toggle('active', el.dataset.nav === nav));
    window.scrollTo(0, 0);
  }

  /* ---------- nav / auth ---------- */
  function renderFooter() {
    const hasVoice = !!getSR();
    $('#footer').innerHTML = `<div class="wrap foot">
      <div class="foot-brand">
        <span class="logo small"><span class="logo-mark">⛰</span>HimStays</span>
        <p>Handpicked mountain stays across Himachal Pradesh. Made with care in the hills.</p>
        <nav class="foot-links" aria-label="Footer"><a href="#/">Explore</a><a href="#/planner">AI Trip Planner</a><a href="#/bookings">Bookings</a><a href="#/wishlist">Wishlist</a><a href="#/host">Host a stay</a></nav>
      </div>
      <form class="foot-form" data-form="feedback" novalidate>
        <label class="foot-label" for="fb-text">What should we add next?</label>
        <div class="inrow"><textarea id="fb-text" name="msg" class="in" rows="2" maxlength="300" placeholder="Type, or tap the mic and just say it…"></textarea>${micBtn('#fb-text', 'Dictate your feedback')}</div>
        <div class="foot-act"><span class="small muted">${hasVoice ? 'Tap the mic to dictate. Chrome sends your speech to its speech service.' : 'Voice needs Chrome, Edge or Safari. Typing works everywhere.'}</span><button class="btn primary" type="submit">Send</button></div>
      </form>
    </div>
    <div class="wrap foot-copy">Front-end demo: everything you do is saved only in this browser.</div>`;
  }

  function renderNav() {
    const u = state.user;
    $('#nav-user').innerHTML = u
      ? `<span class="usermenu"><button class="avatar" data-action="user-menu" aria-label="Account menu">${esc(initial(u.name))}</button>
          <div class="menu" id="user-menu"><div class="who">Signed in as <b>${esc(u.name)}</b></div>
          <a href="#/bookings">My bookings</a><a href="#/wishlist">Wishlist</a><a href="#/host">My listings</a>
          <button data-action="logout">Log out</button></div></span>`
      : `<button class="btn primary" data-action="login">Log in</button>`;
    const c = $('#wish-count');
    c.textContent = state.wishlist.length;
    c.hidden = !state.wishlist.length;
  }

  function openAuth(next) {
    pendingNext = next || null;
    openModal(`<h2>Welcome to HimStays</h2>
      <p class="muted small">Demo mode: use any name and password. Nothing leaves your browser.</p>
      <form data-form="auth" style="margin-top:16px;display:grid;gap:12px" novalidate>
        <div class="f"><label for="auth-name">Your name</label>
          <div class="inrow"><input id="auth-name" name="name" autocomplete="name" placeholder="Type, or tap the mic and say it" maxlength="40" required>${micBtn('#auth-name', 'Say your name', 'name')}</div></div>
        <label class="f">Password<input id="auth-pw" name="pw" type="password" autocomplete="current-password" placeholder="At least 4 characters" required></label>
        <p class="small muted" style="margin-top:-4px">For your security, passwords are always typed, never spoken.</p>
        <div class="err" id="auth-err" role="alert"></div>
        <button class="btn primary block" type="submit">Continue</button>
        <button class="btn block" type="button" data-action="demo-guest">Continue as demo guest</button>
      </form>`, { label: 'Log in' });
  }
  let pendingNext = null;
  function signIn(name) {
    state.user = { name };
    save(); renderNav();
    const next = pendingNext; pendingNext = null;
    closeModal();
    toast(`Welcome, ${name}! 🏔`);
    if (next) next(); else if (!parseHash().parts.length) route();
  }
  const requireAuth = fn => { if (state.user) fn(); else openAuth(fn); };

  function gate(msg) {
    app.innerHTML = `<div class="wrap page"><div class="empty"><div class="big">🔐</div><h3>Please log in</h3><p class="muted">${esc(msg)}</p><button class="btn primary" data-action="login">Log in</button></div></div>`;
  }

  /* ---------- views ---------- */
  function cardHTML(l, carry = '') {
    const fav = state.wishlist.includes(l.id);
    const r = ratingOf(l);
    const href = `#/listing/${l.id}${carry}`;
    return `<article class="card">
      <a class="card-media" href="${href}" aria-label="${esc(l.title)}">${imgTag(l)}</a>
      <button class="heart ${fav ? 'on' : ''}" data-action="wish" data-id="${l.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from' : 'Add to'} wishlist: ${esc(l.title)}">♥</button>
      ${l.hosted ? '<span class="badge">Your listing</span>' : ''}
      <a class="card-body" href="${href}">
        <div class="row"><h3>${esc(l.title)}</h3><span class="rate">${r.n ? '★ ' + r.avg : '<span class="muted">New</span>'}</span></div>
        <p class="muted">${esc(l.place)}</p>
        <p class="price"><b>${inr(nightly(l))}</b> <span class="muted">/ night${state.taxes ? ' · incl. taxes' : ''}</span></p>
      </a></article>`;
  }

  function viewHome(p) {
    const q = (p.get('q') || '').trim();
    const cat = CATS.includes(p.get('cat')) ? p.get('cat') : '';
    const sort = ['low', 'high', 'rating'].includes(p.get('sort')) ? p.get('sort') : '';
    const guests = Math.min(12, Math.max(0, parseInt(p.get('guests'), 10) || 0));
    const inD = validDate(p.get('in')) ? p.get('in') : '';
    const outD = validDate(p.get('out')) && inD && p.get('out') > inD ? p.get('out') : '';
    const base = { q, cat, sort, guests: guests || '', in: inD, out: outD };

    let list = allListings().filter(l => {
      if (cat && !l.cats.includes(cat)) return false;
      if (guests && l.guests < guests) return false;
      if (q) {
        const hay = `${l.title} ${l.place} ${l.region} ${l.cats.join(' ')} ${l.desc}`.toLowerCase();
        if (!q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
      }
      return true;
    });
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => (parseFloat(ratingOf(b).avg) || 0) - (parseFloat(ratingOf(a).avg) || 0));

    const carry = qs({ in: inD, out: outD, guests: guests || '' });
    const name = state.user ? state.user.name : 'traveller';
    const upcoming = state.bookings.filter(b => b.out >= today()).sort((a, b) => a.in.localeCompare(b.in)).slice(0, 3);
    const places = [...new Set([...REGIONS, ...allListings().map(l => l.place)])];

    app.innerHTML = `
      <section class="hero"><div class="wrap">
        <span class="eyebrow">Namaste, ${esc(name)} 👋</span>
        <h1>Stay where the mountains find you.</h1>
        <p class="lead">Handpicked cabins, treehouses and heritage homes across Himachal Pradesh.</p>
        <form class="search" data-form="search" novalidate>
          <label class="f dest">Where<input name="q" list="places" placeholder="Manali, Kasol, Shimla…" value="${esc(q)}" autocomplete="off"></label>
          <label class="f">Check-in<input type="date" name="in" min="${today()}" value="${inD}"></label>
          <label class="f">Check-out<input type="date" name="out" min="${today()}" value="${outD}"></label>
          <label class="f">Guests<select name="guests"><option value="">Any</option>${[1, 2, 3, 4, 5, 6, 8].map(n => `<option value="${n}" ${n === guests ? 'selected' : ''}>${n}+</option>`).join('')}</select></label>
          <button class="btn primary" type="submit">Search</button>
        </form>
        <datalist id="places">${places.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      </div></section>
      <div class="wrap section">
        ${upcoming.length ? `<h2 style="font-size:22px;margin-bottom:10px">Your upcoming trips</h2><div class="trip-strip">${upcoming.map(b => `<a class="trip-mini" href="#/bookings"><div class="th">${imgTag({ photo: b.photo, title: b.title })}</div><div><b>${esc(b.title)}</b><div class="muted small">${fmtDate(b.in)} → ${fmtDate(b.out)}</div></div></a>`).join('')}</div><div style="height:22px"></div>` : ''}
        <div class="chips" role="tablist" aria-label="Categories">
          <a class="chip ${!cat ? 'on' : ''}" href="#/${qs({ ...base, cat: '' })}">All stays</a>
          ${CATS.map(c => `<a class="chip ${cat === c ? 'on' : ''}" href="#/${qs({ ...base, cat: c })}">${esc(c)}</a>`).join('')}
        </div>
        <div class="toolbar">
          <div><b>${list.length}</b> ${list.length === 1 ? 'stay' : 'stays'}${q ? ` for “${esc(q)}”` : ''}${cat ? ` · ${esc(cat)}` : ''}</div>
          <div class="right">
            <label class="switch"><input type="checkbox" data-action="tax" ${state.taxes ? 'checked' : ''}> Show price incl. taxes</label>
            <select class="in sm" data-change="sort" aria-label="Sort">
              <option value="">Featured</option>
              <option value="low" ${sort === 'low' ? 'selected' : ''}>Price: low to high</option>
              <option value="high" ${sort === 'high' ? 'selected' : ''}>Price: high to low</option>
              <option value="rating" ${sort === 'rating' ? 'selected' : ''}>Top rated</option>
            </select>
          </div>
        </div>
        ${list.length ? `<div class="grid">${list.map(l => cardHTML(l, carry)).join('')}</div>`
          : `<div class="empty"><div class="big">🏔</div><h3>No stays match that</h3><p class="muted">Try another destination, fewer guests or a different category.</p><a class="btn primary" href="#/">Clear filters</a></div>`}
      </div>`;
  }

  /* --- listing detail --- */
  let cur = null, pending = null;
  function viewListing(id, p) {
    const l = findListing(id);
    if (!l) return viewNotFound();
    cur = l;
    const t = today();
    let inD = validDate(p.get('in')) && p.get('in') >= t ? p.get('in') : addDays(t, 7);
    let outD = validDate(p.get('out')) && p.get('out') > inD ? p.get('out') : addDays(inD, 3);
    const gMax = l.guests;
    const g = Math.min(gMax, Math.max(1, parseInt(p.get('guests'), 10) || 2));
    const fav = state.wishlist.includes(l.id);
    const r = ratingOf(l);

    app.innerHTML = `<div class="wrap page">
      <a class="crumb" href="#/">← All stays</a>
      <div class="l-head">
        <div><h1>${esc(l.title)}</h1>
          <p class="l-meta"><span id="rating-line">${r.n ? `★ ${r.avg} · ${r.n} review${r.n > 1 ? 's' : ''}` : 'New listing'}</span> · ${esc(l.place)}</p></div>
        <button class="btn" data-action="wish" data-id="${l.id}" aria-pressed="${fav}"><span class="heart-ic" style="color:${fav ? 'var(--clay)' : '#b9b3a6'}">♥</span> <span class="wish-label">${fav ? 'Saved' : 'Save'}</span></button>
      </div>
      <div class="cover">${imgTag(l)}</div>
      <div class="l-grid">
        <div>
          <div class="facts"><span class="fact">👥 Up to ${l.guests} guests</span><span class="fact">🛏 ${l.beds} bedroom${l.beds > 1 ? 's' : ''}</span>${l.alt ? `<span class="fact">⛰ ${l.alt.toLocaleString('en-IN')} m altitude</span>` : ''}${l.cats[0] ? `<span class="fact">${esc(l.cats[0])}</span>` : ''}</div>
          <div class="host-row"><div class="avatar">${esc(initial(l.host))}</div><div><b>Hosted by ${esc(l.host)}</b><div class="muted small">Responds within an hour</div></div>
            <button class="btn" data-action="call" data-id="${l.id}">📹 Video call host</button></div>
          <p>${esc(l.desc)}</p>
          <div class="l-section"><h2>What this place offers</h2><div class="amen">${(l.am || ['Hot water', 'Home-cooked meals', 'Parking', 'Mountain view']).map(a => `<span>${esc(a)}</span>`).join('')}</div></div>
          <div class="l-section"><h2>Reviews</h2><div id="reviews"></div>
            <form class="rform" data-form="review" novalidate>
              <b>Share your stay</b>
              <div class="starpick" id="starpick" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-action="star" data-v="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}</div>
              <input type="hidden" name="rating" value="0">
              <label class="f">Your review<textarea name="text" maxlength="400" placeholder="What did you love about it?"></textarea></label>
              <div class="err" id="rev-err" role="alert"></div>
              <button class="btn primary" type="submit" style="justify-self:start">Post review</button>
            </form></div>
        </div>
        <aside class="book" aria-label="Booking">
          <div class="book-price"><b>${inr(l.price)}</b> <span class="muted">/ night</span></div>
          <div class="dates">
            <label class="f">Check-in<input type="date" id="b-in" data-quote min="${t}" value="${inD}"></label>
            <label class="f">Check-out<input type="date" id="b-out" data-quote min="${addDays(inD, 1)}" value="${outD}"></label>
          </div>
          <label class="f">Guests<select id="b-guests" data-quote>${Array.from({ length: gMax }, (_, i) => `<option value="${i + 1}" ${i + 1 === g ? 'selected' : ''}>${i + 1} guest${i ? 's' : ''}</option>`).join('')}</select></label>
          <div class="quote" id="quote"></div>
          <button class="btn primary block" id="reserve" data-action="reserve">Reserve</button>
          <p class="muted small center">You won't be charged yet</p>
        </aside>
      </div></div>`;
    renderReviews();
    updateQuote();
  }

  function renderReviews() {
    const box = $('#reviews'); if (!box || !cur) return;
    const rs = reviewsFor(cur);
    box.innerHTML = rs.length ? rs.map(r => `<div class="review"><div class="avatar">${esc(initial(r.n))}</div><div><b>${esc(r.n)}</b> <span class="stars" aria-label="${r.r} stars">${'★'.repeat(r.r)}${'☆'.repeat(5 - r.r)}</span> <span class="muted small">· ${esc(r.d)}</span><p style="margin-top:4px">${esc(r.t)}</p></div></div>`).join('')
      : '<p class="muted">No reviews yet. Be the first to share your stay.</p>';
    const line = $('#rating-line'); const r = ratingOf(cur);
    if (line) line.textContent = r.n ? `★ ${r.avg} · ${r.n} review${r.n > 1 ? 's' : ''}` : 'New listing';
  }

  function computeQuote() {
    const inEl = $('#b-in'), outEl = $('#b-out'), gEl = $('#b-guests');
    if (!inEl || !cur) return null;
    const i = inEl.value, o = outEl.value;
    if (!validDate(i) || !validDate(o)) return { ok: false, msg: 'Select your dates' };
    if (i < today()) return { ok: false, msg: 'Check-in can\'t be in the past' };
    const n = nightsBetween(i, o);
    if (n < 1) return { ok: false, msg: 'Check-out must be after check-in' };
    if (n > 30) return { ok: false, msg: 'Stays are limited to 30 nights' };
    const sub = cur.price * n, tax = sub * GST;
    return { ok: true, in: i, out: o, nights: n, guests: parseInt(gEl.value, 10) || 1, sub, tax, total: sub + tax };
  }
  function updateQuote() {
    const q = computeQuote(); const box = $('#quote'); const btn = $('#reserve');
    if (!box) return;
    if (!q.ok) { box.innerHTML = `<div class="err">${esc(q.msg)}</div>`; btn.disabled = true; return; }
    btn.disabled = false;
    box.innerHTML = `<div class="line"><span>${inr(cur.price)} × ${q.nights} night${q.nights > 1 ? 's' : ''}</span><span>${inr(q.sub)}</span></div>
      <div class="line"><span>Taxes (12% GST)</span><span>${inr(q.tax)}</span></div>
      <div class="line tot"><span>Total</span><span>${inr(q.total)}</span></div>`;
  }

  /* --- bookings --- */
  function viewBookings() {
    if (!state.user) return gate('Sign in to see and manage your bookings.');
    const bs = [...state.bookings].sort((a, b) => a.in.localeCompare(b.in));
    app.innerHTML = `<div class="wrap page"><h1 class="page-title">Your bookings</h1><p class="muted">Trips you've reserved on HimStays.</p>
      ${bs.length ? `<div class="stack">${bs.map(b => {
        const l = findListing(b.listingId);
        const past = b.out < today();
        return `<div class="row-card">
          <div class="th">${imgTag({ photo: b.photo, title: b.title })}</div>
          <div><span class="tag">${past ? 'Completed' : 'Confirmed'}</span>
            <h3 style="margin:6px 0 2px">${l ? `<a href="#/listing/${l.id}">${esc(b.title)}</a>` : esc(b.title)}</h3>
            <p class="muted">${esc(b.place)}</p>
            <p style="margin-top:6px">${fmtDate(b.in)} → ${fmtDate(b.out)} · ${b.nights} night${b.nights > 1 ? 's' : ''} · ${b.guests} guest${b.guests > 1 ? 's' : ''}</p>
            <p class="small muted">Ref ${esc(b.ref)} · Total <b style="color:var(--ink)">${inr(b.total)}</b></p></div>
          <div class="acts"><button class="btn" data-action="call-booking" data-ref="${esc(b.ref)}">📹 Call host</button>${past ? '' : `<button class="btn danger" data-action="cancel-booking" data-ref="${esc(b.ref)}">Cancel</button>`}</div></div>`;
      }).join('')}</div>`
        : `<div class="empty" style="margin-top:24px"><div class="big">🧳</div><h3>No bookings yet</h3><p class="muted">Your next mountain escape is a few clicks away.</p><a class="btn primary" href="#/">Explore stays</a></div>`}
    </div>`;
  }

  /* --- wishlist --- */
  function viewWishlist() {
    const list = state.wishlist.map(findListing).filter(Boolean);
    app.innerHTML = `<div class="wrap page"><h1 class="page-title">Wishlist</h1><p class="muted">Places you've saved for later.</p><div style="height:20px"></div>
      ${list.length ? `<div class="grid">${list.map(l => cardHTML(l)).join('')}</div>`
        : `<div class="empty"><div class="big">♥</div><h3>Nothing saved yet</h3><p class="muted">Tap the heart on any stay to keep it here.</p><a class="btn primary" href="#/">Browse stays</a></div>`}</div>`;
  }

  /* --- AI trip planner (generated locally) --- */
  function viewPlanner(p) {
    const dest = REGIONS.includes(p.get('dest')) ? p.get('dest') : 'Manali';
    app.innerHTML = `<div class="wrap page"><h1 class="page-title">AI Trip Planner</h1><p class="muted">Tell us the basics and get a day-by-day plan with a stay that fits your budget.</p>
      <div class="panel voice" style="margin-top:22px">
        ${micBtn('#v-text', 'Start or stop voice planning', 'plan', true)}
        <div class="voice-main">
          <h2 style="font-size:20px">Just tell me your plan</h2>
          <p class="muted small" style="margin-top:2px">Tap the mic and say where, how long, how many of you, your budget and what you enjoy. For example: <i>“Four days in Manali with my wife, budget thirty thousand, we love food and trekking.”</i></p>
          <textarea id="v-text" class="in" rows="2" maxlength="400" placeholder="Your words appear here. You can also type or edit them."></textarea>
          <div class="voice-row"><button class="btn primary" type="button" data-action="analyze">✨ Understand &amp; plan</button><span class="small muted" id="v-status" aria-live="polite">${getSR() ? 'Tap the mic to start. Chrome sends your speech to its speech service to transcribe it.' : 'Voice needs Chrome, Edge or Safari. You can type your plan instead.'}</span></div>
          <div id="v-understood"></div>
        </div>
      </div>
      <div class="plan-layout">
        <form class="panel" data-form="plan" style="display:grid;gap:14px" novalidate>
          <label class="f">Destination<select name="dest">${REGIONS.map(r => `<option ${r === dest ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
          <div class="form-grid">
            <label class="f">Days<input name="days" type="number" min="1" max="10" value="3"></label>
            <label class="f">Travellers<input name="people" type="number" min="1" max="8" value="2"></label>
          </div>
          <label class="f">Total budget (₹)<input name="budget" type="number" min="3000" step="500" value="25000"></label>
          <div><span class="f" style="display:block;font-size:13px;font-weight:500;color:var(--muted)">Interests</span>
            <div class="interests">${INTERESTS.map((x, i) => `<label><input type="checkbox" name="int" value="${x}" ${i < 2 ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></div>
          <div class="err" id="plan-err" role="alert"></div>
          <button class="btn primary" id="plan-btn" type="submit">✨ Plan my trip</button>
        </form>
        <div id="plan-out"><div class="empty" style="margin:0"><div class="big">🗺</div><h3>Your itinerary appears here</h3><p class="muted" style="margin:0">Pick a destination and hit “Plan my trip”.</p></div></div>
      </div></div>`;
  }

  function pickStay(region, people, nights, budget) {
    const all = allListings();
    let pool = all.filter(l => l.region === region && l.guests >= people), note = '';
    if (!pool.length) { pool = all.filter(l => l.guests >= people); note = `No stay in ${region} fits ${people} guests yet, so here's the closest match elsewhere.`; }
    if (!pool.length) return { l: null, note: `No listing sleeps ${people} guests yet.` };
    const fit = pool.filter(l => l.price * nights * (1 + GST) <= budget * 0.45).sort((a, b) => b.price - a.price);
    return { l: fit[0] || [...pool].sort((a, b) => a.price - b.price)[0], note };
  }

  function buildPlan(f) {
    const nights = f.days - 1;
    const stay = nights > 0 ? pickStay(f.dest, f.people, nights, f.budget) : { l: null, note: 'Day trip – no overnight stay needed.' };
    const acts = ACT[f.dest], used = new Set(), days = [];
    for (let d = 0; d < f.days; d++) {
      const items = [];
      for (const slot of ['m', 'a', 'e']) {
        if (d === 0 && slot === 'm' && f.days > 1) { items.push({ slot, t: `Arrive in ${f.dest} & settle in${stay.l ? ' at ' + stay.l.title : ''}`, tag: 'Travel' }); continue; }
        if (d === f.days - 1 && slot === 'e' && f.days > 1) { items.push({ slot, t: 'Pack up and head home with a full camera roll', tag: 'Travel' }); continue; }
        const cands = acts.filter(a => a[2] === slot && !used.has(a[0]));
        const pref = cands.filter(a => f.interests.includes(a[1]));
        const pool = pref.length ? pref : cands;
        if (pool.length) { const a = pool[Math.floor(Math.random() * pool.length)]; used.add(a[0]); items.push({ slot, t: a[0], tag: a[1] }); }
        else items.push({ slot, t: FALLBACK[slot], tag: 'Free time' });
      }
      days.push({ n: d + 1, items });
    }
    const stayCost = stay.l ? stay.l.price * nights * (1 + GST) : 0;
    const food = 700 * f.people * f.days, acti = 500 * f.people * f.days, transport = 900 * f.days;
    const total = stayCost + food + acti + transport;
    return { f, stay, days, nights, cost: { stayCost, food, acti, transport, total } };
  }
  const SLOT = { m: 'Morning', a: 'Afternoon', e: 'Evening' };
  function planText(pl) {
    const L = [`HimStays plan: ${pl.f.days} days in ${pl.f.dest} for ${pl.f.people}`];
    if (pl.stay.l) L.push(`Stay: ${pl.stay.l.title} (${pl.stay.l.place}) – ${inr(pl.stay.l.price)}/night`);
    pl.days.forEach(d => { L.push('', `Day ${d.n}`); d.items.forEach(i => L.push(`  ${SLOT[i.slot]}: ${i.t}`)); });
    L.push('', `Estimated total: ${inr(pl.cost.total)} (budget ${inr(pl.f.budget)})`);
    return L.join('\n');
  }
  let lastPlan = null;
  function renderPlan(pl) {
    lastPlan = pl;
    const { cost, stay, f } = pl;
    const diff = f.budget - cost.total;
    const verdict = diff >= 0
      ? `<div class="verdict ok">✅ Within budget, with about <b>${inr(diff)}</b> to spare.</div>`
      : `<div class="verdict warn">⚠ About <b>${inr(-diff)}</b> over budget. Try fewer days, fewer travellers or a higher budget.</div>`;
    $('#plan-out').innerHTML = `<div style="display:grid;gap:16px">
      <div class="panel"><h2 style="font-size:24px">${f.days} day${f.days > 1 ? 's' : ''} in ${esc(f.dest)}</h2>
        <p class="muted">For ${f.people} traveller${f.people > 1 ? 's' : ''} · focused on ${esc(f.interests.join(', ').toLowerCase())}</p>
        ${stay.l ? `<div class="stay-card"><div class="th">${imgTag(stay.l)}</div><div><span class="tag">Suggested stay</span><h3 style="font-size:18px;margin:4px 0 2px"><a href="#/listing/${stay.l.id}">${esc(stay.l.title)}</a></h3><p class="muted">${esc(stay.l.place)} · ${inr(stay.l.price)} / night</p></div></div>` : ''}
        ${stay.note ? `<p class="small muted">${esc(stay.note)}</p>` : ''}
        ${f.say ? `<p class="small" style="margin-top:10px"><b>Your request:</b> <span class="muted">“${esc(f.say)}”</span></p>
          <details class="sysp"><summary>See the prompt I built from your words</summary><pre>${esc(f.sys)}</pre><p class="small muted">Built and used right here in your browser. No external AI service is involved.</p></details>` : ''}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn" data-action="regen">🔄 Regenerate</button><button class="btn" data-action="copy-plan">📋 Copy plan</button></div></div>
      ${pl.days.map(d => `<div class="day"><h3>Day ${d.n}</h3>${d.items.map(i => `<div class="slot"><span class="when">${SLOT[i.slot]}</span><span>${esc(i.t)}</span><span class="tag">${esc(i.tag)}</span></div>`).join('')}</div>`).join('')}
      <div class="panel"><h3 style="font-size:18px">Estimated cost</h3><table class="cost">
        ${stay.l ? `<tr><td>Stay (${pl.nights} night${pl.nights > 1 ? 's' : ''}, incl. GST)</td><td>${inr(cost.stayCost)}</td></tr>` : ''}
        <tr><td>Food</td><td>${inr(cost.food)}</td></tr><tr><td>Activities</td><td>${inr(cost.acti)}</td></tr><tr><td>Local transport</td><td>${inr(cost.transport)}</td></tr>
        <tr class="t"><td>Total</td><td>${inr(cost.total)}</td></tr></table>${verdict}</div></div>`;
  }
  let voiceCtx = null;
  function executeVoicePlan(c) {
    const f = { dest: c.dest, days: c.days, people: c.people, budget: c.budget, interests: c.interests, say: c.text };
    f.sys = buildSystemPrompt(c.text, f);
    runPlan(f);
    const out = $('#plan-out'); if (out) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function analyzeVoice(text) {
    const f = $('[data-form=plan]'), box = $('#v-understood'); if (!f || !box) return;
    text = String(text).trim();
    if (text.length < 3) { toast('Say or type your plan first.', 'error'); return; }
    const p = parseTripRequest(text), notes = [...p.notes];
    let days = p.days ?? (parseInt(f.elements.days.value, 10) || 3);
    if (days > 10) { notes.push(`I can plan up to 10 days, so I used 10 instead of ${days}.`); days = 10; }
    days = clamp(days, 1, 10);
    let people = p.people ?? (parseInt(f.elements.people.value, 10) || 2);
    if (people > 8) { notes.push(`I can plan for up to 8 travellers, so I used 8 instead of ${people}.`); people = 8; }
    people = clamp(people, 1, 8);
    let budget = p.budget ?? (parseInt(f.elements.budget.value, 10) || 25000);
    if (budget < 3000) { notes.push('That budget is very low, so I used ₹3,000 as the minimum.'); budget = 3000; }
    let interests = p.interests.length ? p.interests : $$('input[name=int]:checked', f).map(x => x.value);
    if (!interests.length) interests = ['Nature'];

    if (p.dest) f.elements.dest.value = p.dest;                    // mirror the understanding into the form
    f.elements.days.value = days; f.elements.people.value = people; f.elements.budget.value = budget;
    $$('input[name=int]', f).forEach(i => { i.checked = interests.includes(i.value); });

    const chip = (heard, txt) => `<span class="tag ${heard ? '' : 'soft'}" title="${heard ? 'Heard in your request' : 'Not mentioned, so I kept the form value'}">${esc(txt)}${heard ? '' : ' (default)'}</span>`;
    const chips = `<div class="chiprow">${chip(!!p.dest, '📍 ' + (p.dest || 'No destination'))}${chip(p.days != null, `🗓 ${days} day${days > 1 ? 's' : ''}`)}${chip(p.people != null, `👥 ${people} traveller${people > 1 ? 's' : ''}`)}${chip(p.budget != null, '💰 ' + inr(budget))}${chip(p.interests.length > 0, '❤ ' + interests.join(', '))}</div>`;
    const noteHtml = notes.map(n => `<p class="small muted">${esc(n)}</p>`).join('');
    voiceCtx = { text, dest: p.dest, days, people, budget, interests };
    const status = $('#v-status'); if (status) status.textContent = '';

    if (!p.dest) {
      box.innerHTML = `<p style="margin-top:12px"><b>Here's what I understood</b></p>${chips}${noteHtml}
        <p style="margin-top:10px">I couldn't tell where you want to go. Pick a destination:</p>
        <div class="chiprow">${REGIONS.map(r => `<button class="chip" type="button" data-action="pick-dest" data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div>`;
      return;
    }
    box.innerHTML = `<p style="margin-top:12px"><b>Here's what I understood</b></p>${chips}${noteHtml}`;
    executeVoicePlan(voiceCtx);
  }
  function runPlan(f) {
    const out = $('#plan-out'), btn = $('#plan-btn'); if (!out) return;
    const my = ++planRun;
    btn.disabled = true;
    const msgs = [`Checking stays in ${f.dest}…`, 'Matching activities to your interests…', 'Balancing your budget…'];
    out.innerHTML = `<div class="thinking"><div class="spinner"></div><div id="think-msg">${esc(msgs[0])}</div></div>`;
    msgs.slice(1).forEach((m, i) => setTimeout(() => { if (my === planRun) { const e = $('#think-msg'); if (e) e.textContent = m; } }, 500 * (i + 1)));
    setTimeout(() => {
      if (my !== planRun) return;                         // user navigated away
      btn.disabled = false;
      renderPlan(buildPlan(f));
    }, 1500);
  }

  /* --- host a stay --- */
  let hostPhoto = null;
  function viewHost() {
    if (!state.user) return gate('Sign in to list your property.');
    hostPhoto = null;
    const covers = SEED.slice(0, 6);
    const mine = state.hosted;
    app.innerHTML = `<div class="wrap page"><h1 class="page-title">Host a stay</h1><p class="muted">List your place in a couple of minutes. It appears instantly on the Explore page.</p>
      <div class="host-layout">
        <form class="panel" data-form="host" novalidate>
          <div class="form-grid">
            <label class="f span">Title<input name="title" maxlength="60" placeholder="e.g. Deodar Cottage with a view"></label>
            <label class="f">Area / village<input name="place" maxlength="60" placeholder="e.g. Naggar, Kullu"></label>
            <label class="f">Region<select name="region">${REGIONS.map(r => `<option>${esc(r)}</option>`).join('')}<option>Other</option></select></label>
            <label class="f">Price per night (₹)<input name="price" type="number" min="500" max="100000" step="100" placeholder="3000"></label>
            <label class="f">Max guests<input name="guests" type="number" min="1" max="12" value="4"></label>
            <label class="f span">Category<select name="cat">${CATS.filter(c => c !== 'Trending').map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
            <label class="f span">Description<textarea name="desc" maxlength="600" placeholder="What makes your place special?"></textarea></label>
            <div class="span"><span class="f" style="display:block;font-size:13px;font-weight:500;color:var(--muted)">Cover photo: pick one or upload your own</span>
              <div class="covers">${covers.map((c, i) => `<label><input type="radio" name="cover" value="${c.photo}" ${i === 0 ? 'checked' : ''}><img src="${esc(c.photo)}" alt="${esc(c.title)}" loading="lazy"></label>`).join('')}</div>
              <label class="f" style="margin-top:10px">Upload<input type="file" name="file" accept="image/*"></label>
              <div class="preview" id="host-preview"><img class="photo" src="${esc(covers[0].photo)}" alt="Cover preview"></div></div>
          </div>
          <div class="err" id="host-err" role="alert"></div>
          <button class="btn primary" type="submit">Publish listing</button>
        </form>
        <div class="panel"><h3 style="font-size:18px">Your listings</h3>
          ${mine.length ? mine.map(l => `<div class="stay-card" style="grid-template-columns:80px 1fr auto"><div class="th">${imgTag(l)}</div><div><a href="#/listing/${l.id}"><b>${esc(l.title)}</b></a><div class="muted small">${inr(l.price)} / night</div></div><button class="btn danger" style="padding:6px 12px" data-action="remove-listing" data-id="${l.id}">Remove</button></div>`).join('')
            : '<p class="muted small" style="margin-top:8px">You haven\'t listed anything yet.</p>'}</div>
      </div></div>`;
  }
  function readImage(file) {
    return new Promise((res, rej) => {
      if (!/^image\//.test(file.type)) return rej(new Error('Please choose an image file.'));
      const fr = new FileReader();
      fr.onerror = () => rej(new Error('Could not read that file.'));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => rej(new Error('That image could not be opened.'));
        img.onload = () => {
          const s = Math.min(1, 900 / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.75));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  function viewNotFound() {
    app.innerHTML = `<div class="wrap page"><div class="empty"><div class="big">🧭</div><h3>We couldn't find that page</h3><p class="muted">The stay may have been removed.</p><a class="btn primary" href="#/">Back to stays</a></div></div>`;
  }

  /* ---------- video call (simulated) ---------- */
  function openCall(hostName, title) {
    let timer = null, ring = null, secs = 0;
    openModal(`<h2>Video call</h2><p class="muted small">${esc(title)}</p>
      <div class="stage ringing" id="stage"><div><div class="big-av" style="margin:0 auto">${esc(initial(hostName))}</div><p style="margin-top:14px;font-weight:600">${esc(hostName)}</p><p class="small" id="call-status" style="opacity:.8">Calling…</p></div>
        <div class="selfview" id="selfview">${esc(initial(state.user ? state.user.name : 'You'))}</div><div class="caption" id="caption" hidden></div></div>
      <div class="ctrls"><button class="ctrl" data-action="mute" aria-label="Mute microphone" aria-pressed="false">🎤</button><button class="ctrl" data-action="cam" aria-label="Turn camera off" aria-pressed="false">📷</button><button class="ctrl end" data-action="close" aria-label="End call">📞</button></div>`,
      { cls: 'call', label: 'Video call', noFocus: true, onClose: () => { clearInterval(timer); clearTimeout(ring); } });
    ring = setTimeout(() => {
      const st = $('#stage'); if (!st) return;
      st.classList.remove('ringing');
      const cap = $('#caption'); cap.hidden = false;
      cap.textContent = `${hostName.split(' ')[0]}: Namaste! Happy to help with anything about ${title}.`;
      const set = () => { const s = $('#call-status'); if (s) s.textContent = `Connected · ${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`; };
      set();
      timer = setInterval(() => { secs++; set(); }, 1000);
    }, 2200);
  }

  /* ---------- actions ---------- */
  const actions = {
    'nav-toggle'(t) { const n = $('#nav'); const o = n.classList.toggle('open'); t.setAttribute('aria-expanded', o); },
    'user-menu'() { $('#user-menu').classList.toggle('open'); },
    login() { openAuth(); },
    logout() { state.user = null; save(); renderNav(); toast('Logged out'); const a = parseHash().parts[0]; if (a === 'bookings' || a === 'host' || !a) route(); },
    close() { closeModal(); },
    mic(t) {
      const target = $(t.dataset.target); if (!target) return;
      if (voice && voice.btn === t) return finishVoice();            // second tap = stop
      const kind = t.dataset.kind, status = $('#v-status');
      if (kind === 'plan') {
        startVoice({
          btn: t, continuous: true, silenceMs: 3000,
          onText: txt => { target.value = txt; if (status) status.textContent = 'Listening… tap the mic when you\'re done.'; },
          onEnd: (txt, err) => {
            if (!txt) { if (status) status.textContent = err ? '' : "I didn't catch that."; if (!err) toast("I didn't catch that. Try again or type your plan.", 'error'); return; }
            target.value = txt; analyzeVoice(txt);
          },
        });
        if (status && voice) status.textContent = 'Listening…';
        return;
      }
      if (kind === 'name') {
        startVoice({
          btn: t, silenceMs: 1800,
          onText: txt => { target.value = txt; },
          onEnd: (txt, err) => {
            const name = cleanName(txt);
            if (!name) { if (!err) toast("I didn't catch your name. Try again or type it.", 'error'); target.value = ''; return; }
            target.value = name; toast(`Hi ${name.split(' ')[0]}! Now type a password.`);
            const pw = $('#auth-pw'); if (pw) pw.focus();
          },
        });
        return;
      }
      const base = target.value.trim();                              // plain dictation: append what was said
      startVoice({
        btn: t, onText: txt => { target.value = (base ? base + ' ' : '') + txt; },
        onEnd: (txt, err) => { if (!txt && !err) toast("I didn't catch that. Try again.", 'error'); },
      });
    },
    analyze() { analyzeVoice(($('#v-text') || {}).value || ''); },
    'pick-dest'(t) {
      if (!voiceCtx) return;
      voiceCtx.dest = t.dataset.v;
      const f = $('[data-form=plan]'); if (f) f.elements.dest.value = voiceCtx.dest;
      executeVoicePlan(voiceCtx);
    },
    overlay(t, e) { if (e.target === t) closeModal(); },
    'demo-guest'() { signIn('Guest'); },
    tax(t) { state.taxes = t.checked; save(); route(); },
    wish(t) {
      const id = t.dataset.id;
      const on = !state.wishlist.includes(id);
      state.wishlist = on ? [...state.wishlist, id] : state.wishlist.filter(x => x !== id);
      save(); renderNav();
      if (curPath() === '/wishlist') return route();
      $$(`[data-action="wish"][data-id="${id}"]`).forEach(b => {
        b.setAttribute('aria-pressed', on);
        if (b.classList.contains('heart')) { b.classList.toggle('on', on); b.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} wishlist`); }
        else { b.querySelector('.wish-label').textContent = on ? 'Saved' : 'Save'; b.querySelector('.heart-ic').style.color = on ? 'var(--clay)' : '#b9b3a6'; }
      });
      toast(on ? 'Saved to wishlist ♥' : 'Removed from wishlist');
    },
    star(t) {
      const v = +t.dataset.v; const f = t.closest('form');
      f.elements.rating.value = v;
      $$('#starpick button').forEach((b, i) => b.classList.toggle('on', i < v));
    },
    reserve() {
      const q = computeQuote();
      if (!q || !q.ok) return toast(q ? q.msg : 'Select your dates', 'error');
      requireAuth(() => {
        const q2 = computeQuote();                            // re-read in case the page changed while logging in
        if (!q2 || !q2.ok) return;
        const clash = state.bookings.find(b => b.listingId === cur.id && b.in < q2.out && b.out > q2.in);
        if (clash) return toast(`You already have this stay booked ${fmtDate(clash.in)} → ${fmtDate(clash.out)}`, 'error');
        pending = { listingId: cur.id, title: cur.title, place: cur.place, photo: cur.photo || '', host: cur.host, in: q2.in, out: q2.out, nights: q2.nights, guests: q2.guests, total: q2.total };
        openModal(`<h2>Confirm your booking</h2><p class="muted small">Review the details below.</p>
          <div class="sum"><div class="line"><b>${esc(cur.title)}</b></div><div class="line"><span>Dates</span><span>${fmtDate(q2.in)} → ${fmtDate(q2.out)}</span></div>
            <div class="line"><span>Guests</span><span>${q2.guests}</span></div><div class="line"><span>${q2.nights} night${q2.nights > 1 ? 's' : ''} + GST</span><span><b>${inr(q2.total)}</b></span></div></div>
          <div class="btns"><button class="btn" data-action="close">Back</button><button class="btn primary" data-action="confirm-book">Confirm booking</button></div>`, { label: 'Confirm booking' });
      });
    },
    'confirm-book'() {
      if (!pending) return;
      const ref = 'HS-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      state.bookings.push({ ...pending, ref, createdAt: Date.now() });
      if (!save()) { state.bookings.pop(); return toast('Could not save in this browser', 'error'); }
      const b = pending; pending = null;
      openModal(`<div class="ok-mark">✓</div><h2>You're booked!</h2><p class="muted">${esc(b.title)} · ${fmtDate(b.in)} → ${fmtDate(b.out)}</p>
        <div class="sum"><div class="line"><span>Booking reference</span><b>${esc(ref)}</b></div><div class="line"><span>Total</span><b>${inr(b.total)}</b></div></div>
        <div class="btns"><button class="btn" data-action="close">Keep browsing</button><a class="btn primary" href="#/bookings">View bookings</a></div>`, { label: 'Booking confirmed' });
    },
    'cancel-booking'(t) {
      const b = state.bookings.find(x => x.ref === t.dataset.ref); if (!b) return;
      openModal(`<h2>Cancel this booking?</h2><p class="muted">${esc(b.title)} · ${fmtDate(b.in)} → ${fmtDate(b.out)}</p>
        <div class="btns"><button class="btn" data-action="close">Keep it</button><button class="btn danger" data-action="confirm-cancel" data-ref="${esc(b.ref)}">Yes, cancel</button></div>`, { label: 'Cancel booking' });
    },
    'confirm-cancel'(t) { state.bookings = state.bookings.filter(x => x.ref !== t.dataset.ref); save(); closeModal(); toast('Booking cancelled'); route(); },
    call(t) { const l = findListing(t.dataset.id); if (l) openCall(l.host, l.title); },
    'call-booking'(t) { const b = state.bookings.find(x => x.ref === t.dataset.ref); if (b) openCall(b.host, b.title); },
    mute(t) { const on = t.classList.toggle('on'); t.setAttribute('aria-pressed', on); t.textContent = on ? '🔇' : '🎤'; },
    cam(t) { const on = t.classList.toggle('on'); t.setAttribute('aria-pressed', on); t.textContent = on ? '🚫' : '📷'; const s = $('#selfview'); if (s) s.classList.toggle('off', on); },
    regen() { if (lastPlan) runPlan(lastPlan.f); },
    async 'copy-plan'() {
      if (!lastPlan) return;
      const text = planText(lastPlan);
      try { await navigator.clipboard.writeText(text); toast('Plan copied to clipboard'); }
      catch {
        const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
        ta.remove(); toast(ok ? 'Plan copied to clipboard' : 'Copy is blocked in this browser', ok ? '' : 'error');
      }
    },
    'remove-listing'(t) {
      const l = state.hosted.find(x => x.id === t.dataset.id); if (!l) return;
      openModal(`<h2>Remove this listing?</h2><p class="muted">${esc(l.title)} will no longer appear on HimStays.</p>
        <div class="btns"><button class="btn" data-action="close">Keep it</button><button class="btn danger" data-action="confirm-remove" data-id="${l.id}">Remove</button></div>`, { label: 'Remove listing' });
    },
    'confirm-remove'(t) {
      state.hosted = state.hosted.filter(x => x.id !== t.dataset.id);
      state.wishlist = state.wishlist.filter(x => x !== t.dataset.id);
      save(); renderNav(); closeModal(); toast('Listing removed'); route();
    },
  };

  const forms = {
    feedback(f) {
      const text = f.elements.msg.value.trim();
      if (text.length < 3) return toast('Tell us a little more first.', 'error');
      state.feedback.push({ text, at: Date.now(), by: state.user ? state.user.name : null });
      if (!save()) { state.feedback.pop(); return toast('Could not save in this browser.', 'error'); }
      cancelVoice(); f.reset();
      toast('Thank you! We\'ve noted your idea. 🙏');
    },
    auth(f) {
      const name = f.elements.name.value.trim(), pw = f.elements.pw.value;
      const err = $('#auth-err');
      if (name.length < 2) { err.textContent = 'Please enter your name (at least 2 characters).'; return; }
      if (pw.length < 4) { err.textContent = 'Password must be at least 4 characters.'; return; }
      signIn(name);
    },
    search(f) {
      const q = f.elements.q.value.trim(), i = f.elements.in.value, o = f.elements.out.value, g = f.elements.guests.value;
      if ((i && !o) || (!i && o)) return toast('Please pick both check-in and check-out dates', 'error');
      if (i && o && o <= i) return toast('Check-out must be after check-in', 'error');
      if (i && i < today()) return toast('Check-in can\'t be in the past', 'error');
      go('/' + qs({ q, in: i, out: o, guests: g }));
    },
    review(f) {
      const err = $('#rev-err'); const r = +f.elements.rating.value, text = f.elements.text.value.trim();
      if (!state.user) return openAuth(() => toast('Logged in. Now post your review.'));
      if (!r) { err.textContent = 'Please choose a star rating.'; return; }
      if (text.length < 5) { err.textContent = 'Please write a few words about your stay.'; return; }
      err.textContent = '';
      const d = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      (state.reviews[cur.id] = state.reviews[cur.id] || []).unshift({ n: state.user.name, r, d, t: text });
      save(); renderReviews();
      f.reset(); $$('#starpick button').forEach(b => b.classList.remove('on'));
      toast('Thanks for your review!');
    },
    plan(f) {
      const err = $('#plan-err');
      const days = parseInt(f.elements.days.value, 10), people = parseInt(f.elements.people.value, 10), budget = parseInt(f.elements.budget.value, 10);
      const interests = $$('input[name=int]:checked', f).map(x => x.value);
      if (!(days >= 1 && days <= 10)) { err.textContent = 'Days must be between 1 and 10.'; return; }
      if (!(people >= 1 && people <= 8)) { err.textContent = 'Travellers must be between 1 and 8.'; return; }
      if (!(budget >= 3000)) { err.textContent = 'Please enter a budget of at least ₹3,000.'; return; }
      if (!interests.length) { err.textContent = 'Pick at least one interest.'; return; }
      err.textContent = '';
      runPlan({ dest: f.elements.dest.value, days, people, budget, interests });
    },
    async host(f) {
      const err = $('#host-err');
      const title = f.elements.title.value.trim(), place = f.elements.place.value.trim(), desc = f.elements.desc.value.trim();
      const price = parseInt(f.elements.price.value, 10), guests = parseInt(f.elements.guests.value, 10);
      if (title.length < 4) { err.textContent = 'Give your place a title (at least 4 characters).'; return; }
      if (!place) { err.textContent = 'Where is it? Add the village or area.'; return; }
      if (!(price >= 500 && price <= 100000)) { err.textContent = 'Price must be between ₹500 and ₹1,00,000 per night.'; return; }
      if (!(guests >= 1 && guests <= 12)) { err.textContent = 'Guests must be between 1 and 12.'; return; }
      if (desc.length < 20) { err.textContent = 'Please write at least 20 characters of description.'; return; }
      err.textContent = '';
      const region = f.elements.region.value;
      const l = {
        id: 'h-' + Date.now().toString(36), title, place, region, price, guests, beds: Math.max(1, Math.ceil(guests / 2)), alt: null,
        cats: [f.elements.cat.value], host: state.user.name, photo: hostPhoto || f.elements.cover.value, desc,
        am: ['Hot water', 'Home-cooked meals', 'Parking', 'Mountain view'], hosted: true,
      };
      state.hosted.unshift(l);
      if (!save()) { state.hosted.shift(); err.textContent = 'This browser is out of storage. Try a smaller photo.'; return; }
      toast('Your listing is live! 🎉');
      go('/listing/' + l.id);
    },
  };

  /* ---------- event wiring ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('.usermenu')) $$('.menu.open').forEach(m => m.classList.remove('open'));
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const fn = actions[t.dataset.action];
    if (fn) fn(t, e);
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    forms[f.dataset.form](f);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('#b-in')) {                                // keep check-out valid when check-in moves
      const out = $('#b-out');
      if (validDate(t.value)) {
        out.min = addDays(t.value, 1);
        if (!out.value || out.value <= t.value) out.value = addDays(t.value, 1);
      }
    }
    if (t.matches('[data-quote]')) updateQuote();
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.matches('[data-change="sort"]')) {
      const p = parseHash().params;
      go('/' + qs({ q: p.get('q'), cat: p.get('cat'), in: p.get('in'), out: p.get('out'), guests: p.get('guests'), sort: t.value }));
    }
    if (t.matches('input[name=cover]')) {                    // picking a sample cover clears an uploaded photo
      hostPhoto = null;
      const pv = $('#host-preview'); if (pv) pv.innerHTML = `<img class="photo" src="${esc(t.value)}" alt="Cover preview">`;
      const fi = $('input[name=file]'); if (fi) fi.value = '';
    }
    if (t.matches('input[name=file]')) {
      const file = t.files && t.files[0]; if (!file) return;
      try {
        hostPhoto = await readImage(file);
        const pv = $('#host-preview'); if (pv) pv.innerHTML = `<img class="photo" src="${hostPhoto}" alt="Cover preview">`;
        $$('input[name=cover]').forEach(r => { r.checked = false; });
      } catch (err) { hostPhoto = null; t.value = ''; toast(err.message, 'error'); }
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', route);

  renderNav();
  renderFooter();
  route();
})();
