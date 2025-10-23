import { navigateTo, socket } from "../app.js";

export default function renderScreen1() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="screen1">
      <h2>Leaderboard - Tiempo Real</h2>
      <button id="reset-scores-btn">Limpiar puntuaciones y reiniciar</button>
      <div id="players-container">
        <p>Esperando jugadores...</p>
      </div>
    </div>
  `;

  const playersContainer = document.getElementById("players-container");
  const resetBtn = document.getElementById("reset-scores-btn");

  function renderPlayers(gameData) {
    if (!gameData.players || gameData.players.length === 0) {
      playersContainer.innerHTML = '<p>Esperando jugadores...</p>';
      return;
    }

    const sortedPlayers = [...gameData.players].sort((a, b) => b.score - a.score);
    
    playersContainer.innerHTML = '<ul id="leaderboard-list"></ul>';
    const list = document.getElementById('leaderboard-list');
    
    sortedPlayers.forEach((player, index) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="rank">${index + 1}.</span>
        <span class="nickname">${player.nickname}</span>
        <span class="score">${player.score} pts</span>
      `;
      list.appendChild(li);
    });
  }

  resetBtn.addEventListener("click", async () => {
    try {
      const BASE_URL = "http://localhost:5050";
      const response = await fetch(`${BASE_URL}/api/game/reset-scores`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Scores reset:", result);
    } catch (error) {
      console.error("Failed to reset scores:", error);
    }
  });

  socket.on("updateLeaderboard", (gameData) => {
    console.log("Leaderboard updated:", gameData);
    renderPlayers(gameData);
  });

  socket.on("userJoined", (gameData) => {
    console.log("User joined:", gameData);
    renderPlayers(gameData);
  });

  socket.on("scoresReset", (gameData) => {
    console.log("Scores reset:", gameData);
    renderPlayers(gameData);
  });

  socket.on("gameFinished", (data) => {
    navigateTo("/screen2", { 
      winner: data.winner,
      players: data.players
    });
  });

  fetch("http://localhost:5050/api/game/leaderboard")
    .then(response => response.json())
    .then(gameData => {
      renderPlayers(gameData);
    })
    .catch(error => {
      console.error("Failed to fetch initial leaderboard:", error);
    });
}