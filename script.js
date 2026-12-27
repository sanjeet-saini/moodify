var audio = new Audio()
var audioContext
var analyser
var sourceNode
var frequencyData

// DOM elements used by the player UI, playlist, mood engine, and visual effects.
var allsong = document.querySelector("#allsong")
var selectedsong = 0
var discArt = document.querySelector("#disc-art")
var play = document.querySelector(".playbtn")
var back = document.querySelector(".backward")
var forward = document.querySelector(".forward")
var currentTitle = document.querySelector("#current-title")
var currentSubtitle = document.querySelector("#current-subtitle")
var playerFavorite = document.querySelector("#player-favorite")
var currentTime = document.querySelector("#current-time")
var totalTime = document.querySelector("#total-time")
var progress = document.querySelector("#progress")
var playlistTitle = document.querySelector("#playlist-title")
var confidenceScore = document.querySelector("#confidence-score")
var aiInsight = document.querySelector("#ai-insight")
var moodForm = document.querySelector("#mood-form")
var moodInput = document.querySelector("#mood-input")
var emojiGrid = document.querySelector("#emoji-grid")
var moodChips = document.querySelector("#mood-chips")
var recommendations = document.querySelector("#recommendations")
var categoryTabs = document.querySelector("#category-tabs")
var categoryCards = document.querySelector("#category-cards")
var songSearch = document.querySelector("#song-search")
var voiceBtn = document.querySelector("#voice-btn")
var volumeSlider = document.querySelector("#volume-slider")
var volumeIcon = document.querySelector("#volume-icon")
var visualizer = document.querySelector("#visualizer")
var visualizerCtx = visualizer.getContext("2d")
var particleCanvas = document.querySelector("#mood-particles")
var particleCtx = particleCanvas.getContext("2d")
var miniArt = document.querySelector("#mini-art")
var miniTitle = document.querySelector("#mini-title")
var miniPlay = document.querySelector("#mini-play")
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
var moodColors = {}
var loadedSong = -1
var isPlaying = false
var activeMood = "bhakti"
var activeCategory = "all"
var searchQuery = ""
var particles = []
var gestureStartX = 0
var listeningStats = JSON.parse(localStorage.getItem("moodsync-stats") || "{}")
var savedVolume = Number(localStorage.getItem("moodsync-volume") || 80)
var favoriteSongs = JSON.parse(localStorage.getItem("moodsync-favorites") || "[]")

// Mood profiles drive AI text detection, UI labels, recommendation chips, and theme text.
var moodProfiles = {
    chill: {
        label: "Chill / Relax",
        name: "Chill",
        icon: "fa-mug-hot",
        words: ["chill", "relax", "calm", "peace", "soft", "slow", "tired", "rest"],
        chips: ["ambient waves", "slow particles", "soft glow"],
        insight: "AI softened the atmosphere for relaxed breathing and low-energy listening.",
    },
    sad: {
        label: "Sad / Emotional",
        name: "Sad",
        icon: "fa-heart-crack",
        words: ["sad", "lonely", "alone", "cry", "heartbreak", "miss", "emotional", "broken", "hurt"],
        chips: ["cinematic rain", "glass blur", "slow transitions"],
        insight: "AI detected emotional language and moved into a darker cinematic space.",
    },
    romantic: {
        label: "Romantic",
        name: "Romantic",
        icon: "fa-heart",
        words: ["love", "romantic", "crush", "date", "heart", "dreamy", "beautiful", "couple"],
        chips: ["pink bloom", "dream particles", "soft pulse"],
        insight: "AI found romantic intent and warmed the player with soft cinematic bloom.",
    },
    gym: {
        label: "Gym / Aggressive",
        name: "Gym",
        icon: "fa-dumbbell",
        words: ["gym", "workout", "angry", "rage", "aggressive", "energy", "beast", "fire", "pump", "motivation", "motivational"],
        chips: ["bass pulse", "red neon", "fast visualizer"],
        insight: "AI boosted the interface for high-energy aggressive listening.",
    },
    happy: {
        label: "Happy / Party",
        name: "Happy",
        icon: "fa-champagne-glasses",
        words: ["happy", "party", "dance", "fun", "celebrate", "excited", "vibe", "enjoy"],
        chips: ["bright sparks", "dance energy", "party motion"],
        insight: "AI detected upbeat intent and switched to a playful party atmosphere.",
    },
    bhakti: {
        label: "Bhakti / Spiritual",
        name: "Bhakti",
        icon: "fa-om",
        words: ["bhakti", "spiritual", "god", "krishna", "ram", "hanuman", "temple", "prayer", "peace"],
        chips: ["golden aura", "light rays", "devotional calm"],
        insight: "Devotional songs are creating a calm spiritual aura.",
    },
    // These moods have no songs of their own yet, so "songsFrom" borrows a matching playlist.
    focus: {
        label: "Focus / Study",
        name: "Focus",
        icon: "fa-book-open",
        songsFrom: "chill",
        words: ["focus", "study", "work", "concentrate", "reading", "exam"],
        chips: ["steady tempo", "low distraction"],
        insight: "Calm songs that stay in the background while you work.",
    },
    night: {
        label: "Late night",
        name: "Night",
        icon: "fa-moon",
        songsFrom: "chill",
        words: ["night", "midnight", "late", "drive"],
        chips: ["slow lofi", "low light"],
        insight: "Slow lofi songs for late hours.",
    },
    gaming: {
        label: "Gaming",
        name: "Gaming",
        icon: "fa-gamepad",
        songsFrom: "gym",
        words: ["gaming", "game", "stream", "battle"],
        chips: ["high energy", "fast visualizer"],
        insight: "High-energy songs to keep you in the game.",
    },
    sleep: {
        label: "Sleep",
        name: "Sleep",
        icon: "fa-bed",
        songsFrom: "chill",
        words: ["sleep", "sleepy", "insomnia", "bedtime"],
        chips: ["soft songs", "slow transitions"],
        insight: "Soft songs to help you wind down.",
    },
}

