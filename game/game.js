// Game page: display details, wishlist, cart, buy, payment

// Get game ID from URL
document.addEventListener("DOMContentLoaded", () => {
   const gameId = new URLSearchParams(window.location.search).get("id");
   const container = document.getElementById("details-info");

   // Load game data
   fetch("/games.json")
      .then(res => res.json())
      .then(games => {
         const game = games.find(g => g.id === gameId);
         if (!game) return container.innerHTML = "<h1>Game not found</h1>";

         // Create stars for rating
         const stars = (() => {
            const full = Math.floor(game.rating);
            const half = game.rating - full >= 0.5 ? 1 : 0;
            const empty = 5 - full - half;
            return `<i class="fas fa-star mark"></i>`.repeat(full) +
               (half ? `<i class="fas fa-star-half-alt mark"></i>` : "") +
               `<i class="far fa-star mark"></i>`.repeat(empty);
         })();

         const isFree = game.price === "Free";
         
         // Check game status in library, cart, and wishlist
         let library = JSON.parse(localStorage.getItem('library')) || [];
         const isInLibrary = library.some(g => g.id === gameId);
         
         let cart = JSON.parse(localStorage.getItem('cart')) || [];
         const isInCart = cart.some(g => g.id === gameId);
         
         let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
         const isInWishlist = wishlist.some(g => g.id === gameId);

         // Display game info
         container.innerHTML = `
         <h1 class="game-name">${game.title}</h1>

         <div class="main-info">

            <div class="describe-game">
               <video class="info-video" src="/${game.video}" autoplay muted controls></video>

               <h2>Game Description</h2>
               <div class="game-description">${game.description.join("<br><br>")}</div>

               <div class="system-requirements">
                  <h2>System Requirements</h2>

                     <table class="requirements-table">
                           <tr>
                              <th>Minimum</th>
                              <th>Recommended</th>
                           </tr>
                           <tr>
                              <td>
                                 <span class="specs">OS:</span> ${game.minRequirements[0]}<br>
                                 <span class="specs">Processor:</span> ${game.minRequirements[1]}<br>
                                 <span class="specs">Memory:</span> ${game.minRequirements[2]}<br>
                                 <span class="specs">Graphics:</span> ${game.minRequirements[3]}<br>
                                 <span class="specs">Storage:</span> ${game.minRequirements[4]}
                              </td>
                              <td>
                                 <span class="specs">OS:</span> ${game.recomRequirements[0]}<br>
                                 <span class="specs">Processor:</span> ${game.recomRequirements[1]}<br>
                                 <span class="specs">Memory:</span> ${game.recomRequirements[2]}<br>
                                 <span class="specs">Graphics:</span> ${game.recomRequirements[3]}<br>
                                 <span class="specs">Storage:</span> ${game.recomRequirements[4]}
                              </td>
                           </tr>
                     </table>

               </div>
            </div>

            <div class="buy-block">
               <h2 class="genre">Genres:</h2>
               <div class="genres-block">${game.genres.map(g => `<p class="genres">${g}</p>`).join("")}</div>
               ${
               game.percent
                  ? `<div class="container-discount">
                        <p class="percent">-${game.percent}%</p>
                        <p class="base-price"><s>${game.price}$</s></p>
                        <p class="price-discount">${game["price-discount"]}$</p>
                     </div>`
                  : `<h2 class="game-price">${isFree ? game.price : game.price + '$'}</h2>`
               }
               ${!isInLibrary ? `<button class="buy-btn">${isFree ? "Get Now" : "Buy Now"}</button>` : `<button class="buy-btn" onclick="window.location.href='/library/library.html'">Go to Library</button>`}

               ${!isInLibrary ? `
               <div class="cart-and-wish">
                  <button class="add-cart-btn">Add to Cart</button>
                  <button class="add-wish-btn"><i class="far fa-heart like-btn"></i></button>
               </div>
               ` : ''}

               <div class="marks-block">${stars}<p class="result-mark">${game.rating}</p></div>

               <div class="game-details">
                  <hr><p class="developer">Developer: <span class="detail-value">${game.developer}</span></p>
                  <hr><p class="publisher">Publisher: <span class="detail-value">${game.publisher}</span></p>
                  <hr><p class="release-date">Release: <span class="detail-value">${game.realeaseDate}</span></p>
                  <hr><p class="platforms">Platforms: <span class="detail-value">${game.platforms}</span></p>
                  <hr>
               </div>

            </div>
         </div>
         `;

         const addWishBtn = document.querySelector('.add-wish-btn');
         const likeIcon = addWishBtn?.querySelector('.like-btn');
         const addCartBtn = document.querySelector('.add-cart-btn');
         const buyBtn = document.querySelector('.buy-btn');

         // Update "Like" button state
         if (likeIcon) {
            if (isInWishlist) {
               likeIcon.classList.remove('far');
               likeIcon.classList.add('fas');
               likeIcon.style.color = 'red';
            } else {
               likeIcon.classList.remove('fas');
               likeIcon.classList.add('far');
               likeIcon.style.color = '';
            }

            // Add/remove from wishlist
            addWishBtn.addEventListener('click', () => {
               wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
               const index = wishlist.findIndex(g => g.id === gameId);
               if (index === -1) {
                  wishlist.push(game);
                  likeIcon.classList.remove('far');
                  likeIcon.classList.add('fas');
                  likeIcon.style.color = 'red';
               } else {
                  wishlist.splice(index, 1);
                  likeIcon.classList.remove('fas');
                  likeIcon.classList.add('far');
                  likeIcon.style.color = '';
               }
               localStorage.setItem('wishlist', JSON.stringify(wishlist));
            });
         }

         // Handler for "Add to Cart" button
         if (addCartBtn) {
            if (isInCart) {
               addCartBtn.innerHTML = 'Go to Cart';
            }

            addCartBtn.addEventListener('click', () => {
               let cart = JSON.parse(localStorage.getItem('cart')) || [];
               const index = cart.findIndex(g => g.id === gameId);
               if (index === -1) {
                  cart.push(game);
                  addCartBtn.innerHTML = 'Go to Cart';
               } else {
                  window.location.href = '/cart/cart.html';
               }
               localStorage.setItem('cart', JSON.stringify(cart));
               updateCartElementsCount();
            });
         }

         // Handler for "Buy/Get Now" button
         if (!isInLibrary) {
            buyBtn.addEventListener('click', () => {
               if (isFree) {
                  let currentLibrary = JSON.parse(localStorage.getItem('library')) || [];
                  if (!currentLibrary.some(g => g.id === gameId)) {
                     currentLibrary.push(game);
                     localStorage.setItem('library', JSON.stringify(currentLibrary));
                     buyBtn.textContent = 'Go to Library';
                     buyBtn.onclick = () => window.location.href = '/library/library.html';

                     // Remove from cart and wishlist
                     let cart = JSON.parse(localStorage.getItem('cart')) || [];
                     const cartIndex = cart.findIndex(g => g.id === gameId);
                     if (cartIndex !== -1) {
                        cart.splice(cartIndex, 1);
                        localStorage.setItem('cart', JSON.stringify(cart));
                        // Update cart elements counter
                        updateCartElementsCount();
                     }
                     
                     let wish = JSON.parse(localStorage.getItem('wishlist')) || [];
                     const wishIndex = wish.findIndex(g => g.id === gameId);
                     if (wishIndex !== -1) {
                        wish.splice(wishIndex, 1);
                        localStorage.setItem('wishlist', JSON.stringify(wish));
                     }
                     
                     // Hide cart and wishlist buttons
                     const cartAndWish = document.querySelector('.cart-and-wish');
                     if (cartAndWish) {
                        cartAndWish.style.display = 'none';
                     }

                     // Show modal window
                     document.querySelector('.order-modal-text').textContent = `${game.title} is already in your library`;
                     document.getElementById('order-modal').style.display = 'flex';
                  } else {
                     window.location.href = '/library/library.html';
                  }
               } else {
                  // Paid game: show payment modal
                  document.getElementById('payment-modal').style.display = 'flex';
                  document.getElementById('payment-error').style.display = 'none';
                  document.getElementById('payment-form').reset();
               }
            });
         }

         // Add handlers for modal window buttons
         const modal = document.getElementById('order-modal');
         document.querySelector('.go-library-btn').onclick = () => {
            window.location.href = '/library/library.html';
         };
         document.querySelector('.continue-btn').onclick = () => {
            modal.style.display = 'none';
         };

      })
      .catch(() => container.innerHTML = "<h1>Error loading game data</h1>");
});

