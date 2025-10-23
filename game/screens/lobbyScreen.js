import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderLobbyScreen(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="lobby-screen">
      <h2 id="nickname-display">${data.nickname}</h2>
      <p>
        Esperando a que otros se unan:
        <b id="users-count"><b>0</b></b> usuarios en la sala
      </p>
      <button id="start-button">Start game</button>
    </div>
  `;

  const startButton = document.getElementById("start-button");
  const usersCount = document.getElementById("users-count");

  usersCount.innerHTML = data?.players.length || 0;

  socket.on("userJoined", (data) => {
    console.log(data);
    usersCount.innerHTML = data?.players.length || 0;
  });

  startButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  socket.on("startGame", async (role) => {
    const response = await makeRequest("/api/game/leaderboard", "GET");
    const player = response.players.find(p => p.id === socket.id);
    navigateTo("/game", { 
      nickname: player ? player.nickname : data.nickname, 
      role,
      score: player ? player.score : 0
    });
  });

  socket.on("scoresReset", (gameData) => {
    usersCount.innerHTML = gameData?.players.length || 0;
  });
}