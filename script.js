const songs = [
  {
    name: "Lovely",
    artist: "Billie Eilish",
    src: "assets/Billie_Eilish_Ft_Khalid_-_Lovely_Offblogmedia.com.mp3",
    cover: "cover/images 3.jpeg",
  },
  {
    name: "May it Be",
    artist: "Enya",
    src: "assets/Celtic_Woman_-_May_It_Be_CeeNaija.com_.mp3",
    cover: "cover/images.jpeg",
  },
  {
    name: "Lonely Dirt Road",
    artist: "Dax",
    src: "assets/Dax_-_Lonely_Dirt_Road_CeeNaija.com_.mp3",
    cover: "cover/images (1).jpeg",
  },
];

// Select Elements
const audio = document.getElementById("audio");
const title = document.getElementById("title");
const artist = document.getElementById("artist");
const cover = document.getElementById("cover");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const progressContainer = document.getElementById("progress-container");
const progress = document.getElementById("progress");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const volumeSlider = document.getElementById("volume");
const playlistEl = document.getElementById("playlist");
const loopBtn = document.getElementById("loop");
const shuffleBtn = document.getElementById("shuffle");
const themeToggleBtn = document.getElementById("theme-toggle");

let songIndex = 0;
let isPlaying = false;
let isLoop = false;
let isShuffle = false;

// Load State
function loadState() {
  const lastSong = parseInt(localStorage.getItem("player-songIndex"));
  if (!isNaN(lastSong) && lastSong >= 0 && lastSong < songs.length)
    songIndex = lastSong;

  const lastVol = parseFloat(localStorage.getItem("player-volume"));
  if (!isNaN(lastVol)) audio.volume = volumeSlider.value = lastVol;

  const theme = localStorage.getItem("player-theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
    themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
  }
}

// Save State
function saveState() {
  localStorage.setItem("player-songIndex", songIndex);
  localStorage.setItem("player-volume", audio.volume);
}

// Load Song
function loadSong(song) {
  title.textContent = song.name;
  artist.textContent = song.artist;
  cover.src = song.cover;
  audio.src = song.src;
  updatePlaylistActive();
  saveState();
}

// Play
function playSong() {
  audio.play();
  isPlaying = true;
  playBtn.innerHTML = '<i class="fas fa-pause"></i>';
}

// Pause
function pauseSong() {
  audio.pause();
  isPlaying = false;
  playBtn.innerHTML = '<i class="fas fa-play"></i>';
}

// Prev/Next/Shuffle
function prevSong() {
  if (isShuffle) randomSong();
  else songIndex = (songIndex - 1 + songs.length) % songs.length;
  loadSong(songs[songIndex]);
  playSong();
}

function nextSong() {
  if (isShuffle) randomSong();
  else songIndex = (songIndex + 1) % songs.length;
  loadSong(songs[songIndex]);
  playSong();
}

function randomSong() {
  let idx = songIndex;
  while (idx === songIndex && songs.length > 1) {
    idx = Math.floor(Math.random() * songs.length);
  }
  songIndex = idx;
}

// Progress Bar
function updateProgress() {
  if (!audio.duration) return;
  const { duration, currentTime } = audio;
  const percent = (currentTime / duration) * 100;
  progress.style.width = percent + "%";

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }
  currentTimeEl.textContent = formatTime(currentTime);
  durationEl.textContent = formatTime(duration);
}

function setProgress(e) {
  const width = this.clientWidth;
  const clickX = e.offsetX;
  const duration = audio.duration;
  audio.currentTime = (clickX / width) * duration;
}

// Volume
function setVolume(e) {
  audio.volume = e.target.value;
  saveState();
}

// Playlist
function buildPlaylist() {
  playlistEl.innerHTML = "";
  songs.forEach((song, idx) => {
    const div = document.createElement("div");
    div.classList.add("playlist-item");
    div.textContent = `${song.name} - ${song.artist}`;
    div.addEventListener("click", () => {
      songIndex = idx;
      loadSong(songs[songIndex]);
      playSong();
    });
    playlistEl.appendChild(div);
  });
}

function updatePlaylistActive() {
  const items = document.querySelectorAll(".playlist-item");
  items.forEach((item, idx) => {
    item.classList.toggle("active", idx === songIndex);
  });
}

// Loop/Shuffle
loopBtn.addEventListener("click", () => {
  isLoop = !isLoop;
  audio.loop = isLoop;
  loopBtn.style.color = isLoop ? "#667eea" : "";
});

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.style.color = isShuffle ? "#667eea" : "";
});

// Theme Toggle
themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggleBtn.innerHTML = isDark
    ? '<i class="fas fa-sun"></i>'
    : '<i class="fas fa-moon"></i>';
  localStorage.setItem("player-theme", isDark ? "dark" : "light");
});

// Keyboard Shortcuts
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  switch (e.key) {
    case " ":
      e.preventDefault();
      isPlaying ? pauseSong() : playSong();
      break;
    case "ArrowRight":
      nextSong();
      break;
    case "ArrowLeft":
      prevSong();
      break;
    case "ArrowUp":
      audio.volume = Math.min(audio.volume + 0.1, 1);
      volumeSlider.value = audio.volume;
      saveState();
      break;
    case "ArrowDown":
      audio.volume = Math.max(audio.volume - 0.1, 0);
      volumeSlider.value = audio.volume;
      saveState();
      break;
    case "l":
    case "L":
      isLoop = !isLoop;
      audio.loop = isLoop;
      loopBtn.style.color = isLoop ? "#667eea" : "";
      break;
    case "s":
    case "S":
      isShuffle = !isShuffle;
      shuffleBtn.style.color = isShuffle ? "#667eea" : "";
      break;
  }
});

// Events
playBtn.addEventListener("click", () => {
  isPlaying ? pauseSong() : playSong();
});
prevBtn.addEventListener("click", prevSong);
nextBtn.addEventListener("click", nextSong);
audio.addEventListener("timeupdate", updateProgress);
progressContainer.addEventListener("click", setProgress);
volumeSlider.addEventListener("input", setVolume);
audio.addEventListener("ended", () => {
  if (isLoop) playSong();
  else nextSong();
});

// Init
buildPlaylist();
loadState();
loadSong(songs[songIndex]);
updatePlaylistActive();
audio.volume = volumeSlider.value = audio.volume || 1;
