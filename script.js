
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

  // INSERT SONG AT END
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

  // DELETE SONG
  delete(song) {
    let temp = this.head;

    while (temp !== null && temp.song !== song) {
      temp = temp.next;
    }

    if (temp === null) return false;

    if (temp.prev !== null) {
      temp.prev.next = temp.next;
    } else {
      this.head = temp.next;
    }

    if (temp.next !== null) {
      temp.next.prev = temp.prev;
    } else {
      this.tail = temp.prev;
    }

    if (this.current === temp) {
      this.current = temp.next || temp.prev;
    }

    if (this.head === null) {
      this.tail = null;
      this.current = null;
    }

    return true;
  }

  // FORWARD TRAVERSAL
  forward() {
    if (this.current && this.current.next) {
      this.current = this.current.next;
    }
    return this.current;
  }

  // BACKWARD TRAVERSAL
  backward() {
    if (this.current && this.current.prev) {
      this.current = this.current.prev;
    }
    return this.current;
  }
}

const playlist = new Playlist();

const audio = document.getElementById("audio");

// INSERTION
function insertSong() {
  let name = document.getElementById("songName").value.trim();
  let artist = document.getElementById("artistName").value.trim();
  let url = document.getElementById("songURL").value.trim();

  if (!name || !artist) {
    alert("Enter song name and artist!");
    return;
  }

  playlist.insert(name, artist, url);

  document.getElementById("songName").value = "";
  document.getElementById("artistName").value = "";
  document.getElementById("songURL").value = "";

  displayPlaylist();
}

// DELETION
function deleteSong(name) {
  if (playlist.delete(name)) {
    displayPlaylist();
  } else {
    alert("Song not found");
  }
}

// DISPLAY PLAYLIST
function displayPlaylist() {
  let temp = playlist.head;
  let output = document.getElementById("playlist");

  output.innerHTML = "";

  while (temp !== null) {
    let div = document.createElement("div");
    div.className = "song";

    if (temp === playlist.current) {
      div.classList.add("active");
    }

    let info = document.createElement("span");
    info.className = "song-info";
    info.textContent = temp.song + " - " + temp.artist;

    let controls = document.createElement("div");

    let play = document.createElement("button");
    play.textContent = "Play";
    play.onclick = () => {
      playlist.current = temp;
      loadSong();
      displayPlaylist();
    };

    let remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => deleteSong(temp.song);

    controls.append(play, remove);
    div.append(info, controls);
    output.appendChild(div);

    temp = temp.next;
  }

  updateVisualization();
}

// LOAD CURRENT SONG
function loadSong() {
  if (!playlist.current) {
    document.getElementById("currentSong").textContent = "No song selected";
    document.getElementById("currentArtist").textContent = "Add songs to begin";
    audio.removeAttribute("src");
    audio.load();
    return;
  }

  document.getElementById("currentSong").textContent =
    playlist.current.song;

  document.getElementById("currentArtist").textContent =
    playlist.current.artist;

  if (playlist.current.url) {
    audio.src = playlist.current.url;
    audio.load();
  } else {
    audio.removeAttribute("src");
    audio.load();
  }
}

// PLAY / PAUSE
function playPause() {
  if (!playlist.current) {
    alert("Add a song first!");
    return;
  }

  if (!playlist.current.url) {
    alert("Add a direct audio URL to play this song.");
    return;
  }

  if (audio.paused) {
    audio.play().catch(() => alert("Audio could not be played."));
  } else {
    audio.pause();
  }
}

// NEXT SONG
function nextSong() {
  if (playlist.forward()) {
    loadSong();
    displayPlaylist();
  }
}

// PREVIOUS SONG
function previousSong() {
  if (playlist.backward()) {
    loadSong();
    displayPlaylist();
  }
}

// AUTOMATIC NEXT SONG
audio.addEventListener("ended", nextSong);

// LINKED LIST VISUALIZATION
function updateVisualization() {
  let temp = playlist.head;
  let songs = [];

  while (temp !== null) {
    songs.push(temp.song);
    temp = temp.next;
  }

  document.getElementById("listView").textContent =
    songs.length ? "NULL ⇄ " + songs.join(" ⇄ ") + " ⇄ NULL"
                 : "NULL ⇄ Empty ⇄ NULL";

  document.getElementById("headTail").textContent =
    "HEAD: " + (playlist.head?.song || "NULL") +
    " | TAIL: " + (playlist.tail?.song || "NULL");
}

displayPlaylist();
loadSong();