// Main music library. Add new local files here with url, image, category, and matching moods.
let arr = [
    { songName: "Bairan", url: "media/bairan.mp4", img: "media/bairan.jpeg", vibe: "deep romantic emotion", category: "Romantic", moods: ["romantic", "sad", "chill"] },
    { songName: "Churake", url: "media/Churake.mp4", img: "media/churake.jpeg", vibe: "soft romantic pop", category: "Romantic", moods: ["romantic", "chill", "happy"] },
    { songName: "Dooron Dooron", url: "media/Dooron - dooron.mp4", img: "media/Dooron - dooron.jpeg", vibe: "lofi long-distance mood", category: "Lofi", moods: ["chill", "sad"] },
    { songName: "Finding Her", url: "media/Finding Her.mp4", img: "media/Finding Her.jpeg", vibe: "dreamy romantic", category: "Romantic", moods: ["romantic", "chill"] },
    { songName: "Ishq", url: "media/Ishq.mp4", img: "media/ishq_.jpeg", vibe: "love song", category: "Romantic", moods: ["romantic", "happy"] },
    { songName: "Mann Mera", url: "media/Mann Mera.mp4", img: "media/Mann_mera.jpeg", vibe: "emotional romantic", category: "Emotional", moods: ["sad", "romantic"] },
    { songName: "Pal Pal", url: "media/Pal Pal.mp4", img: "media/pal_pal.jpeg", vibe: "warm happy romance", category: "Happy", moods: ["happy", "romantic", "chill"] },
    { songName: "Pasoori", url: "media/Pasoori _ Ali Sethi x Shae Gill 144p.mp4", img: "media/passori.jpeg", vibe: "party fusion vibe", category: "Happy", moods: ["happy", "romantic"] },
    { songName: "Sahiba", url: "media/Sahiba.mp4", img: "media/shaiba.jpeg", vibe: "soft emotional love", category: "Emotional", moods: ["sad", "romantic", "chill"] },
    { songName: "Tu Hai Kahan", url: "media/Tu Hai Kahan.mp4", img: "media/tu_hai_kaha.jpeg", vibe: "sad emotional", category: "Sad", moods: ["sad", "romantic"] },
    { songName: "Vilen - Kyun Dhunde", url: "media/Vilen.mp4", img: "media/kyun dhunde.jpeg", vibe: "lonely emotional mood", category: "Sad", moods: ["sad", "chill"] },
    { songName: "Wishes", url: "media/Wishes.mp4", img: "media/wishes (3).jpeg", vibe: "soft romantic mood", category: "Romantic", moods: ["romantic", "chill"] },
    { songName: "Vilen", url: "media/Vilen.mp4", img: "media/kyun dhunde.jpeg", vibe: "moody emotional", category: "Sad", moods: ["sad"] },
    { songName: "Apa Fer Milaange", url: "media/Apa Fer Milaange.mp4", img: "media/appa fer milanga.jpeg", vibe: "emotional reunion", category: "Emotional", moods: ["sad", "romantic"] },
    { songName: "Haseen - Talwiinder", url: "media/HASEEN - TALWIINDER,.mp4", img: "media/hassen.jpeg", vibe: "smooth romantic vibe", category: "Romantic", moods: ["romantic", "chill"] },
    { songName: "Ishqa Ve", url: "media/Ishqa Ve.mp4", img: "media/ishqa ve.jpeg", vibe: "soft love song", category: "Romantic", moods: ["romantic", "chill"] },
    { songName: "Jine Laga Hu", url: "media/jine laga hu.mp4", img: "media/jine laga hu.jpeg", vibe: "happy romantic", category: "Happy", moods: ["happy", "romantic"] },
    { songName: "Kahani Suno 2.0", url: "media/Kahani Suno 2.0.mp4", img: "media/kahani suno 2.0.jpeg", vibe: "deep emotional", category: "Emotional", moods: ["sad", "romantic"] },
    { songName: "Maand", url: "media/Maand (Lyrics).mp4", img: "media/maand.jpeg", vibe: "calm soulful", category: "Lofi", moods: ["chill", "sad"] },
    { songName: "Nahin Milta", url: "media/Nahin Milta.mp4", img: "media/nahi milta.jpeg", vibe: "heartbreak emotional", category: "Sad", moods: ["sad"] },
    { songName: "Saiyyan", url: "media/saiyyan.mp4", img: "media/saiyaan.jpeg", vibe: "romantic soulful", category: "Romantic", moods: ["romantic", "sad", "chill"] },
    { songName: "Achyutam Keshavam", url: "media/Achyutam Keshavam.mp4", img: "media/achutam keshvam.jpeg", vibe: "peaceful devotional", category: "Bhakti", moods: ["bhakti", "chill"] },
    { songName: "Hanuman Chalisa", url: "media/Hanuman Chalisa.mp4", img: "media/hanuman chalisa.jpeg", vibe: "powerful devotional", category: "Bhakti", moods: ["bhakti", "gym"] },
    { songName: "Har Har Shambhu", url: "media/Har Har Shambhu.mp4", img: "media/har har shambu.jpeg", vibe: "energetic bhakti", category: "Bhakti", moods: ["bhakti", "gym"] },
    { songName: "Har Har Mahadev", url: "media/har har mahadev.mp4", img: "media/har hsr mahadev.jpeg", vibe: "devotional power", category: "Bhakti", moods: ["bhakti", "gym"] },
    { songName: "Mere Ghar Ram Aaye Hain", url: "media/Mere Ghar Ram Aaye Hain.mp4", img: "media/mere ghr ram aye hai.jpeg", vibe: "ram bhakti", category: "Bhakti", moods: ["bhakti", "happy"] },
    { songName: "Ram Siya Ram", url: "media/ram siya ram.mp4", img: "media/ram siya ram.jpeg", vibe: "soft devotional", category: "Bhakti", moods: ["bhakti", "chill"] },
    { songName: "Shiv Tandav Stotram", url: "media/shiv tandav stotram.mp4", img: "media/shiv tandav stotram.jpeg", vibe: "intense devotional", category: "Bhakti", moods: ["bhakti", "gym"] },
    { songName: "Apna Time Aayega", url: "media/Apna Time Aayega.mp4", img: "media/apna time ayega.jpeg", vibe: "motivational rap", category: "Gym", moods: ["gym", "happy"] },
    { songName: "Brothers Anthem", url: "media/Brothers Anthem.mp4", img: "media/jiska song se name match na kare uspe ye image laga lena.jpeg", vibe: "training motivation", category: "Gym", moods: ["gym"] },
    { songName: "Kar Har Maidaan Fateh", url: "media/Kar Har Maidaan Fateh.mp4", img: "media/kr har medan fateh.jpeg", vibe: "motivational anthem", category: "Gym", moods: ["gym", "sad"] },
    { songName: "Sultan", url: "media/Sultan.mp4", img: "media/sultan.jpeg", vibe: "sports motivation", category: "Gym", moods: ["gym"] },
    { songName: "Zinda", url: "media/Zinda.mp4", img: "media/jiska song se name match na kare uspe ye image laga lena.jpeg", vibe: "motivational energy", category: "Gym", moods: ["gym"] },
    { songName: "Badtameez Dil", url: "media/Badtameez Dil.mp4", img: "media/badtamezz dil.jpeg", vibe: "party dance", category: "Happy", moods: ["happy", "gym"] },
    { songName: "Chogada", url: "media/Chogada.mp4", img: "media/jiska song se name match na kare uspe ye image laga lena.jpeg", vibe: "garba party", category: "Happy", moods: ["happy"] },
    { songName: "Ilahi", url: "media/Ilahi.mp4", img: "media/illahi.jpeg", vibe: "fresh happy journey", category: "Happy", moods: ["happy", "chill"] },
    { songName: "Kala Chashma", url: "media/Kala Chashma.mp4", img: "media/kala chasma.jpeg", vibe: "party banger", category: "Happy", moods: ["happy", "gym"] },
    { songName: "Nachde Ne Saare", url: "media/Nachde Ne Saare.mp4", img: "media/nach de ne sare.jpeg", vibe: "wedding party", category: "Happy", moods: ["happy", "romantic"] },
    { songName: "Channa Mereya", url: "media/Channa Mereya.mp4", img: "media/chana mereya.jpeg", vibe: "heartbreak emotional", category: "Emotional", moods: ["sad", "romantic"] },
    { songName: "Tum Saath Ho", url: "media/Tum Saath Ho.mp4", img: "media/tum sath ho.jpeg", vibe: "deep emotional love", category: "Emotional", moods: ["sad", "romantic"] },
    { songName: "Falak Tak", url: "media/Falak Tak Chal Sath Mere __ ( Slowed + Reverb ) _ Lyrics _ Lofi _ Lofi Song _.mp4", img: "media/falak tak.jpeg", vibe: "slowed romantic lofi", category: "Lofi", moods: ["chill", "romantic"] },
    { songName: "Feelings of Love", url: "media/lofiFeelings of Love J.mp4", img: "media/lofi vibes.jpeg", vibe: "soft love lofi", category: "Lofi", moods: ["chill", "romantic"] },
    { songName: "Mind Relax Lofi Mashup", url: "media/Mind Relax Lofi Mashup.mp4", img: "media/mind realx lofi.jpeg", vibe: "relaxing lofi", category: "Lofi", moods: ["chill"] },
    { songName: "Non-Stop Trending Lofi", url: "media/Non-Stop Trending Lofi.mp4", img: "media/lofi vibess.jpeg", vibe: "trending lofi mix", category: "Lofi", moods: ["chill", "happy"] },
    { songName: "Romantic Lofi", url: "media/Romantic Lofi.mp4", img: "media/lofi.jpeg", vibe: "romantic lofi mix", category: "Lofi", moods: ["chill", "romantic"] },
    { songName: "Love Mashup", url: "media/NON STOP INSTAGRAM TRENDING LOVE MASHUP.mp4", img: "media/lofii.jpeg", vibe: "romantic mashup", category: "Romantic", moods: ["romantic", "happy"] },
    { songName: "Yeh Tune Kya Kiya Lofi", url: "media/Yeh Tune Kya Kiya _lofi.mp4", img: "media/ye tune kaya kiya.jpeg", vibe: "romantic lofi", category: "Romantic", moods: ["romantic", "chill"] },
]

