// Update cart elements counter
function updateCartElementsCount() {
   const cartElements = document.querySelectorAll('.cart-elements');
   if (cartElements.length > 0) {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      const count = cart.length;
      cartElements.forEach(element => {
         if (count === 0) {
            element.style.display = 'none';
         } else {
            element.style.display = 'flex';
            element.textContent = count;
         }
      });
   }
}