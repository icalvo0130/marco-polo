import { navigateTo, socket } from "../app.js";

export default function renderScreen2(data) {
  const app = document.getElementById("app");
  
  let playersListHTML = '';
  
  if (data && data.players) {
    playersListHTML = '<ul id="final-players-list">';
    data.players.forEach((player, index) => {
      playersListHTML += `<li>${index + 1}. ${player.nickname} (${player.score} pts)</li>`;
    });
    playersListHTML += '</ul>';
  }
  
  app.innerHTML = `
    <div id="screen2">
      <h2>¡Juego Terminado!</h2>
      <h3>Ganador: ${data.winner ? data.winner.nickname : 'Desconocido'}</h3>
      <p>Puntuacion: ${data.winner ? data.winner.score : 0} puntos</p>
      <div id="final-ranking">
        <h4>Ranking Final:</h4>
        ${playersListHTML}
      </div>
      <button id="sort-alphabetically-final">Ordenar alfabeticamente</button>
      <button id="go-screen-back">Volver al leaderboard</button>
    </div>
  `;

  const goBackButton = document.getElementById("go-screen-back");
  const sortButton = document.getElementById("sort-alphabetically-final");
  let isAlphabetical = false;

  goBackButton.addEventListener("click", () => {
    navigateTo("/");
  });

  if (sortButton && data.players) {
    sortButton.addEventListener("click", () => {
      const playersList = document.getElementById('final-players-list');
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

  socket.on("scoresReset", () => {
    navigateTo("/");
  });
}