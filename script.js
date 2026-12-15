
let head = null;
let tail = null;
let current = null;
let player = null;
let playerReady = false;

// Doubly Linked List Node
class Node {
    constructor(song, artist, url) {
        this.song = song;
        this.artist = artist;
        this.url = url;
        this.prev = null;
        this.next = null;
    }
}

// Extract YouTube Video ID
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

// Insert Song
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

    if (current === newNode) {
        loadSong(newNode);
    }
}

// Load YouTube API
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

// Create YouTube Player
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

                if (current) {
                    loadSong(current);
                }
            },
            onStateChange: onPlayerStateChange
        }
    });
}

// Load selected song
function loadSong(node) {
    if (!node) return;

    current = node;

    document.getElementById("currentSong").textContent = node.song;
    document.getElementById("currentArtist").textContent = node.artist;

    displayPlaylist();
    updateVisualization();

    if (playerReady) {
        const videoId = getVideoId(node.url);
        player.loadVideoById(videoId);
    }

    document.getElementById("playButton").textContent = "⏸";
}

// Play / Pause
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

// Synchronize top button with YouTube player
function onPlayerStateChange(event) {
    const button = document.getElementById("playButton");

    if (event.data === YT.PlayerState.PLAYING) {
        button.textContent = "⏸";
    } else {
        button.textContent = "▶";
    }

    if (event.data === YT.PlayerState.ENDED) {
        nextSong();
    }
}

// Next Song
function nextSong() {
    if (!current || !current.next) {
        alert("No next song available.");
        return;
    }

    loadSong(current.next);
}

// Previous Song
function previousSong() {
    if (!current || !current.prev) {
        alert("No previous song available.");
        return;
    }

    loadSong(current.prev);
}

// Delete Song
function deleteSong(index) {
    let temp = head;
    let count = 0;

    while (temp && count < index) {
        temp = temp.next;
        count++;
    }

    if (!temp) return;

    const deleted = temp;

    if (deleted.prev) {
        deleted.prev.next = deleted.next;
    } else {
        head = deleted.next;
    }

    if (deleted.next) {
        deleted.next.prev = deleted.prev;
    } else {
        tail = deleted.prev;
    }

    if (current === deleted) {
        current = deleted.next || deleted.prev || null;

        if (current) {
            loadSong(current);
        } else {
            if (playerReady) player.stopVideo();

            document.getElementById("currentSong").textContent =
                "No Song Selected";

            document.getElementById("currentArtist").textContent =
                "Select a song from your playlist";

            document.getElementById("playButton").textContent = "▶";
        }
    }

    displayPlaylist();
    updateVisualization();
}

// Display Playlist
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

        const playButton = document.createElement("button");
        playButton.textContent = "Select";
        playButton.onclick = function () {
            loadSong(node);
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = function () {
            deleteSong(index);
        };

        controls.appendChild(playButton);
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

// Linked List Visualization
function updateVisualization() {
    const area = document.getElementById("visualization");
    area.innerHTML = "";

    if (!head) {
        area.textContent = "No songs added yet.";
        return;
    }

    let temp = head;

    while (temp) {
        const nodeBox = document.createElement("span");
        nodeBox.className = "node";
        nodeBox.textContent = temp.song;

        if (temp === current) {
            nodeBox.style.outline = "3px solid white";
        }

        area.appendChild(nodeBox);

        if (temp.next) {
            const arrow = document.createElement("span");
            arrow.className = "arrow";
            arrow.textContent = " ⇄ ";
            area.appendChild(arrow);
        }

        temp = temp.next;
    }
}

// Initial setup
updateVisualization();
loadYouTubeAPI();
