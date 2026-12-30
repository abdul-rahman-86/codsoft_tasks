
// Audio element ko select kiya
const audio = document.getElementById("audio");

// Buttons aur elements select kiye
const playBtn = document.getElementById("play");
const nextBtn = document.getElementById("next");
const previousBtn = document.getElementById("previous");

const title = document.getElementById("song-title");
const artist = document.getElementById("artist");
const cover = document.getElementById("cover");

const progress = document.getElementById("progress");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

const volume = document.getElementById("volume");
const muteBtn = document.getElementById("mute");

const playlist = document.getElementById("playlist");
const favoriteBtn = document.getElementById("favorite");

const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");


// Songs ki list
// Apni MP3 files songs folder mein rakhna

const songs = [

    {
        title: "Night Changes",
        artist: "One Direction",
        src: "songs/song1.mp3",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500"
    },

    {
        title: "Perfect",
        artist: "Ed Sheeran",
        src: "songs/song2.mp3",
        cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500"
    },

    {
        title: "Memories",
        artist: "Maroon 5",
        src: "songs/song3.mp3",
        cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500"
    }

];


// Starting song index
let songIndex = 0;

let isShuffle = false;
let repeatMode = 0;

// 0 = Off
// 1 = Repeat one
// 2 = Repeat all

let favorites = [];


// Song load karne ka function
function loadSong(index) {

    const song = songs[index];

    title.innerText = song.title;
    artist.innerText = song.artist;

    cover.src = song.cover;

    audio.src = song.src;

    updatePlaylist();

}


// Play music
function playSong() {

    audio.play();

    playBtn.innerText = "⏸";

}


// Pause music
function pauseSong() {

    audio.pause();

    playBtn.innerText = "▶";

}


// Play/Pause button
playBtn.addEventListener("click", () => {

    if (audio.paused) {

        playSong();

    } else {

        pauseSong();

    }

});


// Next song
function nextSong() {

    if (isShuffle && songs.length > 1) {

        let randomIndex;

        do {
            randomIndex = Math.floor(Math.random() * songs.length);
        } while (randomIndex === songIndex);

        songIndex = randomIndex;

    } else {

        songIndex++;

        if (songIndex >= songs.length) {
            songIndex = 0;
        }

    }

    loadSong(songIndex);
    playSong();

}


// Previous song
function previousSong() {

    songIndex--;

    if (songIndex < 0) {
        songIndex = songs.length - 1;
    }

    loadSong(songIndex);
    playSong();

}


nextBtn.addEventListener("click", nextSong);

previousBtn.addEventListener("click", previousSong);


// Song complete hone par next song
audio.addEventListener("ended", () => {

    if (repeatMode === 1) {

        audio.currentTime = 0;
        playSong();

    } else if (repeatMode === 2 || songIndex < songs.length - 1) {

        nextSong();

    } else {

        pauseSong();

    }

});


// Duration ko time format mein convert karna
function formatTime(time) {

    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);

    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;

}


// Audio ki duration update
audio.addEventListener("loadedmetadata", () => {

    duration.innerText = formatTime(audio.duration);

});


// Current playback time update
audio.addEventListener("timeupdate", () => {

    currentTime.innerText = formatTime(audio.currentTime);

    if (audio.duration) {

        progress.value =
            (audio.currentTime / audio.duration) * 100;

    }

});


// Seek functionality
progress.addEventListener("input", () => {

    if (audio.duration) {

        audio.currentTime =
            (progress.value / 100) * audio.duration;

    }

});


// Volume control
audio.volume = 0.7;

volume.addEventListener("input", () => {

    audio.volume = Number(volume.value);

    muteBtn.innerText = audio.volume === 0 ? "🔇" : "🔊";

});


// Mute button
muteBtn.addEventListener("click", () => {

    audio.muted = !audio.muted;

    muteBtn.innerText = audio.muted ? "🔇" : "🔊";

});


// Shuffle button
shuffleBtn.addEventListener("click", () => {

    isShuffle = !isShuffle;

    shuffleBtn.style.color =
        isShuffle ? "#c084fc" : "white";

});


// Repeat button
repeatBtn.addEventListener("click", () => {

    repeatMode = (repeatMode + 1) % 3;

    repeatBtn.style.color =
        repeatMode === 0 ? "white" : "#c084fc";

    repeatBtn.innerText =
        repeatMode === 1 ? "🔂" : "🔁";

});


// Favorite functionality
favoriteBtn.addEventListener("click", () => {

    const song = songs[songIndex];

    if (favorites.includes(song.title)) {

        favorites = favorites.filter(
            name => name !== song.title
        );

    } else {

        favorites.push(song.title);

    }

    updateFavorite();

});


// Favorite button update
function updateFavorite() {

    const isFavorite =
        favorites.includes(songs[songIndex].title);

    favoriteBtn.innerText = isFavorite ? "♥" : "♡";

    favoriteBtn.classList.toggle("active", isFavorite);

}


// Playlist create karna
function updatePlaylist() {

    playlist.innerHTML = "";

    songs.forEach((song, index) => {

        const item = document.createElement("div");

        item.className = "song-item";

        if (index === songIndex) {
            item.classList.add("active");
        }

        item.innerHTML = `

            <img src="${song.cover}" alt="Album">

            <div>
                <strong>${song.title}</strong>
                <p>${song.artist}</p>
            </div>

        `;

        item.addEventListener("click", () => {

            songIndex = index;

            loadSong(songIndex);

            playSong();

        });

        playlist.appendChild(item);

    });

    updateFavorite();

}


// First song load
loadSong(songIndex);
