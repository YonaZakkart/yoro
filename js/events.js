// Motor de eventos y dialogos de Yoro: arreglo de eventos, sistema de dialogo (fade + skip),
// menus dinamicos (juegos, modos, seguir jugando) y dialogos ociosos.

// obtiene los eventos ya completados
function getCompletedEvents() {
    const stored = readJSON("yoro_completed_events", []);
    return Array.isArray(stored) ? stored : [];
}

//marca los eventos como completos
function markEventCompleted(eventId) {
    const completed = getCompletedEvents();
    if (!completed.includes(eventId)) {
        completed.push(eventId);
        writeStorage("yoro_completed_events", JSON.stringify(completed));
    }
}

// muestra el outro de un evento; si ya se habia completado antes (repeticion desde el menu),
// al terminar pregunta si el jugador quiere seguir jugando en vez de pasar directo a los dialogos ociosos
function finishEvent(event) {
    switchMusic(musicTracks.menu);
    const alreadyCompleted = getCompletedEvents().includes(event.id);
    markEventCompleted(event.id);

    if (alreadyCompleted) {
        showDialogue(replayOutroDialogue, () => {
            showDialogue(askContinueDialogue, showContinueMenu);
        });
    } else {
        showDialogue(withGesture(event.outroDialogue, -1, "wave"), () => {
            startYoroIdle();
            showSkipTimeButton();
        });
    }
}

// arranca la parte jugable de un evento. En los juegos sin modos cambia la música
// al tema del juego; en los que tienen modos, el cambio se hace al elegir el modo
// (ver el click de #mode-menu-ui), porque start solo abre el menú de modos.
function startEvent(event) {
    if (event.isGame && !event.modes) {
        switchMusic(getGameTracks(event.gameId));
    }
    event.start(event);
}

