// Main page: display top, free, and discount games, work with wishlist, slider

document.addEventListener("DOMContentLoaded", function () {
   // Update cart elements counter
   updateCartElementsCount();

   // Get wishlist and library from localStorage
   let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
   const library = JSON.parse(localStorage.getItem("library")) || [];

   // Load game data
   fetch("games.json")
      .then(res => res.json())
      .then(data => {
         // --- Top Games ---
         const topGames = data.slice(5, 9);
         const topContainer = document.getElementById("top-games-list");
         topGames.forEach(game => {
            const card = document.createElement("div");
            card.className = "card";
            card.setAttribute("data-id", game.id);

            const isLiked = wishlist.some(wishGame => wishGame.id === game.id);
            const isInLibrary = library.some(libGame => libGame.id === game.id);

            card.innerHTML = `
               <img class="game-img" src="/${game.image}" alt="${game.title}">
               <h2><span class="name-game">${game.title}</span></h2>
               <div class="game-footer">
                  <p class="${game.price === 'Free' ? 'price-free' : 'price'}">${game.price}${game.price !== 'Free' ? '$' : ''}</p>
                  <i class="${isLiked ? 'fas' : 'far'} fa-heart like-btn" style="${isLiked ? 'color: red;' : ''}"></i>
               </div>
            `;

            
            card.querySelector('.game-img').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });

            card.querySelector('.name-game').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });

            // Remove wishlist button if game is already in library
            if (isInLibrary) {
               const likeBtn = card.querySelector('.like-btn');
               if (likeBtn) {
                  likeBtn.style.display = 'none';
               }
            }

            topContainer.appendChild(card);
         });

         // --- Free Games ---
         const freeGames = data.slice(9, 13);
         const freeContainer = document.getElementById("free-games-list");
         freeGames.forEach(game => {
            const card = document.createElement("div");
            card.className = "card";
            card.setAttribute("data-id", game.id);

            const isLiked = wishlist.some(wishGame => wishGame.id === game.id);
            const isInLibrary = library.some(libGame => libGame.id === game.id);

            card.innerHTML = `
               <img class="game-img" src="/${game.image}" alt="${game.title}">
               <h2><span class="name-game">${game.title}</span></h2>
               <div class="game-footer">
                  <p class="price-free">${game.price}</p>
                  <i class="${isLiked ? 'fas' : 'far'} fa-heart like-btn" style="${isLiked ? 'color: red;' : ''}${isInLibrary ? ' display: none;' : ''}"></i>
               </div>
            `;

            card.querySelector('.game-img').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });
            
            card.querySelector('.name-game').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });
            
            // Remove wishlist button if game is already in library
            if (isInLibrary) {
               const likeBtn = card.querySelector('.like-btn');
               if (likeBtn) {
                  likeBtn.style.display = 'none';
               }
            }
            
            freeContainer.appendChild(card);
         });

         // --- Discount Games ---
         const discountGames = data.slice(13, 17);
         const discountContainer = document.getElementById("discount-games-list");
         discountGames.forEach(game => {
            const card = document.createElement("div");
            card.className = "card";
            card.setAttribute("data-id", game.id);

            const isLiked = wishlist.some(wishGame => wishGame.id === game.id);
            const isInLibrary = library.some(libGame => libGame.id === game.id);

            const basePrice =`${game.price}$`;
            const priceDiscount = `${game["price-discount"]}$`;
            card.innerHTML = `
               <img class="game-img" src="/${game.image}" alt="${game.title}">
               <h2><span class="name-game">${game.title}</span></h2>
               <div class="game-footer">
                  <div class="container-discount">
                     <p class="percent">-${game.percent}%</p>
                     <p class="base-price"><s>${basePrice}</s></p>
                     <p class="price-discount">${priceDiscount}</p>
                  </div>
                  <i class="${isLiked ? 'fas' : 'far'} fa-heart like-btn" style="${isLiked ? 'color: red;' : ''}"></i>
               </div>
            `;

            card.querySelector('.game-img').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });

            card.querySelector('.name-game').addEventListener("click", () => {
               window.location.href = "/game/game.html?id=" + game.id;
            });

            // Remove wishlist button if game is already in library
            if (isInLibrary) {
               const likeBtn = card.querySelector('.like-btn');
               if (likeBtn) {
                  likeBtn.style.display = 'none';
               }
            }

            discountContainer.appendChild(card);
         });
      })
      .catch(error => {
         console.error("Failed to fetch games data:", error);
      });
});

