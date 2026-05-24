
const songs = [
    {
        id: 1,
        name: "Lost in the City",
        artist: "Lo-Fi Beats",
        img: "https://picsum.photos/id/10/200/200", // Placeholder image
        genre: "Pop",
        source: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" // Sample audio link
    },
    {
        id: 2,
        name: "Midnight Drive",
        artist: "Synthwave Echo",
        img: "https://picsum.photos/id/20/200/200",
        genre: "Rock",
        source: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        id: 3,
        name: "Summer Breeze",
        artist: "Acoustic Vibe",
        img: "https://picsum.photos/id/30/200/200",
        genre: "Jazz",
        source: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    }
];


// App State Variables
let currentSongIndex = 0;
let activePlaylistName = "All Playlists"; // Keep track of which playlist view is open
let playlists = {
    "All Playlists": [] 
};

// DOM Target Elements
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const htmlElement = document.documentElement;
const songsList = document.getElementById("songs-list");
const genreFilter = document.getElementById("genre-filter");
const songSearchInput = document.getElementById("song-search");
const playlistSearchInput = document.getElementById("playlist-search");

const currentSongCard = document.getElementById("current-song-card");
const audioPlayer = document.getElementById("audio-player");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const createPlaylistBtn = document.getElementById("create-playlist-btn");
const newPlaylistNameInput = document.getElementById("new-playlist-name");
const playlistsList = document.getElementById("playlists-list");
const targetPlaylistSelect = document.getElementById("target-playlist");
const addToPlaylistBtn = document.getElementById("add-to-playlist-btn");
const playlistSongsList = document.getElementById("playlist-songs-list");
const currentPlaylistHeading = document.getElementById("current-playlist-heading");

/* ==========================================================================
   1. Theme Management
   ========================================================================== */
function toggleTheme() {
    const currentTheme = htmlElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";
    htmlElement.setAttribute("data-theme", newTheme);
}
themeToggleBtn.addEventListener("click", toggleTheme);

/* ==========================================================================
   2. Song Rendering & Combined Search/Genre Filter
   ========================================================================== */
function showSongs() {
    songsList.innerHTML = "";
    
    const selectedGenre = genreFilter.value;
    const searchQuery = songSearchInput.value.toLowerCase().trim();

    // Combined filter logic
    const filteredSongs = songs.filter(song => {
        const matchesGenre = (selectedGenre === "all" || song.genre === selectedGenre);
        const matchesSearch = song.name.toLowerCase().includes(searchQuery) || 
                              song.artist.toLowerCase().includes(searchQuery);
        return matchesGenre && matchesSearch;
    });

    if(filteredSongs.length === 0) {
        songsList.innerHTML = `<li class="song-item" style="cursor:default;">No songs found</li>`;
        return;
    }

    filteredSongs.forEach(song => {
        const li = document.createElement("li");
        li.className = "song-item";
        li.textContent = `${song.name} - ${song.artist} (${song.genre})`;
        
        li.addEventListener("click", () => {
            currentSongIndex = songs.findIndex(s => s.id === song.id);
            renderCurrentSong(songs[currentSongIndex]);
        });
        songsList.appendChild(li);
    });
}

// Input Event Listeners for Live Search and Filter
genreFilter.addEventListener("change", showSongs);
songSearchInput.addEventListener("input", showSongs);

/* ==========================================================================
   3. Player Controls
   ========================================================================== */
function renderCurrentSong(song) {
    if (!song) return;

    currentSongCard.innerHTML = `
        <img src="${song.img}" alt="${song.name}">
        <h3>${song.name}</h3>
        <p>Artist: ${song.artist}</p>
    `;

    audioPlayer.src = song.source;
    audioPlayer.play().catch(() => console.log("Playback interaction pending..."));
}

nextBtn.addEventListener("click", () => {
    currentSongIndex = (currentSongIndex + 1) % songs.length;
    renderCurrentSong(songs[currentSongIndex]);
});

prevBtn.addEventListener("click", () => {
    currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    renderCurrentSong(songs[currentSongIndex]);
});

/* ==========================================================================
   4. Playlist Management (Search, Create, Add, Remove)
   ========================================================================== */

