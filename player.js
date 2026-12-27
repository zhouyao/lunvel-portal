'use strict';

const $ = selector => document.querySelector(selector);
const zh = document.documentElement.lang === 'zh-Hans';
const labels = JSON.parse($('#player-labels')?.textContent || '{}');
const local = (en, cn) => zh ? cn : (labels[en] ?? en);
const previewLabel = local('1.0.1 preview', '1.0.1 预听');
const prefix = new URL('.', document.currentScript.src).href;
const library = $('#library');
const studio = $('.studio');
const demo = $('.studio .play');
const slider = $('.stage input');
const layer = $('.layer');
const count = $('.count');
const sample = $('.sample .play');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const scenes = {
  sleep: ['coast', 'tokyo', 'moon', 'mist', 'umber'],
  wake: ['fan', 'casement', 'tokyo', 'lunar'],
  nap: ['boat', 'choir', 'pines', 'sunlit'],
  reading: ['snow', 'felt', 'bamboo', 'fan'],
  focus: ['fan', 'drift', 'tokyo', 'hollow'],
  relax: ['coast', 'glen', 'cabin', 'strings', 'leaves', 'timber', 'tines'],
  rain: ['tokyo', 'cabin', 'courtyard', 'velvet'],
  commute: ['train', 'drift', 'mountain', 'lanterns', 'dunes'],
  home: ['cabin', 'courtyard', 'harp', 'bamboo', 'meadow']
};
const titles = {
  umber: local('Dusk strings', '暮弦'),
  casement: local('Window breeze', '窗外一线风'),
  lunar: local('Harp by moonlight', '月下竖琴'),
  felt: local('Felt piano', '毡键微光'),
  hollow: local('Hollow wood', '空心木'),
  glen: local('Valley birdsong', '一只鸟的山谷'),
  leaves: local('Woodland leaves', '林地碎叶'),
  sunlit: local('Sunlit window', '晴窗一刻'),
  lanterns: local('Passing lights', '沿线的灯'),
  meadow: local('Summer crickets', '夏夜虫声'),
  tines: local('Kalimba', '拇指琴盒'),
  snow: local('First snow', '初雪'),
  fan: local('Fan breeze', '老风扇'),
  harp: local('Moon harp', '月光竖琴'),
  dunes: local('Dunes', '风过沙丘'),
  bamboo: local('Bamboo', '竹影'),
  boat: local('Lake boat', '湖心小舟'),
  courtyard: local('Under the eaves', '檐下听水'),
  choir: local('Wordless choir', '无词和声'),
  tokyo: local('Window rain', '雨落窗前'),
  cabin: local('Forest cabin', '森林木屋'),
  train: local('Night train', '深夜列车'),
  coast: local('Moonlit tide', '月下潮汐'),
  moon: local('Deep space', '无边深空'),
  mist: local('Mist', '薄雾'),
  velvet: local('Velvet', '天鹅绒'),
  strings: local('Strings', '长弦'),
  timber: local('Timber', '原木'),
  drift: local('Drift', '悬浮'),
  pines: local('Pines', '松间'),
  mountain: local('Mountain', '远山')
};

// Only these two sounds are absent from the released app.
for (const id of ['meadow', 'tines']) titles[id] += ' · ' + previewLabel;

// Peak envelope of the 20-second umber excerpt.
const peaks = [27, 25, 23, 21, 25, 25, 21, 17, 13, 4, 3, 6, 6, 9, 7, 8, 8, 6, 6, 7, 7, 5, 5, 4, 2, 0, 2, 5, 12, 17, 27, 25, 23, 22, 21, 19, 21, 18, 9, 3];
const bars = peaks.map(peak => {
  const bar = document.createElement('i');
  bar.style.height = Math.max(3, peak * .86) + 'px';
  $('.wave').append(bar);
  return bar;
});
const clock = seconds => '0:' + String(Math.max(0, Math.ceil(seconds))).padStart(2, '0');

function paint(button, playing, remaining = 20) {
  button.classList.toggle('active', playing);
  const label = playing ? local('Pause', '暂停') : button.dataset.label;
  if (button.dataset.sound) {
    button.setAttribute('aria-label', label + ' ' + titles[button.dataset.sound]);
    button.querySelector('time').textContent = clock(remaining);
  } else {
    const text = button.querySelector('span');
    if (text.textContent !== label) text.textContent = label;
    if (button === sample) {
      $('.track time').textContent = clock(remaining);
      bars.forEach((bar, i) => bar.classList.toggle('lit', i < (20 - remaining) * 2));
    }
  }
}

// A single listening session owns both audio and animation. Discard late
// downloads when the listener changes scene or closes the sheet.
let audio, session;

