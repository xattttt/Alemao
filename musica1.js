const audio = document.querySelector('#audio');
const button = document.querySelector('.toggle-play');
const music = document.querySelector('.music');
const statusText = document.querySelector('#music-status');
const progress = document.querySelector('#progress');
const currentTime = document.querySelector('#current-time');
const duration = document.querySelector('#duration');

audio.volume = .5;
const formatTime = value => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;

function syncPlayer() {
  const playing = !audio.paused && !audio.ended && !audio.error;
  music.classList.toggle('is-playing', playing);
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproduzir música');
}

function showMusicError() {
  syncPlayer();
  statusText.textContent = 'Não foi possível reproduzir a música.';
  statusText.hidden = false;
}

async function playMusic() {
  statusText.hidden = true;
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') showMusicError();
  }
}

button.addEventListener('click', () => {
  if (audio.paused) playMusic();
  else audio.pause();
});

document.addEventListener('click', event => {
  if (audio.paused && !button.contains(event.target)) playMusic();
});

for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, syncPlayer);
audio.addEventListener('error', showMusicError);

function syncDuration() {
  const ready = Number.isFinite(audio.duration) && audio.duration > 0;
  duration.textContent = ready ? formatTime(audio.duration) : '0:00';
  progress.disabled = !ready;
}

audio.addEventListener('durationchange', syncDuration);
syncDuration();
audio.addEventListener('timeupdate', () => {
  currentTime.textContent = formatTime(audio.currentTime);
  progress.value = progress.disabled ? 0 : audio.currentTime / audio.duration * 100;
});
progress.addEventListener('input', () => {
  if (!progress.disabled) audio.currentTime = Number(progress.value) / 100 * audio.duration;
});

const idButton = document.querySelector('.copy-id');
const copyFeedback = document.querySelector('#copy-feedback');
const idLabel = idButton.querySelector('span');
const originalLabel = idLabel.textContent;
let resetCopy;
idButton.addEventListener('click', async () => {
  const id = idButton.dataset.id;
  try {
    await navigator.clipboard.writeText(id);
    copyFeedback.textContent = 'ID copiado.';
    idLabel.textContent = 'ID copiado';
  } catch {
    copyFeedback.textContent = `ID de Alemao: ${id}`;
    idLabel.textContent = id;
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => {
    idLabel.textContent = originalLabel;
    copyFeedback.textContent = '';
  }, 2400);
});
