import { makeRequest, navigateTo, socket } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  
  let playersListHTML = '';
  let sortAlphabeticallyBtn = '';
  
  if (data.gameFinished && data.players) {
    playersListHTML = '<div id="final-ranking"><h3>Ranking Final:</h3><ul id="players-list">';
    data.players.forEach((player, index) => {
      playersListHTML += `<li>${index + 1}. ${player.nickname} (${player.score} pts)</li>`;
    });
    playersListHTML += '</ul></div>';
    sortAlphabeticallyBtn = '<button id="sort-alphabetically">Ordenar alfabeticamente</button>';
  }
  
  app.innerHTML = `
    <div id="game-over">
      <h1>Game Over</h1>
      <h2 id="game-result">${data.message}</h2>
      ${playersListHTML}
      <button id="restart-button">Restart game</button>
      ${sortAlphabeticallyBtn}
    </div>
  `;

  console.log("data", data);

  const restartButton = document.getElementById("restart-button");
  const sortButton = document.getElementById("sort-alphabetically");

  restartButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  if (sortButton && data.players) {
    let isAlphabetical = false;
    sortButton.addEventListener("click", () => {
      const playersList = document.getElementById('players-list');
      const sortedPlayers = isAlphabetical 
        ? [...data.players].sort((a, b) => b.score - a.score)
        : [...data.players].sort((a, b) => a.nickname.localeCompare(b.nickname));
      
      playersList.innerHTML = '';
      sortedPlayers.forEach((player, index) => {
        const li = document.createElement('li');
        li.textContent = `${index + 1}. ${player.nickname} (${player.score} pts)`;
        playersList.appendChild(li);
      });
      
      isAlphabetical = !isAlphabetical;
      sortButton.textContent = isAlphabetical ? 'Ordenar por puntuacion' : 'Ordenar alfabeticamente';
    });
  }

  socket.on("startGame", (role) => {
    const result = socket.id;
    makeRequest("/api/game/leaderboard", "GET").then(response => {
      const player = response.players.find(p => p.id === socket.id);
      navigateTo("/game", { 
        nickname: player ? player.nickname : data.nickname, 
        role,
        score: player ? player.score : 0
      });
    });
  });

  socket.on("scoresReset", () => {
    navigateTo("/lobby", { nickname: data.nickname, players: [] });
  });
}