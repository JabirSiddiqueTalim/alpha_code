/* =========================
   Helpers
   ========================= */
   const $ = id => document.getElementById(id);
   const qa = sel => Array.from(document.querySelectorAll(sel));
   
   /* =========================
      Navbar scroll highlight
      ========================= */
   const sections = document.querySelectorAll("section");
   const navLinks = document.querySelectorAll(".nav-link");
   
   window.addEventListener("scroll", () => {
     let current = "";
     sections.forEach(section => {
       if (scrollY >= section.offsetTop - 120) current = section.id;
     });
     navLinks.forEach(link => {
       link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
     });
   });
   
   /* =========================
      Banner slider
      ========================= */
   const banners = [
     { img: "https://i.ibb.co/8LB7MbWB/4fa015c8-f384-4c94-a076-dfeee9edeb9e-BD-1976-688-jpg-2200x2200q80-jpg.jpg", alt: "Offer" },
     { img: "https://i.ibb.co/HDVsp7bY/df9f69bf-0dc4-4a02-b2fe-bc39a6c7788a-BD-1976-688-jpg-2200x2200q80-jpg.jpg", alt: "Cleaning" },
     { img: "https://i.ibb.co/C3VJFWK0/f8c5af6b-66ea-451e-81e2-65352f228d97-BD-1976-688-jpg-2200x2200q80-jpg.jpg", alt: "Offer" }
   ];
   
   const bannerContainer = $('banner-container');
   banners.forEach((b, i) => {
     const slide = document.createElement('div');
     slide.className = `absolute inset-0 transition-opacity duration-700 ${i === 0 ? 'opacity-100' : 'opacity-0'} slide`;
     slide.innerHTML = `<img src="${b.img}" alt="${b.alt}" class="w-full h-full object-cover"/>`;
     bannerContainer.appendChild(slide);
   });
   
   let currentSlide = 0;
   const slides = qa('.slide');
   
   function showSlide(index) {
     slides.forEach((slide, i) => slide.style.opacity = i === index ? '1' : '0');
   }
   
   $('nextSlide')?.addEventListener('click', () => {
     currentSlide = (currentSlide + 1) % slides.length;
     showSlide(currentSlide);
   });
   
   $('prevSlide')?.addEventListener('click', () => {
     currentSlide = (currentSlide - 1 + slides.length) % slides.length;
     showSlide(currentSlide);
   });
   
   setInterval(() => {
     currentSlide = (currentSlide + 1) % slides.length;
     showSlide(currentSlide);
   }, 5000);

   
   
   /* =========================
      Products
      ========================= */
   const API_PRODUCTS = 'https://fakestoreapi.com/products';
   let products = [];
   let filteredProducts = [];
   let cart = {};
   
   /* Fetch products from API */
   async function fetchProducts() {
     try {
       const res = await fetch(API_PRODUCTS);
       products = await res.json();
     } catch {
       console.warn('Failed to fetch products, using empty list.');
       products = [];
     }
     filteredProducts = products.slice();
     renderProducts(filteredProducts);
   }
   
   /* Render products in grid */
   function renderProducts(list) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
  
    // Clear previous products
    grid.innerHTML = '';
  
    list.forEach(p => {
      // Create card container
      const card = document.createElement('div');
      card.className = `
        bg-white rounded-lg shadow p-4 flex flex-col h-full 
        hover:shadow-lg transition
      `;
  
      // Card inner content
      card.innerHTML = `
        <!-- Product Image -->
        <div class="h-40 flex items-center justify-center mb-3">
          <img src="${p.image}" alt="${p.title}" class="max-h-40 object-contain"/>
        </div>
  
        <!-- Product Title -->
        <h3 class="font-semibold text-sm mb-1 line-clamp-2">${p.title}</h3>
  
        <!-- Price -->
        <div class="text-rose-700 font-bold mb-2">${p.price} BDT</div>
  
        <!-- Rating -->
        <div class="mb-3 text-xs text-slate-600">
          Rating: ${p.rating?.rate ?? '—'} (${p.rating?.count ?? 0})
        </div>
  
        <!-- Add to Cart Button at the bottom -->
        <div class="mt-auto">
          <button 
            data-id="${p.id}" 
            class="add-to-cart w-full py-2 rounded bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            Add to Cart
          </button>
        </div>
      `;
  
      // Append to grid
      grid.appendChild(card);
    });
  
    // Add click events to buttons
    const addButtons = Array.from(document.querySelectorAll('.add-to-cart'));
    addButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = Number(e.currentTarget.dataset.id);
        addToCart(id); // Your existing addToCart function
      });
    });
   }
   
   /* Search, Sort, Clear Filters */
   function applyFilters(search = '', sort = 'default') {
     filteredProducts = products.filter(p => p.title.toLowerCase().includes(search));
     if (sort === 'low') filteredProducts.sort((a, b) => a.price - b.price);
     if (sort === 'high') filteredProducts.sort((a, b) => b.price - a.price);
     renderProducts(filteredProducts);
   }
   
   $('search-input')?.addEventListener('input', e => applyFilters(e.target.value.toLowerCase(), $('sort-select')?.value || 'default'));
   $('sort-select')?.addEventListener('change', e => applyFilters($('search-input')?.value.toLowerCase(), e.target.value));
   $('clear-filters')?.addEventListener('click', () => {
     $('search-input').value = '';
     $('sort-select').value = 'default';
     applyFilters();
   });

   
   
   /* =========================
      Cart
      ========================= */
   function addToCart(id) {
     const product = products.find(p => p.id === id);
     if (!product) return;
     if (cart[id]) cart[id].qty++;
     else cart[id] = { product, qty: 1 };
     console.log('Cart:', cart);
   }
   /* =========================
   Reviews Carousel
   ========================= */