//lista de eventos
const events = [
    {   //evento 1. Inicio number_game 1
        id: "event_1_number_game",
        gameId: "guess_number",
        introDialogue: introDialogue,
        outroDialogue: outroDialogue,
        replayAcceptDialogue: confirmYesDialogue,
        replayDeclineDialogue: confirmNoDialogue,
        start: startGuessingGame,
        isGame: true
    },
    {   //evento 2. number_game 1.1
        id: "event_2_number_game_1_1",
        gameId: "guess_number",
        gameVersion: "1.1",
        introDialogue: introDialogue2,
        outroDialogue: outroDialogue2,
        replayAcceptDialogue: replayAcceptDialogue2,
        replayDeclineDialogue: replayDeclineDialogue2,
        start: startGuessingGame_1_1,
        isGame: true
    },
    {   //evento 3. Pregunta el nombre
        id: "event_3_player_name",
        introDialogue: introDialogue3,
        start: askForName
    },
    {   //evento 4. number_game 1.2
        id: "event_4_number_game_1_2",
        gameId: "guess_number",
        gameVersion: "1.2",
        introDialogue: introDialogue4,
        outroDialogue: outroDialogue4,
        replayAcceptDialogue: replayAcceptDialogue4,
        replayDeclineDialogue: replayDeclineDialogue4,
        modes: [
            { id: "casual", descriptionKey: "e4_mode_casual", start: runGuessingGame_1_2 },
            { id: "desafio", descriptionKey: "e4_mode_desafio", start: runGuessingGame_1_2 }
        ],
        start: showModeMenu,
        isGame: true
    },
    {   //evento 5. Cuenta Conmigo
        id: "event_5_math_game",
        gameId: "cuenta_conmigo",
        introDialogue: introDialogue5,
        outroDialogue: outroDialogue5,
        replayAcceptDialogue: replayAcceptDialogue5,
        replayDeclineDialogue: replayDeclineDialogue5,
        start: startMathGame,
        isGame: true
    },
    {   //evento 6. Cuenta Conmigo 1.1
        id: "event_6_math_game_1_1",
        gameId: "cuenta_conmigo",
        gameVersion: "1.1",
        introDialogue: introDialogue6,
        outroDialogue: outroDialogue6,
        replayAcceptDialogue: replayAcceptDialogue6,
        replayDeclineDialogue: replayDeclineDialogue6,
        modes: [
            { id: "casual", descriptionKey: "e6_mode_casual", start: runMathGameCasual },
            { id: "infinito", descriptionKey: "e6_mode_infinito", start: runMathGameInfinito }
        ],
        start: showModeMenu,
        isGame: true
    },
    {   //evento 7. Ahorcado (version base)
        id: "event_7_hangman",
        gameId: "ahorcado",
        introDialogue: introDialogue7,
        outroDialogue: outroDialogue7,
        replayAcceptDialogue: replayAcceptDialogue7,
        replayDeclineDialogue: replayDeclineDialogue7,
        start: startHangmanGame,
        isGame: true
    },
    {   //evento 8. Ahorcado 1.1 (modos Casual y Desafio)
        id: "event_8_hangman_1_1",
        gameId: "ahorcado",
        gameVersion: "1.1",
        introDialogue: introDialogue8,
        outroDialogue: outroDialogue8,
        replayAcceptDialogue: replayAcceptDialogue8,
        replayDeclineDialogue: replayDeclineDialogue8,
        modes: [
            { id: "casual", descriptionKey: "e8_mode_casual", start: runHangmanGame_1_1 },
            { id: "desafio", descriptionKey: "e8_mode_desafio", start: runHangmanGame_1_1 }
        ],
        start: showModeMenu,
        isGame: true
    },
    {   //evento 9. Ahorcado 1.2 (agrega modo Experto)
        id: "event_9_hangman_1_2",
        gameId: "ahorcado",
        gameVersion: "1.2",
        introDialogue: introDialogue9,
        outroDialogue: outroDialogue9,
        replayAcceptDialogue: replayAcceptDialogue9,
        replayDeclineDialogue: replayDeclineDialogue9,
        modes: [
            { id: "casual", descriptionKey: "e9_mode_casual", start: runHangmanGame_1_1 },
            { id: "desafio", descriptionKey: "e9_mode_desafio", start: runHangmanGame_1_1 },
            { id: "experto", descriptionKey: "e9_mode_experto", start: runHangmanGame_1_1 }
        ],
        start: showModeMenu,
        isGame: true
    },
    {   //evento 10. Piedra, papel o tijeras (Casual)
        id: "event_10_rps",
        gameId: "rps",
        introDialogue: introDialogue10,
        outroDialogue: outroDialogue10,
        replayAcceptDialogue: replayAcceptDialogue10,
        replayDeclineDialogue: replayDeclineDialogue10,
        modes: [
            { id: "casual", descriptionKey: "e10_mode_casual", start: runRpsGame }
        ],
        start: showModeMenu,
        isGame: true
    },
    {   //evento 11. Piedra, papel o tijeras 1.1 (Desafio y Experto)
        id: "event_11_rps_1_1",
        gameId: "rps",
        gameVersion: "1.1",
        introDialogue: introDialogue11,
        outroDialogue: outroDialogue11,
        replayAcceptDialogue: replayAcceptDialogue11,
        replayDeclineDialogue: replayDeclineDialogue11,
        modes: [
            { id: "desafio", descriptionKey: "e11_mode_desafio", start: runRpsGame },
            { id: "experto", descriptionKey: "e11_mode_experto", start: runRpsGame }
        ],
        start: showModeMenu,
        isGame: true
    },
];

// busca el siguiente evento sin completar
function findNextEvent() {
    const completed = getCompletedEvents();
    return events.find(event => !completed.includes(event.id)) || null;
}

