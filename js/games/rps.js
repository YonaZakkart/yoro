// Piedra, papel o tijeras: tres rondas decisivas; un empate repite la misma ronda.
// Casual: Yoro elige al azar. Desafio: ronda 3 hace trampa. Experto: dos rondas hacen trampa
// y una es aleatoria. Experto permite prórrogas de dos rondas conservando el marcador.

const RPS_CHOICES = ["rock", "paper", "scissors"];
const RPS_BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const RPS_COUNTER = { rock: "paper", paper: "scissors", scissors: "rock" };

function rpsRandomChoice() {
    return RPS_CHOICES[Math.floor(Math.random() * RPS_CHOICES.length)];
}

function rpsCounterChoice(playerChoice) {
    return RPS_COUNTER[playerChoice];
}

function rpsRoundWinner(playerChoice, yoroChoice) {
    if (playerChoice === yoroChoice) return "draw";
    return RPS_BEATS[playerChoice] === yoroChoice ? "player" : "yoro";
}

function rpsChoiceLabel(choice) {
    return t("rps_" + choice);
}

function runRpsGame(event, mode) {
    const ui = document.getElementById("rps-ui");
    const roundLabel = document.getElementById("rps-round-label");
    const choices = document.getElementById("rps-choices");
    const arena = document.getElementById("rps-arena");
    const yoroValue = document.getElementById("rps-yoro-value");
    const playerValue = document.getElementById("rps-player-value");
    const roundResultText = document.getElementById("rps-round-result");
    const nextButton = document.getElementById("rps-next-button");
    const results = document.getElementById("rps-results");
    const resultsTitle = document.getElementById("rps-results-title");
    const resultsLines = document.getElementById("rps-results-lines");
    const acceptButton = document.getElementById("rps-results-accept");
    const extraButton = document.getElementById("rps-extra-button");
    const score = document.getElementById("rps-score");

    let round = 1;
    let playerWins = 0;
    let yoroWins = 0;
    let busy = false;
    let roundLimit = 3;
    let extraWinningRound = null;
    let draws = 0;
    let matchOver = false;
    let finalized = false;
    const decisiveResults = [];
    // En Experto, una ronda al azar es la unica en la que Yoro no hace trampa.
    const expertoRandomRound = mode === "experto" ? 1 + Math.floor(Math.random() * 3) : null;

    setYoroBusy();
    yoroCheers();
    ui.classList.remove("hidden");
    results.classList.add("hidden");
    extraButton.classList.add("hidden");
    prepareRound();

    function prepareRound() {
        busy = false;
        choices.classList.remove("hidden");
        arena.classList.add("hidden");
        nextButton.classList.add("hidden");
        roundResultText.textContent = "";
        yoroValue.textContent = "?";
        playerValue.textContent = "?";
        roundLabel.textContent = t("rps_round", { round, total: roundLimit });
    }

    function yoroChoiceFor(playerChoice) {
        if (mode === "casual") return rpsRandomChoice();
        if (mode === "desafio") {
            return round === 3 ? rpsCounterChoice(playerChoice) : rpsRandomChoice();
        }
        // Cada prórroga reserva una victoria de Yoro; el marcador se conserva.
        if (round > 3) {
            return round === extraWinningRound ? rpsCounterChoice(playerChoice) : rpsRandomChoice();
        }
        // Experto: dos rondas hacen trampa; la ronda elegida al azar no.
        return round === expertoRandomRound ? rpsRandomChoice() : rpsCounterChoice(playerChoice);
    }

    function playRound(playerChoice) {
        if (busy || matchOver || finalized || !RPS_CHOICES.includes(playerChoice)) return;
        busy = true;
        choices.classList.add("hidden");
        arena.classList.remove("hidden");
        nextButton.classList.add("hidden");
        roundResultText.textContent = "";
        yoroValue.textContent = "?";
        playerValue.textContent = "?";

        dialogueContainer.style.opacity = 1;
        dialogueParagraph.textContent = t("rps_count_rock");
        setTimeout(() => {
            dialogueParagraph.textContent = t("rps_count_paper");
        }, 800);
        setTimeout(() => {
            dialogueParagraph.textContent = t("rps_count_scissors");
        }, 1600);
        yoroCelebrate();

        setTimeout(() => {
            const yoroChoice = yoroChoiceFor(playerChoice);
            const result = rpsRoundWinner(playerChoice, yoroChoice);
            yoroValue.textContent = rpsChoiceLabel(yoroChoice);
            playerValue.textContent = rpsChoiceLabel(playerChoice);

            if (result === "draw") {
                draws++;
                roundResultText.textContent = t("rps_round_draw");
                dialogueParagraph.textContent = t("rps_round_draw");
                feelYoro("surprised", 1600);
                nextButton.textContent = t("rps_repeat_round");
                nextButton.classList.remove("hidden");
                busy = false;
                return;
            }

            if (result === "player") {
                playerWins++;
                roundResultText.textContent = t("rps_round_won");
                dialogueParagraph.textContent = t("rps_round_won");
                feelYoro("sad", 2500);
            } else {
                yoroWins++;
                roundResultText.textContent = t("rps_round_lost");
                dialogueParagraph.textContent = t("rps_round_lost");
                feelYoro("happy", 2500);
            }
            decisiveResults.push({ round, result });

            if (round >= roundLimit) {
                nextButton.classList.add("hidden");
                setTimeout(finishMatch, 1400);
            } else {
                nextButton.textContent = t("rps_next_round");
                nextButton.classList.remove("hidden");
            }
            busy = round >= roundLimit;
        }, 2600);
    }

    choices.onclick = (clickEvent) => {
        const button = clickEvent.target.closest("button[data-rps-choice]");
        if (!button || busy) return;
        playRound(button.dataset.rpsChoice);
    };

    nextButton.onclick = () => {
        if (busy || matchOver || finalized) return;
        // Si la ronda fue empate, se repite la misma; si fue decisiva, avanza.
        if (decisiveResults.length < round) {
            prepareRound();
            return;
        }
        round++;
        prepareRound();
    };

    function finishMatch() {
        const playerWon = playerWins > yoroWins;
        matchOver = true;

        // Reaccion final: enojado si el jugador gano las tres rondas.
        if (playerWins === 3 && yoroWins === 0) feelYoro("angry", 4500);
        else if (playerWon) feelYoro("sad", 3500);
        else {
            feelYoro("happy", 3000);
            yoroCelebrate();
        }

        choices.classList.add("hidden");
        arena.classList.add("hidden");
        nextButton.classList.add("hidden");
        roundResultText.textContent = "";
        resultsTitle.textContent = playerWon ? t("rps_results_title_won") : t("rps_results_title_lost");
        resultsLines.replaceChildren(...decisiveResults.map(item => {
            const line = document.createElement("p");
            const resultKey = item.result === "player" ? "rps_result_win" : "rps_result_loss";
            line.textContent = t("rps_result_round", { round: item.round, result: t(resultKey) });
            return line;
        }));
        score.textContent = t("rps_score", { player: playerWins, yoro: yoroWins });
        extraButton.classList.toggle("hidden", mode !== "experto" || playerWon);
        results.classList.remove("hidden");
    }

    extraButton.onclick = () => {
        if (!matchOver || finalized || mode !== "experto") return;
        matchOver = false;
        results.classList.add("hidden");
        roundLimit += 2;
        round++;
        extraWinningRound = round + Math.floor(Math.random() * 2);
        prepareRound();
    };

    acceptButton.onclick = () => {
        if (!matchOver || finalized) return;
        finalized = true;
        const playerWon = playerWins > yoroWins;
        const gameStats = stats.games.rps;
        const modeStats = gameStats.modes[mode];
        for (const entry of [gameStats, modeStats]) {
            entry.plays++;
            entry[playerWon ? "wins" : "losses"]++;
            entry.draws += draws;
        }
        saveStats(stats);
        ui.classList.add("hidden");
        results.classList.add("hidden");
        dialogueContainer.style.opacity = 0;
        finishEvent(event);
    };
}