// Handle click on "like" (wishlist) icon
document.addEventListener("click", function (e) {
   if (e.target.classList.contains("like-btn")) {
      const card = e.target.closest(".card");
      const gameId = card.getAttribute("data-id");

      if (e.target.classList.contains("far")) {
         e.target.classList.remove("far");
         e.target.classList.add("fas");
         e.target.style.color = "red";
      } else {
         e.target.classList.remove("fas");
         e.target.classList.add("far");
         e.target.style.color = "";
      }

      fetch("games.json")
         .then((res) => res.json())
         .then((games) => {
         const game = games.find((g) => g.id === gameId);
         if (game) {
            addToWishlist(game);
         }
      });
   }
});

// Add or remove game from wishlist
function addToWishlist(game) {
   const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
   const existingGameIndex = wishlist.findIndex((g) => g.id === game.id);
   if (existingGameIndex !== -1) {
      wishlist.splice(existingGameIndex, 1);
   } else {
      wishlist.push(game);
   }
   localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

// --- Main page slider ---
let blockSlider = document.getElementById('slider');
let point = document.querySelectorAll('.point');
let imageSlider = document.querySelectorAll('.slider-img');
let leftBtn = document.querySelector('.leftBtn-slider');
let rightBtn = document.querySelector('.rightBtn-slider');

// Set active slide
point[0].classList.add('active-img');
imageSlider[0].classList.add('active-img');

let counter = 0;

// Data for slider
const sliderData = [
   { id: "uncharted4", title: "Uncharted 4: A Thief's End", price: "30,99$", isFree: false },
   { id: "cyberpunk2077", title: "Cyberpunk 2077", price: "24,99$", isFree: false },
   { id: "heavyrain", title: "Heavy Rain", price: "7,99$", isFree: false },
   { id: "honkaiStarRail", title: "Honkai Star Rail", price: "Free", isFree: true },
   { id: "ghostrunner", title: "Ghostrunner", price: "15,99$", isFree: false }
];

const sliderDescribe = document.getElementById('slider-describe');

// Update slider description
function updateSliderDescribe(index) {
   sliderDescribe.querySelector('h1').textContent = sliderData[index].title;
   sliderDescribe.querySelector('p').textContent = sliderData[index].price;
   const btn = sliderDescribe.querySelector('button');
   btn.textContent = sliderData[index].isFree ? "Play" : "Buy";
   btn.addEventListener('click', () => {
      window.location.href = "/game/game.html?id=" + sliderData[index].id;
   });
}

updateSliderDescribe(0);

// Handlers for slider dots
for (let i = 0; i < point.length; i++) {
   point[i].addEventListener('click', () => {
      for (let j = 0; j < imageSlider.length; j++) {
         point[j].classList.remove('active-img')
         imageSlider[j].classList.remove('active-img')
      }
      counter = i;
      imageSlider[counter].classList.add('active-img');
      point[counter].classList.add('active-img');
      updateSliderDescribe(counter);
   });
}

// Handlers for slider arrows
leftBtn.addEventListener('click', () => {
   for (let j = 0; j < imageSlider.length; j++) {
      point[j].classList.remove('active-img')
      imageSlider[j].classList.remove('active-img')
   }
   counter--;

   if (counter < 0) {
      counter = imageSlider.length - 1
   }

   imageSlider[counter].classList.add('active-img')
   point[counter].classList.add('active-img')
   updateSliderDescribe(counter);
})

rightBtn.addEventListener('click', () => {
   for (let j = 0; j < imageSlider.length; j++) {
      point[j].classList.remove('active-img')
      imageSlider[j].classList.remove('active-img')
   }
   counter++;

   if (counter >= imageSlider.length) {
      counter = 0
   }

   imageSlider[counter].classList.add('active-img')
   point[counter].classList.add('active-img')
   updateSliderDescribe(counter);
})

// Automatic slide switching
function slowSlider () {
   for (let j = 0; j < imageSlider.length; j++) {
      point[j].classList.remove('active-img')
      imageSlider[j].classList.remove('active-img')
   }
   counter++;

   if (counter >= imageSlider.length) {
      counter = 0
   }

   imageSlider[counter].classList.add('active-img')
   point[counter].classList.add('active-img')
   updateSliderDescribe(counter);
}

let interval = 1000*5;
let timerImage = setInterval(() => slowSlider(), interval)

// Stop auto-switching on hover
blockSlider.addEventListener('mouseover', () => {
   clearInterval(timerImage)
})

// Resume auto-switching on mouse leave
blockSlider.addEventListener('mouseleave', () => {
   timerImage = setInterval(() => slowSlider(), interval)
})