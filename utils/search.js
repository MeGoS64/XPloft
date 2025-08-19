const searchForm = document.getElementById('search-bar');
const searchInput = searchForm.querySelector('input');
const searchResults = document.getElementById('search-results');
let allGames = [];

// Load all games for search
fetch("/games.json")
   .then(res => res.json())
   .then(games => {
      allGames = games;
   });

   
searchInput.addEventListener('input', function() {
   const query = this.value.trim().toLowerCase();
   if (!query) {
      searchResults.style.display = 'none';
      searchResults.innerHTML = '';
      return;
   }

   const matches = allGames.filter(game => game.title.toLowerCase().includes(query));

   if (matches.length === 0) {
      searchResults.innerHTML = '<div style="padding:15px; color:#bbb;">No results found</div>';
      searchResults.style.display = 'block';
      return;
   }

   // Display up to 3 results
   const limitedMatches = matches.slice(0, 3);

   searchResults.innerHTML = limitedMatches.map(game => {
      let priceText = '';
      if (game["price-discount"]) {
         priceText = `${game["price-discount"]}$`;
      } else if (game.price === 'Free') {
         priceText = 'Free';
      } else {
         priceText = `${game.price}$`;
      }
      return `
         <div class="search-result-item" data-id="${game.id}">
            <img class="search-result-img" src="/${game.image}">
            <span class="search-result-title">${game.title}</span>
            <span class="search-result-price">${priceText}</span>
         </div>
      `;
   }).join('');
   searchResults.style.display = 'block';
});

// Click on search result
searchResults.addEventListener('click', function(e) {
   const item = e.target.closest('.search-result-item');
   if (item) {
      window.location.href = `/game/game.html?id=${item.getAttribute('data-id')}`;
   }
});

// Prevent default form submission
searchForm.addEventListener('submit', function(e) {
   e.preventDefault();
   if (searchResults.style.display === 'block') {
      const firstItem = searchResults.querySelector('.search-result-item');
      if (firstItem) {
         window.location.href = `/game/game.html?id=${firstItem.getAttribute('data-id')}`;
      }
   }
});