function stopAudio() {
  if (!session) return;
  const old = session;
  session = null;
  old.request.abort();
  cancelAnimationFrame(old.frame);
  for (const voice of old.voices) voice.stop();
  old.output?.disconnect();
  old.analyser?.disconnect();
  $('.shape').style.removeProperty('scale');
  paint(old.button, false);
  studio.style.removeProperty('--strength');
  count.textContent = '0:10';
  if (audio?.state === 'running') audio.suspend();
}

async function loadClip(id, signal) {
  const response = await fetch(prefix + 'sounds/' + id + '.mp3?v=101', { signal });
  if (!response.ok) throw new Error('Clip unavailable');
  return audio.decodeAudioData(await response.arrayBuffer());
}

function updateDistance() {
  const near = slider.valueAsNumber / 100;
  studio.style.setProperty('--near', slider.value + '%');
  studio.style.setProperty('--size', .54 + near * .54);
  if (session?.mode !== 'distance') return;
  session.filter.frequency.setTargetAtTime(380 * Math.pow(42, near), audio.currentTime, .06);
  session.output.gain.setTargetAtTime(.36 + near * .64, audio.currentTime, .06);
}
slider.addEventListener('input', updateDistance);

function tick() {
  const s = session;
  const remaining = Math.max(0, s.end - audio.currentTime);
  if (Math.ceil(remaining * 2) !== s.lastTick) {
    paint(s.button, true, remaining);
    s.lastTick = Math.ceil(remaining * 2);
  }
  if (s.mode === 'timer') {
    if (count.textContent !== clock(remaining)) count.textContent = clock(remaining);
    studio.style.setProperty('--strength', Math.min(1, .15 + remaining / 5));
  }
  if (s.button === demo && !reducedMotion.matches) {
    s.analyser.getByteTimeDomainData(s.samples);
    let peak = 0;
    for (const byte of s.samples) peak = Math.max(peak, Math.abs(byte - 128));
    $('.shape').style.scale = 1 + Math.min(.12, peak / 160);
  }
  s.frame = requestAnimationFrame(tick);
}

async function toggle(button, sound) {
  pauseFilms();
  $('.error')?.remove();
  if (session?.button === button && !session.end) {
    stopAudio();
    return;
  }
  if (session?.button === button && !session.paused) {
    session.paused = true;
    cancelAnimationFrame(session.frame);
    audio.suspend();
    paint(button, false, session.end - audio.currentTime);
    return;
  }
  if (session?.button === button && session.paused) {
    session.paused = false;
    audio.resume();
    session.lastTick = null;
    tick();
    return;
  }
  stopAudio();
  const mode = button === demo ? studio.dataset.mode : 'preview';
  const s = { button, mode, request: new AbortController(), voices: [] };
  session = s;
  paint(button, true);
  try {
    audio ??= new AudioContext();
    s.output = audio.createGain();
    s.filter = audio.createBiquadFilter();
    s.filter.frequency.value = audio.sampleRate / 2;
    s.analyser = audio.createAnalyser();
    s.samples = new Uint8Array(s.analyser.fftSize);
    s.filter.connect(s.output).connect(s.analyser).connect(audio.destination);
    const ids = mode === 'mix' ? ['tokyo', 'velvet'] : [sound];
    const [, ...clips] = await Promise.all([audio.resume(), ...ids.map(id => loadClip(id, s.request.signal))]);
    if (s !== session) return;
    const start = audio.currentTime;
    s.end = start + (mode === 'timer' ? 10 : 20);
    if (mode === 'distance') updateDistance();
    if (mode === 'timer') {
      s.output.gain.setValueAtTime(1, start + 5);
      s.output.gain.linearRampToValueAtTime(0, s.end);
    }
    clips.forEach((buffer, index) => {
      const source = audio.createBufferSource();
      source.buffer = buffer;
      if (index === 1) {
        s.piano = audio.createGain();
        s.piano.gain.value = layer.ariaPressed === 'true' ? .9 : 0;
        source.connect(s.piano).connect(s.filter);
      } else {
        source.connect(s.filter);
        source.onended = () => { if (session === s) stopAudio(); };
      }
      source.start(start, 0, s.end - start);
      s.voices.push(source);
    });
    tick();
  } catch (err) {
    if (session !== s) return;
    stopAudio();
    const message = document.createElement('p');
    message.className = 'error';
    message.role = 'alert';
    message.textContent = local('Could not play this preview. Please try again.', '试听加载失败，请重试。');
    if (button === sample || button === demo) button.parentElement.after(message);
    else button.after(message);
  }
}
sample.onclick = () => toggle(sample, 'umber');
demo.onclick = () => toggle(demo, 'coast');
window.addEventListener('pagehide', stopAudio);

