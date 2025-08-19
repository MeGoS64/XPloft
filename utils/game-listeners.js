// Handler for game clicks
function addGameOpenListeners() {
   const gameImages = container.querySelectorAll('.game-img');
   const gameNames = container.querySelectorAll('.name-game');
   
   gameImages.forEach(img => {
      img.addEventListener('click', () => {
         const card = img.closest('.card');
         const gameId = card.getAttribute('data-id');
         window.location.href = `/game/game.html?id=${gameId}`;
      });
   });
   
   gameNames.forEach(name => {
      name.addEventListener('click', () => {
         const card = name.closest('.card');
         const gameId = card.getAttribute('data-id');
         window.location.href = `/game/game.html?id=${gameId}`;
      });
   });
}