// Categories power the tabs and the mood collection cards.
var categories = ["all", "Favorites", "Lofi", "Happy", "Sad", "Emotional", "Gym", "Bhakti", "Romantic"]
var categoryMeta = {
    Lofi: { mood: "chill", icon: "fa-headphones" },
    Happy: { mood: "happy", icon: "fa-champagne-glasses" },
    Sad: { mood: "sad", icon: "fa-heart-crack" },
    Emotional: { mood: "sad", icon: "fa-cloud-rain", tone: "night" },
    Gym: { mood: "gym", icon: "fa-dumbbell" },
    Bhakti: { mood: "bhakti", icon: "fa-om" },
    Romantic: { mood: "romantic", icon: "fa-heart" },
}

function formatDuration(seconds) {
    if (!seconds || Number.isNaN(seconds)) return "--:--"

    var minutes = Math.floor(seconds / 60)
    var remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`
}

function runGsapAnimation(target, vars) {
    if (window.gsap && !reduceMotion.matches) window.gsap.fromTo(target, vars.from, vars.to)
}

function updateProgressBar(value) {
    progress.value = value
    progress.style.setProperty("--value", `${value}%`)
}

function updateVolume(value) {
    var volume = Number(value) / 100

    audio.volume = volume
    volumeSlider.value = value
    volumeSlider.style.setProperty("--value", `${value}%`)
    localStorage.setItem("moodsync-volume", String(value))

    if (volume === 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark"
    } else if (volume < 0.45) {
        volumeIcon.className = "fa-solid fa-volume-low"
    } else {
        volumeIcon.className = "fa-solid fa-volume-high"
    }
}

function getRecommendedSongs(mood) {
    mood = moodProfiles[mood].songsFrom || mood

    // Songs with matching mood tags come first; category matches are the fallback.
    return arr
        .map(function (song, index) {
            return {
                song: song,
                index: index,
                score: song.moods.includes(mood) ? 3 : song.category.toLowerCase() === mood ? 2 : 1,
            }
        })
        .sort(function (a, b) {
            return b.score - a.score
        })
}

function recordMoodBehavior(mood) {
    // Small learning layer: repeated moods get a recommendation boost next time.
    listeningStats[mood] = (listeningStats[mood] || 0) + 1
    localStorage.setItem("moodsync-stats", JSON.stringify(listeningStats))
}

function isFavorite(index) {
    return favoriteSongs.includes(index)
}

function saveFavorites() {
    localStorage.setItem("moodsync-favorites", JSON.stringify(favoriteSongs))
}

function favoriteButton(index) {
    var active = isFavorite(index)
    return `<button class="favorite-btn ${active ? "active" : ""}" data-favorite-index="${index}" type="button" aria-label="Favorite ${arr[index].songName}" aria-pressed="${active}">
        <i class="${active ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>
    </button>`
}

function updatePlayerFavorite() {
    var active = isFavorite(selectedsong)
    playerFavorite.classList.toggle("active", active)
    playerFavorite.setAttribute("aria-pressed", active)
    playerFavorite.innerHTML = `<i class="${active ? "fa-solid" : "fa-regular"} fa-heart" aria-hidden="true"></i>`
}

function toggleFavorite(index, list) {
    if (isFavorite(index)) {
        favoriteSongs = favoriteSongs.filter(function (songIndex) {
            return songIndex !== index
        })
    } else {
        favoriteSongs.push(index)
    }

    saveFavorites()
    renderSongs()
    renderMoodPanel()
    updatePlayerFavorite()

    // The list was rebuilt, so give keyboard focus back to the same heart.
    var button = list && list.querySelector(`[data-favorite-index="${index}"]`)
    if (button) button.focus({ preventScroll: true })
}

function matchesSearch(song) {
    if (!searchQuery) return true

    var query = searchQuery.toLowerCase()
    return [
        song.songName,
        song.vibe,
        song.category,
        song.moods.join(" "),
    ].join(" ").toLowerCase().includes(query)
}

function detectMoodFromText(text) {
    // Scores typed/voice text with mood keywords, listening history, and time of day.
    var cleanText = text.toLowerCase()
    var scores = {}

    Object.keys(moodProfiles).forEach(function (mood) {
        scores[mood] = 0
        moodProfiles[mood].words.forEach(function (word) {
            if (cleanText.includes(word)) scores[mood] += 3
        })
        scores[mood] += Math.min(listeningStats[mood] || 0, 4) * 0.4
    })

    var hour = new Date().getHours()
    if (hour >= 5 && hour <= 7) scores.bhakti += 1.5
    if (hour >= 22 || hour <= 4) scores.chill += 1.5

    if (!text.trim()) {
        var historyWinner = Object.keys(listeningStats).sort(function (a, b) {
            return (listeningStats[b] || 0) - (listeningStats[a] || 0)
        })[0]
        return moodProfiles[historyWinner] ? historyWinner : (hour >= 22 ? "chill" : "bhakti")
    }

    return Object.keys(scores).sort(function (a, b) {
        return scores[b] - scores[a]
    })[0]
}

function updateControls() {
    [play, miniPlay].forEach(function (button) {
        button.innerHTML = `<i class="fa-solid ${isPlaying ? "fa-pause" : "fa-play"}" aria-hidden="true"></i>`
        button.setAttribute("aria-label", isPlaying ? "Pause" : "Play")
    })
    document.body.classList.toggle("playing", isPlaying)
}

function updateNowPlaying() {
    // Sync one selected song everywhere. Does nothing if that song is already loaded.
    if (loadedSong === selectedsong) return
    loadedSong = selectedsong

    var song = arr[selectedsong]

    audio.src = song.url
    discArt.src = song.img
    currentTitle.textContent = song.songName
    currentSubtitle.textContent = song.vibe
    totalTime.textContent = song.duration || "--:--"
    currentTime.textContent = "0:00"
    miniArt.src = song.img
    miniTitle.textContent = song.songName
    updateProgressBar(0)
    updatePlayerFavorite()
}

function songRow(index, showDetails) {
    var song = arr[index]
    var details = showDetails
        ? `<span class="song-tag">${song.category}</span><span class="song-time" data-duration-index="${index}">${song.duration || "--:--"}</span>`
        : ""

    return `<div class="song-row ${index === selectedsong ? "active" : ""}">
        <button class="song-main" data-index="${index}" type="button">
            <img src="${song.img}" alt="" width="52" height="52" loading="lazy">
            <span class="song-text"><strong>${song.songName}</strong><small>${song.vibe}</small></span>
            ${details}
        </button>
        ${favoriteButton(index)}
    </div>`
}

function renderSongs() {
    // Builds the song list for the active category tab and search text.
    var rows = arr.map(function (song, index) {
        return { song: song, index: index }
    }).filter(function (item) {
        if (activeCategory === "Favorites") return isFavorite(item.index)
        if (activeCategory === "all") return true
        return item.song.category === activeCategory
    }).filter(function (item) {
        return matchesSearch(item.song)
    }).map(function (item) {
        return songRow(item.index, true)
    }).join("")

    var emptyText = searchQuery
        ? "No songs match your search."
        : activeCategory === "Favorites"
            ? "No favorites yet. Tap the heart on a song to save it here."
            : "No songs in this category yet."

    allsong.innerHTML = rows || `<p class="empty-state">${emptyText}</p>`
}

function renderCategoryTabs() {
    categoryTabs.innerHTML = categories.map(function (category) {
        var active = category === activeCategory
        return `<button class="${active ? "active" : ""}" data-category="${category}" type="button" aria-pressed="${active}">${category === "all" ? "All" : category}</button>`
    }).join("")

    // On phones the row scrolls sideways, so keep the active tab in sight.
    var activeTab = categoryTabs.querySelector(".active")
    categoryTabs.scrollLeft = activeTab.offsetLeft - categoryTabs.offsetLeft - 60
}

function renderCategoryCards() {
    // One tile per category. Tapping a tile opens its songs.
    categoryCards.innerHTML = Object.keys(categoryMeta).map(function (category) {
        var meta = categoryMeta[category]
        var songs = arr.filter(function (song) {
            return song.category === category
        })
        var covers = songs.slice(0, 3).map(function (song) {
            return `<img src="${song.img}" alt="" width="48" height="48" loading="lazy">`
        }).join("")

        return `<button class="collection-card ${category === activeCategory ? "active" : ""}" data-category="${category}" data-tone="${meta.tone || meta.mood}" type="button">
            <i class="fa-solid ${meta.icon}" aria-hidden="true"></i>
            <span class="covers">${covers}</span>
            <strong>${category}</strong>
            <small>${songs.length} songs in this mood</small>
        </button>`
    }).join("")
}

function renderMoodPicker() {
    emojiGrid.innerHTML = ["chill", "sad", "romantic", "gym", "happy", "focus", "night", "gaming", "bhakti", "sleep"].map(function (mood) {
        return `<button type="button" data-mood="${mood}"><i class="fa-solid ${moodProfiles[mood].icon}" aria-hidden="true"></i>${moodProfiles[mood].name}</button>`
    }).join("")
}

function renderMoodPanel() {
    // Updates the mood playlist: label, confidence, chips, and recommended songs.
    var profile = moodProfiles[activeMood]

    playlistTitle.textContent = profile.label
    confidenceScore.textContent = `${Math.min(98, 84 + (listeningStats[activeMood] || 0) * 2)}%`
    aiInsight.textContent = profile.insight
    moodChips.innerHTML = profile.chips.map(function (chip) {
        return `<span>${chip}</span>`
    }).join("")
    recommendations.innerHTML = getRecommendedSongs(activeMood).slice(0, 6).map(function (item) {
        return songRow(item.index, false)
    }).join("")

    emojiGrid.querySelectorAll("button").forEach(function (button) {
        var active = button.dataset.mood === activeMood
        button.classList.toggle("active", active)
        button.setAttribute("aria-pressed", active)
    })
}

function refreshUI() {
    // Central repaint function after mood, category, or song changes.
    var songChanged = loadedSong !== selectedsong

    document.body.dataset.mood = activeMood
    moodColors = { accent: cssVar("--accent"), light: cssVar("--light") }
    updateNowPlaying()
    renderCategoryTabs()
    renderCategoryCards()
    renderSongs()
    renderMoodPanel()
    updateControls()
    buildParticles()

    if (songChanged) {
        runGsapAnimation(".disc-stage", {
            from: { scale: 0.9, opacity: 0.4 },
            to: { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" },
        })
    }
}

function revealUI() {
    // A mood change opens as a circle from the last tap; other changes repaint directly.
    var moodChanged = document.body.dataset.mood !== activeMood

    if (moodChanged && document.startViewTransition && !reduceMotion.matches) {
        document.startViewTransition(refreshUI)
    } else {
        refreshUI()
    }
}

function setView(view) {
    // Phones show one view at a time; larger screens only use songs / collections.
    document.body.dataset.view = view
    document.querySelectorAll("#bottom-nav button, #browse-switch button").forEach(function (button) {
        var target = button.dataset.viewTarget
        var active = target === view || (button.closest("#browse-switch") && target === "songs" && view !== "collections")
        button.classList.toggle("active", active)
        button.setAttribute("aria-pressed", Boolean(active))
    })
    if (window.innerWidth < 860) window.scrollTo(0, 0)
    resizeCanvases()
}

function selectMood(mood, shouldAutoplay) {
    activeMood = mood
    recordMoodBehavior(mood)
    selectedsong = getRecommendedSongs(mood)[0].index
    if (shouldAutoplay) playSelectedSong()
    else revealUI()
}

function startAudio() {
    setupAudioVisualizer()
    if (audioContext.state === "suspended") audioContext.resume()
    isPlaying = true
    audio.play().catch(function (error) {
        // Switching songs quickly aborts the old request; only real failures stop the player.
        if (error.name === "AbortError") return
        isPlaying = false
        updateControls()
    })
}

function playSelectedSong() {
    updateNowPlaying()
    startAudio()
    revealUI()
}

function updateDurationText(index) {
    var durationElement = document.querySelector(`[data-duration-index="${index}"]`)
    if (durationElement) durationElement.textContent = arr[index].duration
    if (index === selectedsong) totalTime.textContent = arr[index].duration
}

function loadSongDurationForIndex(index, done) {
    var durationAudio = new Audio()
    durationAudio.preload = "metadata"

    function finish() {
        durationAudio.removeAttribute("src")
        durationAudio.load()
        done()
    }

    durationAudio.addEventListener("loadedmetadata", function () {
        arr[index].duration = formatDuration(durationAudio.duration)
        updateDurationText(index)
        finish()
    }, { once: true })
    durationAudio.addEventListener("error", finish, { once: true })
    durationAudio.src = arr[index].url
}

function loadSongDurations() {
    // Reads each song's length one by one (metadata only) so the page stays fast.
    var index = 0

    function next() {
        if (index >= arr.length) return
        loadSongDurationForIndex(index++, next)
    }

    next()
}

function setupAudioVisualizer() {
    // Connects the audio element to Web Audio so the waveform reacts to the real song.
    if (audioContext) return

    audioContext = new (window.AudioContext || window.webkitAudioContext)()
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 128
    frequencyData = new Uint8Array(analyser.frequencyBinCount)
    sourceNode = audioContext.createMediaElementSource(audio)
    sourceNode.connect(analyser)
    analyser.connect(audioContext.destination)
}

function resizeCanvases() {
    visualizer.width = visualizer.offsetWidth * window.devicePixelRatio
    visualizer.height = visualizer.offsetHeight * window.devicePixelRatio
    particleCanvas.width = window.innerWidth * window.devicePixelRatio
    particleCanvas.height = window.innerHeight * window.devicePixelRatio
}

function cssVar(name) {
    return getComputedStyle(document.body).getPropertyValue(name).trim()
}

function drawVisualizer() {
    // Bars stand around the disc: soft ambient motion when paused, real audio when playing.
    requestAnimationFrame(drawVisualizer)
    var size = visualizer.width
    if (!size) return

    visualizerCtx.clearRect(0, 0, size, size)
    if (analyser && isPlaying) analyser.getByteFrequencyData(frequencyData)

    var bars = 72
    var inner = size * 0.36
    var room = size * 0.12
    var time = reduceMotion.matches ? 0 : Date.now() / 700

    visualizerCtx.lineCap = "round"
    visualizerCtx.lineWidth = size * 0.011

    for (var i = 0; i < bars; i++) {
        // Mirror left and right so the ring closes without a seam.
        var step = i < bars / 2 ? i : bars - 1 - i
        var level = analyser && isPlaying
            ? frequencyData[step + 1] / 255
            : 0.14 + Math.sin(time + step * 0.5) * 0.08
        var angle = ((i + 0.5) / bars) * Math.PI * 2 - Math.PI / 2
        var outer = inner + size * 0.008 + room * level

        visualizerCtx.strokeStyle = level > 0.55 ? moodColors.light : moodColors.accent
        visualizerCtx.beginPath()
        visualizerCtx.moveTo(size / 2 + Math.cos(angle) * inner, size / 2 + Math.sin(angle) * inner)
        visualizerCtx.lineTo(size / 2 + Math.cos(angle) * outer, size / 2 + Math.sin(angle) * outer)
        visualizerCtx.stroke()
    }
}

function buildParticles() {
    // Particle density and speed change with the active emotional theme.
    var moodIntensity = activeMood === "gym" ? 60 : 36
    particles = Array.from({ length: moodIntensity }, function () {
        return {
            x: Math.random() * particleCanvas.width,
            y: Math.random() * particleCanvas.height,
            r: (Math.random() * 2.6 + 0.8) * window.devicePixelRatio,
            vx: (Math.random() - 0.5) * (activeMood === "gym" ? 2.2 : 0.55),
            vy: (Math.random() - 0.5) * (activeMood === "sad" || activeMood === "chill" ? 1.2 : 0.6),
        }
    })
}

function drawParticles() {
    if (!reduceMotion.matches) requestAnimationFrame(drawParticles)
    var width = particleCanvas.width
    var height = particleCanvas.height
    particleCtx.clearRect(0, 0, width, height)
    particleCtx.fillStyle = moodColors.light

    particles.forEach(function (particle) {
        particle.x += particle.vx
        particle.y += activeMood === "sad" || activeMood === "chill" ? Math.abs(particle.vy) : particle.vy

        if (particle.x < 0) particle.x = width
        if (particle.x > width) particle.x = 0
        if (particle.y < 0) particle.y = height
        if (particle.y > height) particle.y = 0

        particleCtx.globalAlpha = 0.68
        particleCtx.beginPath()
        particleCtx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2)
        particleCtx.fill()
    })
    particleCtx.globalAlpha = 1
}

// Initial app boot: select the first song, render UI, load durations, start visuals.
renderMoodPicker()
setView("mood")
selectedsong = 0
activeMood = arr[selectedsong].moods[0]
updateVolume(savedVolume)
refreshUI()
loadSongDurations()
drawVisualizer()
drawParticles()

if (window.gsap && !reduceMotion.matches) {
    window.gsap.from(".topbar", { y: -30, opacity: 0, duration: 0.6, ease: "power3.out" })
    window.gsap.from(".mood-hero", { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", delay: 0.08 })
    window.gsap.from(".player, .browse, .for-you", { y: 36, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, delay: 0.16, clearProps: "transform,opacity" })
}

// Remember where the last tap was, so the mood change can open from there.
document.addEventListener("click", function (event) {
    var box = event.target.getBoundingClientRect ? event.target.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }
    document.documentElement.style.setProperty("--x", `${event.clientX || box.left + box.width / 2}px`)
    document.documentElement.style.setProperty("--y", `${event.clientY || box.top + box.height / 2}px`)

    var viewButton = event.target.closest("[data-view-target]")
    if (viewButton) setView(viewButton.dataset.viewTarget)
}, true)

// User interactions: mood input, categories, song cards, controls, voice, gestures, keys.
moodForm.addEventListener("submit", function (event) {
    event.preventDefault()
    selectMood(detectMoodFromText(moodInput.value), true)
})

emojiGrid.addEventListener("click", function (event) {
    var button = event.target.closest("button")
    if (!button) return
    selectMood(button.dataset.mood, true)
})

categoryTabs.addEventListener("click", function (event) {
    var button = event.target.closest("button")
    if (!button) return

    activeCategory = button.dataset.category
    renderCategoryTabs()
    renderCategoryCards()
    renderSongs()
    allsong.scrollTop = 0
    categoryTabs.querySelector(".active").focus({ preventScroll: true })
})

categoryCards.addEventListener("click", function (event) {
    var card = event.target.closest(".collection-card")
    if (!card) return

    activeCategory = card.dataset.category
    activeMood = categoryMeta[activeCategory].mood
    setView("songs")
    revealUI()
    allsong.scrollTop = 0
})

function handleSongList(list, onSelect) {
    list.addEventListener("click", function (event) {
        var heart = event.target.closest("[data-favorite-index]")
        if (heart) {
            toggleFavorite(Number(heart.dataset.favoriteIndex), list)
            return
        }

        var row = event.target.closest(".song-main")
        if (!row) return

        selectedsong = Number(row.dataset.index)
        if (onSelect) onSelect()
        playSelectedSong()
    })
}

handleSongList(recommendations)
handleSongList(allsong, function () {
    activeMood = arr[selectedsong].moods[0]
    recordMoodBehavior(activeMood)
})

playerFavorite.addEventListener("click", function () {
    toggleFavorite(selectedsong)
})

miniPlay.addEventListener("click", function () {
    play.click()
})

document.querySelector("#mini-next").addEventListener("click", function () {
    forward.click()
})

songSearch.addEventListener("input", function () {
    searchQuery = songSearch.value.trim()
    renderSongs()
})

play.addEventListener("click", function () {
    if (isPlaying) {
        isPlaying = false
        audio.pause()
    } else {
        startAudio()
    }
    updateControls()
})

forward.addEventListener("click", function () {
    var recommended = getRecommendedSongs(activeMood)
    var currentPosition = recommended.findIndex(function (item) {
        return item.index === selectedsong
    })
    var next = recommended[currentPosition + 1] || recommended[0]
    selectedsong = next.index
    playSelectedSong()
})

back.addEventListener("click", function () {
    var recommended = getRecommendedSongs(activeMood)
    var currentPosition = recommended.findIndex(function (item) {
        return item.index === selectedsong
    })
    var previous = recommended[currentPosition - 1] || recommended[recommended.length - 1]
    selectedsong = previous.index
    playSelectedSong()
})

progress.addEventListener("input", function () {
    if (!audio.duration) return
    audio.currentTime = (progress.value / 100) * audio.duration
})

volumeSlider.addEventListener("input", function () {
    updateVolume(volumeSlider.value)
})

audio.addEventListener("timeupdate", function () {
    if (!audio.duration) return

    var progressValue = (audio.currentTime / audio.duration) * 100
    currentTime.textContent = formatDuration(audio.currentTime)
    totalTime.textContent = formatDuration(audio.duration)
    updateProgressBar(progressValue)
})

audio.addEventListener("ended", function () {
    forward.click()
})

voiceBtn.addEventListener("click", function () {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
        aiInsight.textContent = "Voice mood input is not supported in this browser. Type your mood instead."
        return
    }

    var recognition = new SpeechRecognition()
    recognition.lang = "en-IN"
    recognition.start()
    aiInsight.textContent = "Listening for your mood..."

    recognition.onresult = function (event) {
        var transcript = event.results[0][0].transcript
        moodInput.value = transcript
        selectMood(detectMoodFromText(transcript), true)
    }

    recognition.onerror = function () {
        aiInsight.textContent = "Couldn't hear a mood. Please try again or type it instead."
    }
})

window.addEventListener("resize", function () {
    resizeCanvases()
    buildParticles()
})

// Swipe the disc to change songs. Limited to the disc so the sliders can be dragged safely.
document.querySelector(".disc-stage").addEventListener("pointerdown", function (event) {
    gestureStartX = event.clientX
    this.setPointerCapture(event.pointerId)
})

document.querySelector(".disc-stage").addEventListener("pointerup", function (event) {
    var distance = event.clientX - gestureStartX

    if (Math.abs(distance) < 60) return
    if (distance < 0) forward.click()
    if (distance > 0) back.click()
})

window.addEventListener("keydown", function (event) {
    // Don't steal Space/Arrow keys while the user is typing in a text box
    var target = event.target
    if (target.closest("input, textarea, select, [contenteditable='true']")) return

    // Space on a focused button should press that button
    if (event.code === "Space" && !target.closest("button")) {
        event.preventDefault()
        play.click()
    }

    if (event.code === "ArrowRight") forward.click()
    if (event.code === "ArrowLeft") back.click()
})