function setupRail(rail) {
  const [previous, next] = rail.parentElement.querySelectorAll('.arrows button');
  function update() {
    previous.disabled = Math.abs(rail.scrollLeft) < 2;
    next.disabled = rail.scrollWidth - Math.abs(rail.scrollLeft) - rail.clientWidth < 2;
  }
  function move(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    const count = rail.clientWidth > 2 * Math.abs(step) ? 2 : 1;
    rail.scrollBy({ left: step * count * direction, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  new ResizeObserver(update).observe(rail);
  rail.addEventListener('scroll', update);
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
}
const gallery = $('.gallery');
setupRail(gallery);
setupRail($('.films'));

for (const card of gallery.children) {
  card.onclick = () => {
    pauseFilms();
    stopAudio();
    $('#library-title').textContent = card.innerText;
    $('.tracks').replaceChildren();
    for (const sound of scenes[card.dataset.scene]) {
      const row = document.createElement('button');
      row.dataset.sound = sound;
      row.dataset.label = local('Play', '播放');
      row.innerHTML = `<img alt="" width="36" height="36" src="${prefix}sounds/${sound}.svg">
        <span dir="auto" style="overflow-wrap:anywhere">${titles[sound]}</span><time></time><span class="toggle" aria-hidden="true"></span>`;
      paint(row, false);
      row.onclick = () => toggle(row, sound);
      $('.tracks').append(row);
    }
    library.showModal();
    library.scrollTop = 0;
  };
}
library.onclose = stopAudio;

for (const option of document.querySelectorAll('.choices button')) {
  option.onclick = () => {
    const mode = option.dataset.mode;
    if (studio.dataset.mode === mode) return;
    stopAudio();
    $('.choices [aria-pressed=true]').ariaPressed = 'false';
    option.ariaPressed = 'true';
    studio.dataset.mode = mode;
    for (const p of document.querySelectorAll('.instructions p')) p.hidden = p.id !== mode;
    $('.scale').hidden = slider.hidden = mode !== 'distance';
    count.hidden = mode !== 'timer';
    layer.hidden = mode !== 'mix';
    $('.shape').src = prefix + (mode === 'mix' ? 'art/tokyo.svg' : 'art/coast.svg');
    studio.style.removeProperty('--size');
    if (mode === 'distance') updateDistance();
    demo.dataset.label = {
      distance: local('Play tide', '播放潮声'),
      mix: local('Play rain', '播放雨声'),
      timer: local('Start 10s demo', '开始 10 秒演示')
    }[mode];
    paint(demo, false);
  };
}
layer.onclick = () => {
  const on = layer.ariaPressed !== 'true';
  layer.ariaPressed = String(on);
  layer.textContent = on ? local('Remove piano', '移除琴声') : local('Add piano', '加入琴声');
  if (session?.piano) session.piano.gain.setTargetAtTime(on ? .9 : 0, audio.currentTime, .12);
  else if (on && session?.button !== demo) demo.click();
};
// Let the browser stream the selected recording and keep playback exclusive.
const videos = document.querySelectorAll('.films video');
const visibleFilms = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting && !document.fullscreenElement && !document.pictureInPictureElement) {
      entry.target.pause();
    }
  }
});
function pauseFilms(except) {
  for (const video of videos) if (video !== except) video.pause();
}
window.addEventListener('pagehide', () => pauseFilms());
for (const video of videos) {
  visibleFilms.observe(video);
  const card = video.closest('figure');
  const cover = card.querySelector('.start');
  video.controls = false;
  cover.hidden = false;
  const control = card.querySelector('.toggle');
  const title = card.querySelector('h3').textContent;
  function showPlaying(playing) {
    control.classList.toggle('active', playing);
    control.setAttribute('aria-label', (playing ? local('Pause', '暂停') : local('Play', '播放')) + ' ' + title);
  }
  function toggleClip() {
    if (!video.paused) return video.pause();
    stopAudio();
    pauseFilms(video);
    const box = card.getBoundingClientRect();
    const rail = card.parentElement.getBoundingClientRect();
    if (box.right > rail.right || box.left < rail.left) {
      card.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' });
    }
    video.play().catch(error => {
      if (error.name !== 'AbortError') {
        cover.hidden = true;
        video.controls = true;
      }
    });
  }
  video.onplay = () => {
    stopAudio();
    pauseFilms(video);
    video.controls = true;
    cover.hidden = true;
    showPlaying(true);
  };
  video.onpause = () => showPlaying(false);
  video.onended = () => {
    video.controls = false;
    cover.hidden = false;
    showPlaying(false);
    video.load();
  };
  cover.onclick = control.onclick = toggleClip;
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
}