// Update cart elements counter
updateCartElementsCount();

// --- Payment modal logic ---
let paymentCancelled = false;

document.getElementById('payment-form').onsubmit = function(e) {
   e.preventDefault();
   if (paymentCancelled) {
      paymentCancelled = false;
      return;
   }
   
   const number = document.getElementById('card-number').value;
   // MM/YY: remove all non-digit characters for validation
   let expiryRaw = document.getElementById('card-expiry').value.replace(/\D/g, '');
   const cvc = document.getElementById('card-cvc').value;

   // Validation: 16-19 digits for card, 4 digits for MMYY, 3 or 4 for CVC
   if (
      number.length < 16 || number.length > 19 ||
      expiryRaw.length !== 4 ||
      cvc.length < 3 || cvc.length > 4
   ) {
      document.getElementById('payment-error').textContent = 'Please enter valid card details';
      document.getElementById('payment-error').style.display = 'block';
      return;
   }

   let currentLibrary = JSON.parse(localStorage.getItem('library')) || [];
   const gameId = new URLSearchParams(window.location.search).get("id");
   fetch("/games.json")
      .then(res => res.json())
      .then(games => {
         const game = games.find(g => g.id === gameId);

         if (!currentLibrary.some(g => g.id === gameId)) {
            currentLibrary.push(game);
            localStorage.setItem('library', JSON.stringify(currentLibrary));
         }

         document.getElementById('payment-modal').style.display = 'none';
         document.querySelector('.order-modal-text').textContent = `${game.title} is already in your library`;
         document.getElementById('order-modal').style.display = 'flex';
         const buyBtn = document.querySelector('.buy-btn');
         if (buyBtn) {
            buyBtn.textContent = 'Go to Library';
            buyBtn.onclick = () => window.location.href = '/library/library.html';
         }

         let cart = JSON.parse(localStorage.getItem('cart')) || [];
         const cartIndex = cart.findIndex(g => g.id === gameId);
         if (cartIndex !== -1) {
            cart.splice(cartIndex, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartElementsCount();
         }
         let wish = JSON.parse(localStorage.getItem('wishlist')) || [];
         const wishIndex = wish.findIndex(g => g.id === gameId);
         if (wishIndex !== -1) {
            wish.splice(wishIndex, 1);
            localStorage.setItem('wishlist', JSON.stringify(wish));
         }
         const cartAndWish = document.querySelector('.cart-and-wish');
         if (cartAndWish) {
            cartAndWish.style.display = 'none';
         }
      });
};

// Handler for "Cancel" button in payment modal
document.getElementById('cancel-payment').onclick = function() {
   paymentCancelled = true;
   document.getElementById('payment-modal').style.display = 'none';
};

// Allow only digits for all card fields
['card-number', 'card-expiry', 'card-cvc'].forEach(id => {
   const input = document.getElementById(id);
   input.addEventListener('input', function() {
      // For MM/YY automatically add slash after two digits, but keep only digits for validation
      if (id === 'card-expiry') {
         let val = this.value.replace(/\D/g, '');
         if (val.length > 2) {
            this.value = val.slice(0,2) + '/' + val.slice(2,4);
         } else {
            this.value = val;
         }
      } else {
         this.value = this.value.replace(/\D/g, '');
      }
   });
});