const reviews = [
  { name: 'Aisha', comment: 'Fruits were very fresh and delivery was fast!', rating: 5, date: '2025-10-15' },
  { name: 'Rafi', comment: 'Quality is great — highly recommended.', rating: 4, date: '2025-09-22' },
  { name: 'Mina', comment: 'Nice packaging and timely delivery.', rating: 5, date: '2025-10-01' }
];

let currentReview = 0;
const reviewContainer = document.getElementById('reviews-container');
const nextBtn = document.getElementById('review-next');
const prevBtn = document.getElementById('review-prev');
let reviewInterval;

/* Render a review */
function renderReview(index) {
  const r = reviews[index];
  if (!reviewContainer) return;

  reviewContainer.innerHTML = `
    <div class="text-center max-w-3xl mx-auto">
      <div class="text-lg font-semibold mb-2">
        ${r.name} — <span class="text-yellow-500">${'★'.repeat(r.rating)}</span>
      </div>
      <div class="text-slate-700 italic">"${r.comment}"</div>
      <div class="text-xs text-slate-500 mt-2">${new Date(r.date).toLocaleDateString()}</div>
    </div>
  `;
}

/* Show next or previous review */
function showReview(delta) {
  currentReview = (currentReview + delta + reviews.length) % reviews.length;
  renderReview(currentReview);
}

/* Initialize carousel */
function initReviews() {
  renderReview(currentReview);

  nextBtn?.addEventListener('click', () => showReview(1));
  prevBtn?.addEventListener('click', () => showReview(-1));

  // Auto-advance every 5 seconds
  reviewInterval = setInterval(() => showReview(1), 5000);

  // Pause on hover
  reviewContainer?.addEventListener('mouseenter', () => clearInterval(reviewInterval));
  reviewContainer?.addEventListener('mouseleave', () => reviewInterval = setInterval(() => showReview(1), 5000));
}

const contactForm = document.getElementById('contact-form');
const successMsg = document.getElementById('contact-success');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  successMsg.classList.remove('hidden');
  contactForm.reset();

  setTimeout(() => {
    successMsg.classList.add('hidden');
  }, 2000);
});



/* Start carousel when DOM is loaded */
document.addEventListener('DOMContentLoaded', initReviews);
   
   /* =========================
      Initialize
      ========================= */
   document.addEventListener('DOMContentLoaded', () => {
     fetchProducts();
   });
   