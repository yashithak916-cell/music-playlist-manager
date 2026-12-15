
let head = null;
let tail = null;
let current = null;
let player = null;
let playerReady = false;

class Node {
    constructor(song, artist, url) {
        this.song = song;
        this.artist = artist;
        this.url = url;
        this.prev = null;
        this.next = null;
    }
}

function getVideoId(url) {
    try {
        const parsed = new URL(url);

        if (parsed.hostname.includes("youtu.be")) {
            return parsed.pathname.substring(1);
        }

        if (parsed.hostname.includes("youtube.com")) {
            if (parsed.pathname === "/watch") {
                return parsed.searchParams.get("v");
            }

            const parts = parsed.pathname.split("/");
            if (["embed", "shorts", "live"].includes(parts[1])) {
                return parts[2];
            }
        }
    } catch (error) {
        return null;
    }

    return null;
}

function insertSong() {
    const song = document.getElementById("songName").value.trim();
    const artist = document.getElementById("artistName").value.trim();
    const url = document.getElementById("songURL").value.trim();

    if (!song || !artist || !url) {
        alert("Please enter all song details.");
        return;
    }

    if (!getVideoId(url)) {
        alert("Enter a valid YouTube URL.");
        return;
    }

    const newNode = new Node(song, artist, url);

    if (!head) {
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

    if (current === newNode) {
        loadSong(newNode);
    }
}

function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
        createPlayer();
        return;
    }

    if (document.getElementById("youtube-api-script")) return;

    const script = document.createElement("script");
    script.id = "youtube-api-script";
    script.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(script);
}

window.onYouTubeIframeAPIReady = function () {
    createPlayer();
};

function createPlayer() {
    if (player) return;

    player = new YT.Player("youtubePlayer", {
        height: "366",
        width: "650",
        videoId: "",
        playerVars: {
            controls: 1,
            playsinline: 1,
            rel: 0
        },
        events: {
            onReady: function () {
                playerReady = true;
                if (current) loadSong(current);
            },
            onStateChange: onPlayerStateChange
        }
    });
}

function loadSong(node) {
    if (!node) return;

    current = node;

    document.getElementById("currentSong").textContent = node.song;
    document.getElementById("currentArtist").textContent = node.artist;

    displayPlaylist();
    updateVisualization();

    if (playerReady) {
        player.loadVideoById(getVideoId(node.url));
    }
}

function playPause() {
    if (!current || !playerReady) {
        alert("Please select a song first.");
        return;
    }

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING ||
        state === YT.PlayerState.BUFFERING) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
}

function onPlayerStateChange(event) {
    const button = document.getElementById("playButton");

    button.textContent =
        event.data === YT.PlayerState.PLAYING ? "⏸" : "▶";

    if (event.data === YT.PlayerState.ENDED) {
        nextSong();
    }
}

function nextSong() {
    if (!current || !current.next) {
        alert("No next song available.");
        return;
    }

    loadSong(current.next);
}

function previousSong() {
    if (!current || !current.prev) {
        alert("No previous song available.");
        return;
    }

    loadSong(current.prev);
}

function deleteSong(index) {
    let temp = head;

    for (let i = 0; i < index; i++) {
        if (temp === null) return;
        temp = temp.next;
    }

    if (temp === null) return;

    // If deleting the current song, stop playback
    if (temp === current && player && playerReady) {
        player.stopVideo();
        current = null;
    }

    // Update previous node
    if (temp.prev !== null) {
        temp.prev.next = temp.next;
    } else {
        head = temp.next;
    }

    // Update next node
    if (temp.next !== null) {
        temp.next.prev = temp.prev;
    } else {
        tail = temp.prev;
    }

    // Update current song if needed
    if (current === null) {
        current = head;
    }

    if (current === temp) {
        current = head;
    }

    displayPlaylist();
    updateVisualization();

    if (current !== null) {
        loadSong(current);
    } else {
        document.getElementById("currentSong").innerText = "No song selected";
        document.getElementById("currentArtist").innerText = "";
    }
}
function displayPlaylist() {
    const playlist = document.getElementById("playlist");
    playlist.innerHTML = "";

    let temp = head;
    let index = 0;

    while (temp) {
        const node = temp;
        const item = document.createElement("div");
        item.className = "song-item";

        if (node === current) {
            item.classList.add("active");
        }

        const details = document.createElement("span");
        details.textContent = "🎵 " + node.song + " - " + node.artist;

        const controls = document.createElement("div");

        const selectButton = document.createElement("button");
        selectButton.textContent = "Select";
        selectButton.onclick = function () {
            loadSong(node);
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = function () {
            deleteSong(index);
        };

        controls.appendChild(selectButton);
        controls.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(controls);
        playlist.appendChild(item);

        temp = temp.next;
        index++;
    }

    if (!head) {
        playlist.textContent = "Your playlist is empty.";
    }
}

// FIXED LINKED LIST VISUALIZATION
function updateVisualization() {
    const area = document.getElementById("visualization");

    if (!area) {
        console.error("Visualization element not found!");
        return;
    }

    area.innerHTML = "";

    const heading = document.createElement("p");
    heading.textContent = "HEAD → First Node → Last Node ← TAIL";
    heading.style.color = "#1db954";
    heading.style.fontWeight = "bold";
    heading.style.marginBottom = "15px";
    area.appendChild(heading);

    if (!head) {
        const empty = document.createElement("p");
        empty.textContent = "No songs added yet.";
        empty.style.color = "#aaa";
        area.appendChild(empty);
        return;
    }

    const diagram = document.createElement("div");
    diagram.style.display = "flex";
    diagram.style.flexWrap = "wrap";
    diagram.style.alignItems = "center";
    diagram.style.gap = "8px";
    diagram.style.padding = "12px 0";

    let temp = head;
    let count = 0;

    while (temp) {
        const nodeBox = document.createElement("div");

        nodeBox.style.background = temp === current ? "#1db954" : "#303030";
        nodeBox.style.color = temp === current ? "#000" : "#fff";
        nodeBox.style.border = "2px solid #1db954";
        nodeBox.style.borderRadius = "10px";
        nodeBox.style.padding = "12px";
        nodeBox.style.minWidth = "120px";
        nodeBox.style.textAlign = "center";

        const songName = document.createElement("div");
        songName.textContent = temp.song;
        songName.style.fontWeight = "bold";

        const prevText = document.createElement("small");
        prevText.textContent = "PREV: " + (temp.prev ? "●" : "NULL");

        const nextText = document.createElement("small");
        nextText.textContent = "NEXT: " + (temp.next ? "●" : "NULL");

        nodeBox.appendChild(prevText);
        nodeBox.appendChild(document.createElement("br"));
        nodeBox.appendChild(songName);
        nodeBox.appendChild(document.createElement("br"));
        nodeBox.appendChild(nextText);

        diagram.appendChild(nodeBox);

        if (temp.next) {
            const arrow = document.createElement("span");
            arrow.textContent = " ⇄ ";
            arrow.style.color = "#1db954";
            arrow.style.fontSize = "25px";
            diagram.appendChild(arrow);
        }

        temp = temp.next;
        count++;
    }

    area.appendChild(diagram);

    const total = document.createElement("p");
    total.textContent = "Total Nodes: " + count;
    total.style.color = "#1db954";
    total.style.marginTop = "15px";

    area.appendChild(total);
}

// Initial display
displayPlaylist();
updateVisualization();
loadYouTubeAPI();
