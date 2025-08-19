// Library: display games, remove from library

// Get library from localStorage
const library = JSON.parse(localStorage.getItem("library")) || [];
const container = document.getElementById('game-library');

// Display library
function renderLibrary() {
   if (library.length === 0) {
      container.innerHTML = '<p class="info-empty">Library is empty</p>';
   } else {
      container.innerHTML = library.map((game) => {
         // Format price
         let priceHTML = '';
         if (game.percent) {
            priceHTML = `
            <div class="container-discount">
               <p class="percent">-${game.percent}%</p>
               <p class="base-price"><s>${game.price}$</s></p>
               <p class="price-discount">${game["price-discount"]}$</p>
            </div>
            `;
         } else if (game.price === "Free") {
            priceHTML = `<p class="price-free">${game.price}</p>`;
         } else {
            priceHTML = `<p class="price">${game.price}$</p>`;
         }
         
         return `
         <div class="card" data-id="${game.id}">
            <img class="game-img" src="/${game.image}" alt="${game.title}">
            <h2><span class="name-game">${game.title}</span></h2>
            <div class="game-footer">
               <div class="download-game">
                  <i class="fas fa-download" style="color: #bebebe;"></i>
                  <p style="color: #bebebe;">Download</p>
               </div>
               <button class="removeLibrary-btn">Remove</button>
            </div>
         </div>
         `;
      }).join("");
   }
   
   // Add listeners for cards
   addGameOpenListeners();
   addRemoveButtonListeners();
}

// Handler for remove from library buttons
function addRemoveButtonListeners() {
   const removeButtons = container.querySelectorAll('.removeLibrary-btn');
   removeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
         const card = btn.closest('.card');
         const gameId = card.getAttribute('data-id');
         const index = library.findIndex(g => g.id === gameId);
         if (index !== -1) {
            library.splice(index, 1);
            localStorage.setItem('library', JSON.stringify(library));
            renderLibrary();
            // Update cart elements counter
            updateCartElementsCount();
         }
      });
   });
}

renderLibrary();
updateCartElementsCount();