// devuelve solo la version mas reciente de cada juego (por gameId).
// Los modos de versiones anteriores se conservan en el evento mas reciente para que
// sigan disponibles al repetir el juego desde el menu (por ejemplo, el Casual de PPoT).
function getLatestGames() {
    const games = events.filter(event => event.isGame);
    const latestByFamily = {};

    games.forEach(game => {
        latestByFamily[game.gameId] = game;
    });

    return Object.values(latestByFamily).map(game => {
        // los modos del evento mas reciente mandan; los de versiones anteriores solo rellenan huecos
        const familyModes = [...(game.modes || [])];
        games
            .filter(event => event.gameId === game.gameId)
            .forEach(event => (event.modes || []).forEach(mode => {
                if (!familyModes.some(existing => existing.id === mode.id)) familyModes.push(mode);
            }));
        const modeOrder = ["casual", "desafio", "experto", "infinito"];
        familyModes.sort((a, b) => modeOrder.indexOf(a.id) - modeOrder.indexOf(b.id));
        return familyModes.length > 0 ? { ...game, modes: familyModes } : game;
    });
}

const dialogueContainer = document.querySelector(".dialogue-text");
const dialogueParagraph = dialogueContainer ? dialogueContainer.querySelector("p") : null;

const FADE_DURATION = 800; // debe coincidir con el "transition" de css/style.css

// controla si se puede saltar la pausa actual del dialogo con un click.
// Los temporizadores de dialogo son pausables (js/core/timers.js): se detienen con un panel abierto
let dialogueSkipTimeout = null;
let dialogueSkippable = false;
let advanceDialogue = null; // referencia a la funcion "avanzar ya" de la linea actual

// click en cualquier parte de la pantalla salta la pausa (el fade se respeta igual)
document.addEventListener("click", () => {
    hideIdleDialogue();

    if (dialogueSkippable && advanceDialogue) {
        clearPausableTimeout(dialogueSkipTimeout);
        noteYoroDialogueSkipped();
        advanceDialogue();
    }
});

// copia de un dialogo con un gesto de Yoro en una de sus lineas (-1 = la ultima)
function withGesture(lines, index, gesture) {
    const target = index < 0 ? lines.length + index : index;
    return lines.map((line, i) => i === target ? { ...line, gesture } : line);
}

// muestra dialogo en la pantalla
function showDialogue(lines, onComplete) {
    if (!dialogueContainer || !dialogueParagraph) {
        console.warn("Contenedor o párrafo de diálogo no encontrado.");
        return;
    }

    setYoroBusy();
    hideIdleDialogue();
    let i = 0;
    function advance() {
        dialogueSkippable = false;
        dialogueContainer.style.opacity = 0;
        setPausableTimeout(showNext, FADE_DURATION);
    }
    function showNext() {
        if (i >= lines.length) {
            dialogueSkippable = false;
            if (onComplete) onComplete();
            return;
        }
        const line = lines[i];
        dialogueParagraph.textContent = t(line.key, line.params);
        dialogueParagraph.classList.remove("dialogue-murmur");
        dialogueContainer.style.opacity = 1;
        if (line.gesture === "wave") yoroWave(); else yoroTalkGesture();
        yoroTalks();
        i++;
        advanceDialogue = advance;
        dialogueSkippable = true;
        dialogueSkipTimeout = setPausableTimeout(() => {
            noteYoroDialogueRead();
            advance();
        }, line.pause);
    }
    setPausableTimeout(showNext, 1000);
}

// Frases de relleno para cuando Yoro "piensa" entre una curiosidad y otra
const idleFillerKeys = ["idle_filler_1", "idle_filler_2", "idle_filler_3", "idle_filler_4", "idle_filler_5", "idle_filler_6"];

