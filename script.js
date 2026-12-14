
// DOUBLY LINKED LIST NODE
class Node {
  constructor(song, artist, url) {
    this.song = song;
    this.artist = artist;
    this.url = url;
    this.prev = null;
    this.next = null;
  }
}

// LINKED LIST
class Playlist {
  constructor() {
    this.head = null;
    this.tail = null;
    this.current = null;
  }

  insert(song, artist, url) {
    let newNode = new Node(song, artist, url);

    if (this.head === null) {
      this.head = this.tail = newNode;
      this.current = newNode;
    } else {
      newNode.prev = this.tail;
      this.tail.next = newNode;
      this.tail = newNode;
    }
  }

  delete(song) {
    let temp = this.head;

    while (temp !== null && temp.song !== song) {
      temp = temp.next;
    }

    if (temp === null) return false;

    if (temp.prev) temp.prev.next = temp.next;
    else this.head = temp.next;

    if (temp.next) temp.next.prev = temp.prev;
    else this.tail = temp.prev;

    if (this.current === temp) {
      this.current = temp.next || temp.prev;
    }

    if (!this.head) {
      this.tail = null;
      this.current = null;
    }

    return true;
  }

  forward() {
    if (this.current && this.current.next) {
      this.current = this.current.next;
    }
    return this.current;
  }

  backward() {
    if (this.current && this.current.prev) {
      this.current = this.current.prev;
    }
    return this.current;
  }
}

const playlist = new Playlist();

// YOUTUBE PLAYER
let youtubePlayer = null;
let youtubeReady = false;
let pendingVideoId = null;
let pendingAutoplay = false;

// LOAD YOUTUBE API
let tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);

// YOUTUBE API CALLBACK
window.onYouTubeIframeAPIReady = function () {
  youtubePlayer = new YT.Player("youtubePlayer", {
    height: "200",
    width: "100%",
    videoId: "",
    playerVars: {
      playsinline: 1,
      rel: 0
    },
    events: {
      onReady: function () {
        youtubeReady = true;

        if (pendingVideoId) {
          if (pendingAutoplay) {
            youtubePlayer.loadVideoById(pendingVideoId);
          } else {
            youtubePlayer.cueVideoById(pendingVideoId);
          }
        }
      },

      onStateChange: function (event) {
        // Automatically play next song when current song ends
        if (event.data === YT.PlayerState.ENDED) {
          nextSong();
        }
      }
    }
  });
};

// EXTRACT YOUTUBE VIDEO ID
function getYouTubeID(url) {
  try {
    let link = new URL(url);
    let id = "";

    if (link.hostname.includes("youtu.be")) {
      id = link.pathname.slice(1);
    } else if (link.searchParams.get("v")) {
      id = link.searchParams.get("v");
    } else {
      let parts = link.pathname.split("/");
      let index = parts.findIndex(part =>
        ["embed", "shorts", "live"].includes(part)
      );

      if (index !== -1) id = parts[index + 1];
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;

  } catch (error) {
    return null;
  }
}

// INSERT SONG
function insertSong() {
  let name = document.getElementById("songName").value.trim();
  let artist = document.getElementById("artistName").value.trim();
  let url = document.getElementById("songURL").value.trim();

  if (!name || !artist || !url) {
    alert("Enter song name, artist and YouTube URL!");
    return;
  }

  if (!getYouTubeID(url)) {
    alert("Please enter a valid YouTube video link!");
    return;
  }

  playlist.insert(name, artist, url);

  document.getElementById("songName").value = "";
  document.getElementById("artistName").value = "";
  document.getElementById("songURL").value = "";

  displayPlaylist();

  if (playlist.current && playlist.current.song === name) {
    loadSong(false);
  }
}

// DELETE SONG
function deleteSong(name) {
  let temp = playlist.head;
  let target = null;

  while (temp) {
    if (temp.song === name) {
      target = temp;
      break;
    }
    temp = temp.next;
  }

  if (!target) {
    alert("Song not found");
    return;
  }

  let wasCurrent = target === playlist.current;

  playlist.delete(name);

  if (wasCurrent) loadSong(false);

  displayPlaylist();
}

// DISPLAY PLAYLIST
function displayPlaylist() {
  let temp = playlist.head;
  let output = document.getElementById("playlist");

  output.innerHTML = "";

  while (temp !== null) {
    let songNode = temp;
    let div = document.createElement("div");
    div.className = "song";

    if (songNode === playlist.current) {
      div.classList.add("active");
    }

    let info = document.createElement("span");
    info.className = "song-info";
    info.textContent = songNode.song + " - " + songNode.artist;

    let controls = document.createElement("div");

    let play = document.createElement("button");
    play.textContent = "Play";
    play.onclick = function () {
      playlist.current = songNode;
      loadSong(true);
      displayPlaylist();
    };

    let remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = function () {
      deleteSong(songNode.song);
    };

    controls.append(play, remove);
    div.append(info, controls);
    output.appendChild(div);

    temp = temp.next;
  }

  updateVisualization();
}

// LOAD CURRENT SONG
function loadSong(autoplay = false) {
  if (!playlist.current) {
    document.getElementById("currentSong").textContent =
      "No song selected";

    document.getElementById("currentArtist").textContent =
      "Add songs to begin";

    pendingVideoId = null;

    if (youtubeReady) youtubePlayer.stopVideo();

    return;
  }

  document.getElementById("currentSong").textContent =
    playlist.current.song;

  document.getElementById("currentArtist").textContent =
    playlist.current.artist;

  let videoId = getYouTubeID(playlist.current.url);

  if (!videoId) {
    alert("This song does not have a valid YouTube link.");
    return;
  }

  pendingVideoId = videoId;
  pendingAutoplay = autoplay;

  if (youtubeReady) {
    if (autoplay) {
      youtubePlayer.loadVideoById(videoId);
    } else {
      youtubePlayer.cueVideoById(videoId);
    }
  }
}

// PLAY / PAUSE
function playPause() {
  if (!playlist.current) {
    alert("Add a song first!");
    return;
  }

  if (!getYouTubeID(playlist.current.url)) {
    alert("Add a valid YouTube link!");
    return;
  }

  if (!youtubeReady) {
    pendingAutoplay = true;
    pendingVideoId = getYouTubeID(playlist.current.url);
    return;
  }

  let state = youtubePlayer.getPlayerState();

  if (state === YT.PlayerState.PLAYING) {
    youtubePlayer.pauseVideo();
  } else {
    youtubePlayer.loadVideoById(
      getYouTubeID(playlist.current.url)
    );
  }
}

// NEXT SONG
function nextSong() {
  if (playlist.forward()) {
    loadSong(true);
    displayPlaylist();
  }
}

// PREVIOUS SONG
function previousSong() {
  if (playlist.backward()) {
    loadSong(true);
    displayPlaylist();
  }
}

// LINKED LIST VISUALIZATION
function updateVisualization() {
  let temp = playlist.head;
  let songs = [];

  while (temp !== null) {
    songs.push(temp.song);
    temp = temp.next;
  }

  document.getElementById("listView").textContent =
    songs.length
      ? "NULL ⇄ " + songs.join(" ⇄ ") + " ⇄ NULL"
      : "NULL ⇄ Empty ⇄ NULL";

  document.getElementById("headTail").textContent =
    "HEAD: " + (playlist.head?.song || "NULL") +
    " | TAIL: " + (playlist.tail?.song || "NULL");
}

displayPlaylist();
loadSong();
