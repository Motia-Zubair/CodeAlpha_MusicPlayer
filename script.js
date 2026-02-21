const tracks = [
  { id: '1', title: 'Maula Ya Salli', artist: 'Muhammad A', genre: 'maula ya', src: 'songs/song1.mp3' },
  { id: '2', title: 'Muhammad Nabina', artist: 'Muhammad A', genre: 'nabi', src: 'songs/song2.mp3' },
  { id: '3', title: 'Antassalam', artist: 'Muhammad A', genre: 'salam', src: 'songs/song3.mp3' },
  { id: '4', title: 'Ramadan', artist: 'Muhammad A', genre: 'ramadan', src: 'songs/song4.mp3' }
];

let state = {
  currentTrack: null,
  isPlaying: false,
  volume: 0.8,
  currentGenre: 'all',
  searchQuery: '',
  playlists: []
};

const audio = new Audio();
audio.volume = state.volume;

const tracksContainer = document.getElementById('tracks-container');
const nowTitle = document.getElementById('now-playing-title');
const nowArtist = document.getElementById('now-playing-artist');
const playBtn = document.getElementById('play-pause-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;
const genreButtons = document.querySelectorAll('.genre-filter');
const shuffleBtn = document.getElementById('shuffle-btn');
const trackCount = document.getElementById('track-count');
const currentViewTitle = document.getElementById('current-view-title');
const createPlaylistBtn = document.getElementById('create-playlist-btn');
const playlistsContainer = document.getElementById('playlists-container');

function renderTracks() {
  let filtered = tracks.filter(t => {
    return (state.currentGenre === 'all' || t.genre === state.currentGenre) &&
      (!state.searchQuery ||
        t.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        t.artist.toLowerCase().includes(state.searchQuery.toLowerCase()));
  });

  trackCount.textContent = `${filtered.length} tracks`;
  currentViewTitle.textContent =
    state.currentGenre === 'all'
      ? 'All Tracks'
      : state.currentGenre.charAt(0).toUpperCase() + state.currentGenre.slice(1);

  tracksContainer.innerHTML = filtered.map(t => `
    <div class="track-item theme-bg-tertiary rounded-xl p-4 flex items-center gap-4 cursor-pointer ${state.currentTrack?.id === t.id ? 'active' : ''}" data-id="${t.id}">
      <div class="w-8 text-center theme-text-secondary">${t.id}</div>
      <div class="flex-1 min-w-0">
        <p class="font-medium truncate">${t.title}</p>
        <p class="text-sm theme-text-secondary truncate">${t.artist}</p>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.track-item').forEach(el => {
    el.addEventListener('click', () => {
      const track = tracks.find(t => t.id === el.dataset.id);
      playTrack(track);
    });
  });
}

function playTrack(track) {
  state.currentTrack = track;
  audio.src = track.src;
  audio.play();
  state.isPlaying = true;
  updatePlayerUI();
  renderTracks();
}

function updatePlayerUI() {
  if (!state.currentTrack) return;
  nowTitle.textContent = state.currentTrack.title;
  nowArtist.textContent = state.currentTrack.artist;
  playIcon.classList.toggle('hidden', state.isPlaying);
  pauseIcon.classList.toggle('hidden', !state.isPlaying);
}

playBtn.addEventListener('click', () => {
  if (!state.currentTrack) return;
  if (state.isPlaying) {
    audio.pause();
    state.isPlaying = false;
  } else {
    audio.play();
    state.isPlaying = true;
  }
  updatePlayerUI();
});

function navigateTrack(dir) {
  if (!state.currentTrack) return;
  let idx = tracks.findIndex(t => t.id === state.currentTrack.id) + dir;
  if (idx < 0) idx = tracks.length - 1;
  if (idx >= tracks.length) idx = 0;
  playTrack(tracks[idx]);
}

prevBtn.addEventListener('click', () => navigateTrack(-1));
nextBtn.addEventListener('click', () => navigateTrack(1));

shuffleBtn.addEventListener('click', () => {
  const random = tracks[Math.floor(Math.random() * tracks.length)];
  playTrack(random);
});

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  progressBar.value = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
});

progressBar.addEventListener('input', () => {
  if (!audio.duration) return;
  audio.currentTime = (progressBar.value / 100) * audio.duration;
});

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

volumeSlider.addEventListener('input', () => {
  audio.volume = volumeSlider.value / 100;
});

searchInput.addEventListener('input', () => {
  state.searchQuery = searchInput.value;
  renderTracks();
});

genreButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    genreButtons.forEach(b => b.classList.remove('active', 'theme-accent', 'text-white'));
    btn.classList.add('active', 'theme-accent', 'text-white');
    state.currentGenre = btn.dataset.genre;
    renderTracks();
  });
});

createPlaylistBtn.addEventListener('click', () => {
  const name = prompt("Enter playlist name:");
  if (!name) return;

  state.playlists.push(name);
  renderPlaylists();
});

function renderPlaylists() {
  playlistsContainer.innerHTML = state.playlists.map(name => `
    <div class="theme-bg-tertiary p-3 rounded-lg cursor-pointer hover:opacity-80 transition">
      🎵 ${name}
    </div>
  `).join('');
}

themeToggle.addEventListener('click', () => {
  body.classList.toggle('dark-mode');
  body.classList.toggle('light-mode');
});

renderTracks();
renderPlaylists();