// Arma la lista de curiosidades disponibles ahora mismo, a partir de las estadisticas actuales
function getAvailableCuriosities() {
    const n = stats.games.number;
    const c = stats.games.countWithMe;
    const h = stats.games.hangman;
    const r = stats.games.rps;
    const totalPlays = n.plays + c.plays + h.plays + r.plays;
    const numberName = t("game_guess_number");
    const countName = t("game_cuenta_conmigo");
    const hangmanName = t("game_ahorcado");
    const rpsName = t("game_rps");

    const list = [
        tp("cur_visits", stats.visits),
        n.plays > 0 ? tp("cur_game_plays", n.plays, { game: numberName }) : null,
        n.bestAttempts !== null ? t("cur_number_best", { game: numberName, attempts: formatUnits(n.bestAttempts, "unit_attempts") }) : null,
        c.plays > 0 ? tp("cur_game_plays", c.plays, { game: countName }) : null,
        c.bestTen !== null ? t("cur_count_best_ten", { score: c.bestTen }) : null,
        c.bestInfinite !== null ? t("cur_count_best_infinite", { streak: c.bestInfinite }) : null,
        c.totalAnswers > 0 ? tp("cur_count_answers", c.totalAnswers) : null,
        h.plays > 0 ? tp("cur_game_plays", h.plays, { game: hangmanName }) : null,
        h.wins > 0 ? tp("cur_hangman_wins", h.wins, { game: hangmanName }) : null,
        h.bestMargin !== null ? t("cur_hangman_margin", { game: hangmanName, lives: formatUnits(h.bestMargin, "unit_lives") }) : null,
        r.plays > 0 ? tp("cur_game_plays", r.plays, { game: rpsName }) : null,
        r.wins > 0 ? tp("cur_rps_wins", r.wins, { game: rpsName }) : null,
        totalPlays > 0 ? tp("cur_total_games", totalPlays) : null
    ];

    return list.filter(text => text !== null);
}

// Dialogos ociosos: ya no salen solos con el tiempo. Uno al azar aparece cuando Yoro se pone feliz
// porque lo tocaron, y dormido a veces murmura (ver js/robot/moods.js)
const murmurKeys = ["murmur_1", "murmur_2", "murmur_3", "murmur_4", "murmur_5", "murmur_6"];
let idleLineTimeout = null;
let idleLineVisible = false;

const pickRandom = list => list[Math.floor(Math.random() * list.length)];

function hideIdleDialogue() {
    clearPausableTimeout(idleLineTimeout);
    idleLineTimeout = null;
    if (!idleLineVisible) return;
    idleLineVisible = false;
    dialogueContainer.style.opacity = 0;
}

function showIdleLine(text, { murmur = false, duration = 3000 } = {}) {
    clearPausableTimeout(idleLineTimeout);
    dialogueParagraph.textContent = text;
    dialogueParagraph.classList.toggle("dialogue-murmur", murmur);
    dialogueContainer.style.opacity = 1;
    idleLineVisible = true;
    idleLineTimeout = setPausableTimeout(hideIdleDialogue, duration);
}

// una curiosidad de las estadisticas, o una frase de relleno si todavia no hay ninguna (o por azar)
function showIdleDialogue() {
    const curiosities = getAvailableCuriosities();
    const useFiller = curiosities.length === 0 || Math.random() < 0.3;
    showIdleLine(useFiller ? t(pickRandom(idleFillerKeys)) : pickRandom(curiosities));
}

function showMurmur() {
    showIdleLine(t(pickRandom(murmurKeys)), { murmur: true, duration: 4500 });
}

// muestra el menu de seleccion de juego
let latestGamesList = [];

function showGameMenu() {
    const menuUI = document.getElementById("game-menu-ui");
    latestGamesList = getLatestGames();

    menuUI.innerHTML = "";

    latestGamesList.forEach(game => {
        const button = document.createElement("button");
        button.textContent = t("game_" + game.gameId);
        button.className = "px-4 py-2 btn-primary";
        button.dataset.gameId = game.gameId;

        menuUI.appendChild(button);
    });

    menuUI.classList.remove("hidden");
    startYoroIdle("menu");

    // Iguala el ancho de todos los botones al del texto más largo entre ellos
    const gameButtons = menuUI.querySelectorAll("button[data-game-id]");
    let maxWidth = 0;
    gameButtons.forEach(button => {
        maxWidth = Math.max(maxWidth, button.offsetWidth);
    });
    gameButtons.forEach(button => {
        button.style.width = `${maxWidth}px`;
    });
}

