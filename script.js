
class Node {
    constructor(song, artist, url) {
        this.song = song;
        this.artist = artist;
        this.url = url;
        this.prev = null;
        this.next = null;
    }
}

let head = null;
let tail = null;
let current = null;
let player = null;
let playerReady = false;

function getVideoId(url) {
    try {
        let link = new URL(url);
        if (link.hostname.includes("youtu.be")) {
            return link.pathname.substring(1);
        }
        return link.searchParams.get("v") ||
            link.pathname.split("/").filter(Boolean).pop();
    } catch {
        return null;
    }
}

function insertSong() {
    let song = document.getElementById("songName").value.trim();
    let artist = document.getElementById("artistName").value.trim();
    let url = document.getElementById("songURL").value.trim();

    if (!song || !artist || !url) {
        alert("Please enter song name, artist and YouTube URL.");
        return;
    }

    let newNode = new Node(song, artist, url);

    if (head === null) {
        head = tail = current = newNode;
    } else {
        tail.next = newNode;
        newNode.prev = tail;
        tail = newNode;
    }

    document.getElementById("songName").value = "";
    document.getElementById("artistName").value = "";
    document.getElementById("songURL").value = "";

    displayPlaylist();
    updateVisualization();
}

function loadYouTubeAPI() {
    let tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("youtubePlayer", {
        height: "250",
        width: "100%",
        videoId: "",
        events: {
            onReady: function () {
                playerReady = true;
            },
            onStateChange: onPlayerStateChange
        }
    });
};

function loadSong(node) {
    if (!node) return;

    current = node;

    document.getElementById("currentSong").innerText = node.song;
    document.getElementById("currentArtist").innerText = node.artist;

    if (playerReady) {
        let videoId = getVideoId(node.url);
        if (videoId) {
            player.loadVideoById(videoId);
        }
    }

    displayPlaylist();
    updateVisualization();
}

function playPause() {
    if (!current) return;

    if (!playerReady) {
        alert("YouTube player is still loading. Please try again.");
        return;
    }

    let state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING ||
        state === YT.PlayerState.BUFFERING) {
        player.pauseVideo();
    } else {
        let videoId = getVideoId(current.url);
        if (videoId) {
            player.loadVideoById(videoId);
        }
    }
}

function onPlayerStateChange(event) {
    document.getElementById("playButton").innerText =
        event.data === YT.PlayerState.PLAYING ? "⏸" : "▶";

    if (event.data === YT.PlayerState.ENDED) {
        nextSong();
    }
}

function nextSong() {
    if (current && current.next) {
        loadSong(current.next);
    }
}

function previousSong() {
    if (current && current.prev) {
        loadSong(current.prev);
    }
}

function deleteSong(node) {
    if (!node) return;

    let wasCurrent = (node === current);

    if (wasCurrent && playerReady) {
        player.stopVideo();
    }

    // Connect previous node to next node
    if (node.prev !== null) {
        node.prev.next = node.next;
    } else {
        head = node.next;
    }

    // Connect next node to previous node
    if (node.next !== null) {
        node.next.prev = node.prev;
    } else {
        tail = node.prev;
    }

    // Select another song if current song was deleted
    if (wasCurrent) {
        current = node.next || node.prev || null;
    }

    node.prev = null;
    node.next = null;

    if (current !== null) {
        loadSong(current);
    } else {
        document.getElementById("currentSong").innerText = "No song selected";
        document.getElementById("currentArtist").innerText = "";
        document.getElementById("playButton").innerText = "▶";
    }

    displayPlaylist();
    updateVisualization();
}
function displayPlaylist() {
    let playlist = document.getElementById("playlist");
    playlist.innerHTML = "";

    let temp = head;
    let index = 0;

    while (temp) {
        let songNode = temp;
        let item = document.createElement("div");
        item.className = "song-item";

        let details = document.createElement("span");
        details.innerText = songNode.song + " - " + songNode.artist;

        let playBtn = document.createElement("button");
        playBtn.innerText = "Play";
        playBtn.onclick = function () {
            loadSong(songNode);
        };

        let deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.onclick = function () {
            deleteSong(index);
        };

        item.appendChild(details);
        item.appendChild(playBtn);
        item.appendChild(deleteBtn);
        playlist.appendChild(item);

        temp = temp.next;
        index++;
    }
}

function updateVisualization() {
    let area = document.getElementById("visualization");
    area.innerHTML = "";

    if (!head) {
        area.innerText = "No songs added yet.";
        return;
    }

    let temp = head;
    let diagram = document.createElement("div");
    diagram.className = "diagram";

    while (temp) {
        let nodeBox = document.createElement("div");
        nodeBox.className = "node";

        if (temp === current) {
            nodeBox.classList.add("active");
        }

        nodeBox.innerHTML =
            "<div>PREV: " + (temp.prev ? "●" : "NULL") + "</div>" +
            "<strong>" + temp.song + "</strong>" +
            "<div>NEXT: " + (temp.next ? "●" : "NULL") + "</div>";

        diagram.appendChild(nodeBox);

        if (temp.next) {
            let arrow = document.createElement("span");
            arrow.className = "arrow";
            arrow.innerText = "⇄";
            diagram.appendChild(arrow);
        }

        temp = temp.next;
    }

    area.appendChild(diagram);
}
    
displayPlaylist();
updateVisualization();
loadYouTubeAPI();
