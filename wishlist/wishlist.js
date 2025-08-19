// Wishlist: display, remove games from wishlist

// Get wishlist from localStorage
const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
const container = document.getElementById('game-wish');

// Display wishlist
function renderWishlist() {
   const library = JSON.parse(localStorage.getItem("library")) || [];
   
   // Filter free games that are already in the library
   const filteredWishlist = wishlist.filter(game => {
      if (game.price === "Free") {
         return !library.some(libGame => libGame.id === game.id);
      }
      return true;
   });
   
   // Update wishlist if games were removed
   if (filteredWishlist.length !== wishlist.length) {
      wishlist = filteredWishlist;
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
   }
   
   // Display games in wishlist
   if (wishlist.length === 0) {
      container.innerHTML = '<p class="info-empty">Wishlist is empty</p>';
   } else {
      container.innerHTML = wishlist.map((game) => {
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
               ${priceHTML}
               <i class="fas fa-heart like-btn" style="color: red;"></i>
            </div>
         </div>
         `;
      }).join("");
   }
   
   // Add listeners for cards
   addGameOpenListeners();
   addLikeButtonListeners();
}

// Handler for "Like" buttons
function addLikeButtonListeners() {
   const likeButtons = container.querySelectorAll('.like-btn');
   likeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
         const card = btn.closest('.card');
         const gameId = card.getAttribute('data-id');
         const index = wishlist.findIndex(g => g.id === gameId);
         if (index !== -1) {
            wishlist.splice(index, 1);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            renderWishlist();
         }
      });
   });
}

renderWishlist();
updateCartElementsCount();