document.getElementById("game-menu-ui").onclick = (clickEvent) => {
    const button = clickEvent.target.closest("button[data-game-id]");
    if (!button) return;

    const game = latestGamesList.find(g => g.gameId === button.dataset.gameId);
    if (!game) return;

    document.getElementById("game-menu-ui").classList.add("hidden");
    showDialogue(game.replayAcceptDialogue, () => startEvent(game));
};

// muestra el menu de seleccion de modo (generico, para cualquier evento con "modes")
let currentModeMenuEvent = null;

function showModeMenu(event) {
    const modeMenuUI = document.getElementById("mode-menu-ui");
    currentModeMenuEvent = event;
    modeMenuUI.classList.toggle("rps-mode-menu", event.gameId === "rps");
    modeMenuUI.innerHTML = "";

    event.modes.forEach(mode => {
        const wrapper = document.createElement("div");
        wrapper.className = "flex flex-col items-center gap-2 max-w-[160px] text-center";

        const button = document.createElement("button");
        button.textContent = t("mode_" + mode.id);
        button.className = "px-4 py-2 btn-primary w-full";
        button.dataset.modeId = mode.id;

        const description = document.createElement("p");
        description.textContent = t(mode.descriptionKey);
        description.className = "text-label-code font-label-code opacity-70";

        wrapper.appendChild(button);
        wrapper.appendChild(description);
        modeMenuUI.appendChild(wrapper);
    });

    modeMenuUI.classList.remove("hidden");
    startYoroIdle("menu");
}

document.getElementById("mode-menu-ui").onclick = (clickEvent) => {
    const button = clickEvent.target.closest("button[data-mode-id]");
    if (!button || !currentModeMenuEvent) return;

    const mode = currentModeMenuEvent.modes.find(m => m.id === button.dataset.modeId);
    if (!mode) return;

    document.getElementById("mode-menu-ui").classList.add("hidden");
    switchMusic(getGameTracks(currentModeMenuEvent.gameId));
    mode.start(currentModeMenuEvent, mode.id);
};

// muestra el mini-menu de "seguir jugando" (tras repetir un juego desde el menu)
function showContinueMenu() {
    document.getElementById("continue-menu-ui").classList.remove("hidden");
    startYoroIdle("menu");
}

document.getElementById("continue-yes-button").onclick = () => {
    document.getElementById("continue-menu-ui").classList.add("hidden");
    showGameMenu();
};

document.getElementById("continue-later-button").onclick = () => {
    document.getElementById("continue-menu-ui").classList.add("hidden");
    showDialogue(withGesture(continueLaterDialogue, 0, "wave"), () => startYoroIdle());
};

// Botón [Saltar tiempo...]: recarga la página para pasar al siguiente evento sin esperar.
// Solo se muestra si todavía queda algún evento por delante.
const skipTimeButton = document.getElementById("skip-time-button");

function showSkipTimeButton() {
    if (!findNextEvent()) return;
    skipTimeButton.classList.remove("hidden");
}

skipTimeButton.onclick = () => location.reload();

// Arranca el flujo: busca el siguiente evento sin completar y lo reproduce
const nextEvent = findNextEvent();

if (nextEvent && nextEvent.id === "event_1_number_game") {
    // primera visita: Yoro estaba dormido; se despierta, se sorprende y dice "Oh...."
    startYoroWakeUpIntro(() => showDialogue(nextEvent.introDialogue, () => startEvent(nextEvent)));
} else if (nextEvent) {
    showDialogue(withGesture(nextEvent.introDialogue, 0, "wave"), () => startEvent(nextEvent));
} else {
    showDialogue(withGesture(returningDialogue, 0, "wave"), showGameMenu);
}