// Render Playlists Directory lists with search filtering
function updatePlaylistUI() {
    playlistsList.innerHTML = "";
    targetPlaylistSelect.innerHTML = "";
    
    const searchQuery = playlistSearchInput.value.toLowerCase().trim();

    Object.keys(playlists).forEach(playlistName => {
        // Dropdown populates all choices regardless of directory text searches
        const option = document.createElement("option");
        option.value = playlistName;
        option.textContent = playlistName;
        targetPlaylistSelect.appendChild(option);

        // Filter the visual playlist sidebar directory
        if (playlistName.toLowerCase().includes(searchQuery)) {
            const li = document.createElement("li");
            li.textContent = playlistName;
            li.style.cursor = "pointer";
            
            li.addEventListener("click", () => {
                activePlaylistName = playlistName;
                renderPlaylistSong(playlistName);
            });
            playlistsList.appendChild(li);
        }
    });
}

playlistSearchInput.addEventListener("input", updatePlaylistUI);

function createPlaylist() {
    const name = newPlaylistNameInput.value.trim();
    if (!name) return alert("Please enter a playlist name!");
    if (playlists[name]) return alert("Playlist already exists!");

    playlists[name] = []; 
    newPlaylistNameInput.value = "";
    updatePlaylistUI();
}
createPlaylistBtn.addEventListener("click", createPlaylist);

function addToPlaylist() {
    const selectedPlaylist = targetPlaylistSelect.value;
    const currentSong = songs[currentSongIndex];

    if (playlists[selectedPlaylist].some(s => s.id === currentSong.id)) {
        return alert("Song is already in this playlist!");
    }

    playlists[selectedPlaylist].push(currentSong);
    
    // If we're currently looking at this playlist, refresh its view right away
    if (activePlaylistName === selectedPlaylist) {
        renderPlaylistSong(selectedPlaylist);
    }
    alert(`Added "${currentSong.name}" to ${selectedPlaylist}`);
}
addToPlaylistBtn.addEventListener("click", addToPlaylist);

// Task 2: Render playlist songs equipped with a custom Remove callback
function renderPlaylistSong(playlistName) {
    activePlaylistName = playlistName;
    currentPlaylistHeading.textContent = `Songs in "${playlistName}"`;
    playlistSongsList.innerHTML = "";
    
    const targetedTracks = playlists[playlistName];

    if (!targetedTracks || targetedTracks.length === 0) {
        playlistSongsList.innerHTML = "<li style='padding: 10px; color: var(--text-muted);'>No songs here yet.</li>";
        return;
    }

    targetedTracks.forEach((song, index) => {
        const li = document.createElement("li");
        li.className = "song-item";
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        li.style.alignItems = "center";

        // Title and meta wrapper
        const infoSpan = document.createElement("span");
        infoSpan.textContent = `${song.name} - ${song.artist}`;
        infoSpan.style.flex = "1";
        infoSpan.addEventListener("click", () => {
            currentSongIndex = songs.findIndex(s => s.id === song.id);
            renderCurrentSong(song);
        });

        // Dynamic Task Addition: Remove button
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "✕";
        removeBtn.style.padding = "4px 10px";
        removeBtn.style.marginLeft = "10px";
        removeBtn.style.background = "#e63946"; // Clean red delete accent
        removeBtn.style.fontSize = "0.75rem";
        
        removeBtn.addEventListener("click", (event) => {
            event.stopPropagation(); // Stops the song from playing when clicking delete
            removeSongFromPlaylist(playlistName, index);
        });

        li.appendChild(infoSpan);
        li.appendChild(removeBtn);
        playlistSongsList.appendChild(li);
    });
}

// Function to handle array deletion logic
function removeSongFromPlaylist(playlistName, trackIndex) {
    playlists[playlistName].splice(trackIndex, 1);
    // Rerender view to reflect live shifts
    renderPlaylistSong(playlistName);
}

/* ==========================================================================
   5. App Initialization
   ========================================================================== */
showSongs();
updatePlaylistUI();
renderCurrentSong(songs[currentSongIndex]);
renderPlaylistSong(activePlaylistName);