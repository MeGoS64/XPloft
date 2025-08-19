// Cart: display, remove, buy games, work with wishlist

// Get cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];
const container = document.getElementById('game-cart');

// Display cart
function renderCart() {
   const library = JSON.parse(localStorage.getItem("library")) || [];
   
   // Filter free games that are already in the library
   const filteredCart = cart.filter(game => {
      if (game.price === "Free") {
         return !library.some(libGame => libGame.id === game.id);
      }
      return true;
   });
   
   // Update cart if games were removed
   if (filteredCart.length !== cart.length) {
      cart = filteredCart;
      localStorage.setItem('cart', JSON.stringify(cart));
   }
   
   // Display games in cart
   if (cart.length === 0) {
      container.innerHTML = '<p class="info-empty">Cart is empty</p>';
   } else {
      container.innerHTML = cart.map((game) => {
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
         
         // Check if in wishlist
         const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
         const isLiked = wishlist.some(wishGame => wishGame.id === game.id);
         
         return `
         <div class="card" data-id="${game.id}">
            <img class="game-img" src="/${game.image}" alt="${game.title}">
            <h2><span class="name-game">${game.title}</span></h2>
            <div class="game-footer">
               ${priceHTML}
               <i class="${isLiked ? 'fas' : 'far'} fa-heart like-btn" style="${isLiked ? 'color: red;' : ''}" data-id="${game.id}"></i>
            </div>
            <button class="removeCart-btn">Remove</button>
         </div>
         `;
      }).join("");
   }
   
   // Add listeners for cards
   addGameOpenListeners();
   addLikeButtonListeners();
   addRemoveButtonListeners();
}

// Handler for remove from cart buttons
function addRemoveButtonListeners() {
   const removeButtons = container.querySelectorAll('.removeCart-btn');
   removeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
         const card = btn.closest('.card');
         const gameId = card.getAttribute('data-id');
         const index = cart.findIndex(g => g.id === gameId);
         if (index !== -1) {
            cart.splice(index, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
            updateTotalPrice();
            updateCartElementsCount();
         }
      });
   });
}

// Handler for "Like" (wishlist) buttons in cart
function addLikeButtonListeners() {
   container.addEventListener('click', function(e) {
      if (e.target.classList.contains('like-btn')) {
         const btn = e.target;
         const card = btn.closest('.card');
         const gameId = card.getAttribute('data-id');
         let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
         const index = wishlist.findIndex(g => g.id === gameId);
         if (index !== -1) {
            wishlist.splice(index, 1);
            btn.classList.remove('fas');
            btn.classList.add('far');
            btn.style.color = '';
         } else {
            const game = cart.find(g => g.id === gameId);
            if (game) {
               wishlist.push(game);
               btn.classList.remove('far');
               btn.classList.add('fas');
               btn.style.color = 'red';
            }
         }
         localStorage.setItem('wishlist', JSON.stringify(wishlist));
      }
   });
}

// Update total price in cart
function updateTotalPrice() {
   let total = 0;
   cart.forEach(game => {
      if (game.percent) {
         let priceStr = game["price-discount"];
         priceStr = priceStr.replace(',', '.');
         total += parseFloat(priceStr);
      } else if (game.price === "Free") {
         total += 0;
      } else {
         let priceStr = game.price;
         priceStr = priceStr.replace(',', '.');
         total += parseFloat(priceStr);
      }
   });
   
   // Update price display
   const totalPrice = document.getElementById('total-price');
   const allPrice = document.querySelector('.all-price');
   if (cart.length > 0) {
      allPrice.style.display = 'flex';
      totalPrice.textContent = `Total: ${total.toFixed(2)}$`;
   } else {
      allPrice.style.display = 'none';
   }
}

// Handler for "Buy All" button (buy all games from cart)
document.querySelector('.buyAll-btn').addEventListener('click', function() {
   let total = 0;
   cart.forEach(game => {
      if (game.percent) {
         let priceStr = game["price-discount"];
         priceStr = priceStr.replace(',', '.');
         total += parseFloat(priceStr);
      } else if (game.price === "Free") {
         total += 0;
      } else {
         let priceStr = game.price;
         priceStr = priceStr.replace(',', '.');
         total += parseFloat(priceStr);
      }
   });
   
   // Add handlers for modal window buttons
   const modal = document.getElementById('order-modal');
   document.querySelector('.go-library-btn').onclick = () => {
      window.location.href = '/library/library.html';
   };
   document.querySelector('.continue-btn').onclick = () => {
      modal.style.display = 'none';
      renderCart();
      updateTotalPrice();
      updateCartElementsCount();
   };

   if (total === 0) {
      // If all games are free
      addAllToLibrary();
      document.getElementById('order-modal').style.display = 'flex';
   } else {
      // If there are paid games
      document.getElementById('payment-modal').style.display = 'flex';
      document.getElementById('payment-error').style.display = 'none';
      document.getElementById('payment-form').reset();

      let paymentCancelled = false;

      // Handler for payment form
      document.getElementById('payment-form').onsubmit = function(e) {
         e.preventDefault();
         if (paymentCancelled) {
            paymentCancelled = false;
            return;
         }
         const number = document.getElementById('card-number').value;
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

         addAllToLibrary();
         document.getElementById('payment-modal').style.display = 'none';
         document.getElementById('order-modal').style.display = 'flex';
      };

      // Handler for "Cancel" button in payment modal
      document.getElementById('cancel-payment').onclick = function() {
         paymentCancelled = true;
         document.getElementById('payment-modal').style.display = 'none';
      };
   }
});

// Add all games from cart to library
function addAllToLibrary() {
   let library = JSON.parse(localStorage.getItem('library')) || [];
   let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
   let localCart = JSON.parse(localStorage.getItem('cart')) || [];

   // Add games to library
   localCart.forEach(game => {
      library.push(game);
   });

   // Remove all games from cart
   localCart = [];

   // Remove all wishlist games that are in library
   wishlist = wishlist.filter(wishGame => !library.some(libGame => libGame.id === wishGame.id));

   // Update localStorage
   localStorage.setItem('library', JSON.stringify(library));
   localStorage.setItem('cart', JSON.stringify(localCart));
   localStorage.setItem('wishlist', JSON.stringify(wishlist));

   // Update global cart variable
   cart = [];

   renderCart();
   updateTotalPrice();
   updateCartElementsCount();
}

// Add auto-slash for MM/YY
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

// Initial render of cart and update price/counter
renderCart();
updateTotalPrice();
updateCartElementsCount();