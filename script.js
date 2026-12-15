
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

// Insert Song
function insertSong() {
    const song = document.getElementById("songName").value.trim();
    const artist = document.getElementById("artistName").value.trim();
    const url = document.getElementById("songURL").value.trim();

    if (!song || !artist || !url) {
        alert("Please enter song name, artist and YouTube URL.");
        return;
    }

    const videoId = getVideoId(url);

    if (!videoId) {
        alert("Please enter a valid YouTube URL.");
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

// Load YouTube API
function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
        createPlayer();
        return;
    }

    if (document.getElementById("youtube-api-script")) return;

    const tag = document.createElement("script");
    tag.id = "youtube-api-script";
    tag.src = "https://www.youtube.com/iframe_api";

    document.head.appendChild(tag);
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
            playsinline: 1,
            controls: 1,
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

// Load Song
function loadSong(node) {
    if (!node) return;

    current = node;

    document.getElementById("currentSong").textContent = node.song;
    document.getElementById("currentArtist").textContent = node.artist;

    displayPlaylist();

    if (playerReady) {
        const videoId = getVideoId(node.url);
        if (videoId) {
            player.loadVideoById(videoId);
        }
    }
}

// Play / Pause
function playPause() {
    if (!playerReady || !current) {
        alert("Please add and select a song first.");
        return;
    }

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
}

// Update Play/Pause Button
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
        alert("This is the last song.");
        return;
    }

    loadSong(current.next);
}

// Previous Song
function previousSong() {
    if (!current || !current.prev) {
        alert("This is the first song.");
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
        const item = document.createElement("div");
        item.className = "song-item";

        if (temp === current) {
            item.classList.add("active");
        }

        const details = document.createElement("span");
        details.textContent = "🎵 " + temp.song + " - " + temp.artist;

        const buttons = document.createElement("div");

        const playButton = document.createElement("button");
        playButton.textContent = "Play";
        playButton.onclick = () => loadSong(temp);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteSong(index);

        buttons.appendChild(playButton);
        buttons.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(buttons);

        playlist.appendChild(item);

        temp = temp.next;
        index++;
    }

    if (head === null) {
        playlist.textContent = "Your playlist is empty.";
    }
}

// Linked List Visualization
function updateVisualization() {
    const area = document.getElementById("visualization");
    area.innerHTML = "";

    let temp = head;

    if (!temp) {
        area.textContent = "No songs in the linked list.";
        return;
    }

    while (temp) {
        const node = document.createElement("span");

        node.style.display = "inline-block";
        node.style.background = "#1db954";
        node.style.color = "black";
        node.style.padding = "10px";
        node.style.margin = "5px";
        node.style.borderRadius = "8px";

        node.textContent = temp.song;

        area.appendChild(node);

        if (temp.next) {
            const arrow = document.createElement("span");
            arrow.textContent = " ⇄ ";
            area.appendChild(arrow);
        }

        temp = temp.next;
    }
}

// Start YouTube API
loadYouTubeAPI();
