// menu.js
const menu = document.getElementById("menu");
const gameContainer = document.getElementById("gameContainer");
const settings = document.getElementById("settings");
const library = document.getElementById("library");

let entriesData = [];

fetch("entries.json")
    .then(res => res.json())
    .then(data => {
        entriesData = data;
    });


document.getElementById("playBtn").onclick = () => {
    menu.style.display = "none";
    gameContainer.style.display = "block";
    startGame();
};
document.getElementById("settingsBtn").onclick = () => {
    menu.style.display = "none";
    settings.style.display = "block";
};
document.getElementById("libraryBtn").onclick = () => {
    menu.style.display = "none";
    library.style.display = "block";
    loadLibrary();
};

document.getElementById("backFromLibrary").onclick = () => {
    library.style.display = "none";
    menu.style.display = "block";
};

document.getElementById("backFromSettings").onclick = () => {
    const smallColor = document.getElementById("smallColor").value;
    const standardColor = document.getElementById("standardColor").value;
    const bigColor = document.getElementById("bigColor").value;

    localStorage.setItem("smallColor", smallColor);
    localStorage.setItem("standardColor", standardColor);
    localStorage.setItem("bigColor", bigColor);

    settings.style.display = "none";
    menu.style.display = "block";
};


document.getElementById("clearLibraryBtn").onclick = () => {
    localStorage.removeItem("unlockedEntries");
    alert("Библиотека очищена!");
};


document.getElementById("resetDefaults").onclick = () => {
    localStorage.setItem("smallColor", "#FFA500");
    localStorage.setItem("standardColor", "#FF0000");
    localStorage.setItem("bigColor", "#8B0000");

    document.getElementById("smallColor").value = "#FFA500";
    document.getElementById("standardColor").value = "#FF0000";
    document.getElementById("bigColor").value = "#8B0000";

    alert("Настройки сброшены!");
};

document.getElementById("languagesBtn").onclick = () => {
    alert("Функция выбора языка пока не реализована.");
};

document.getElementById("authorBtn").onclick = () => {
    window.open("https://github.com/Gor0o0", "_blank");
};

document.getElementById("extrasBtn").onclick = () => {
    alert("Раздел 'Дополнительно' появится позже.");
};


function loadLibrary() {
    const container = document.getElementById("libraryScroll");
    container.innerHTML = "";

    const unlocked = JSON.parse(localStorage.getItem("unlockedEntries") || "[]");

    entriesData.forEach((entry, i) => {
        const btn = document.createElement("button");
        btn.className = "note-btn";

        if (unlocked.includes(i)) {
            btn.textContent = `Заметка ${i+1}: ${entry.text.slice(0, 20)}...`;
            btn.onclick = () => openNote(i);
        } else {
            btn.textContent = `Заметка ${i+1}: ???`;
            btn.style.opacity = 0.4;
        }

        container.appendChild(btn);
    });
}


function openNote(index) {
    const note = entriesData[index];

    document.getElementById("library").style.display = "none";
    document.getElementById("noteViewer").style.display = "flex";

    document.getElementById("noteTitle").textContent = note.title || `Заметка ${index+1}`;
    document.getElementById("noteSubtitle").textContent = `заметка №${index+1}`;
    document.getElementById("noteTextScroll").textContent = note.text;

    const imgBox = document.getElementById("noteImageBox");

    if (note.image) {
        imgBox.innerHTML = `<img src="${note.image}" class="note-image">`;
    } else {
        imgBox.textContent = "Нет изображения";
    }
}

document.getElementById("closeNote").onclick = () => {
    document.getElementById("noteViewer").style.display = "none";
    document.getElementById("library").style.display = "block";
};

function unlockEntry() {
    const unlocked = JSON.parse(localStorage.getItem("unlockedEntries") || "[]");
    const available = entriesData.filter((_, i) => !unlocked.includes(i));
    if (available.length === 0) return;

    const randomIndex = entriesData.indexOf(available[Math.floor(Math.random() * available.length)]);
    unlocked.push(randomIndex);
    localStorage.setItem("unlockedEntries", JSON.stringify(unlocked));
}

function decode(base64) {
    return decodeURIComponent(escape(atob(base64)));
}

fetch("entries.json")
    .then(res => res.json())
    .then(data => {
        entriesData = data.map(decode);
    });
