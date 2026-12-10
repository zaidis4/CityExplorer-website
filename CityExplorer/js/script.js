// City Explorer - interactive behaviour only.
// 1. Favourites: read and save attraction IDs.
const storageKey = "cityExplorerFavourites";
function getFavourites() {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); }
    catch (error) { return []; }
}
function updateFavourites() {
    const ids = getFavourites();
    for (let count of document.querySelectorAll(".fav-count")) {
        count.textContent = ids.length;
    }
    for (let button of document.querySelectorAll(".fav-btn, .hero-favourite, .detail-favourite")) {
        const item = button.closest("[data-id]");
        const saved = ids.includes(item.getAttribute("data-id"));
        button.setAttribute("aria-pressed", String(saved));
        const icon = button.querySelector('span[aria-hidden="true"]');
        if (saved) { icon.textContent = "♥"; }
        else { icon.textContent = "♡"; }
        if (button.classList.contains("fav-btn")) {
            button.setAttribute("aria-label", (saved ? "Remove " : "Add ") + item.querySelector("h3").textContent.trim() + (saved ? " from favourites" : " to favourites"));
        } else {
            button.lastChild.textContent = saved ? " Remove from favourites" : " Add to favourites";
        }
    }
    let total = 0;
    for (let card of document.querySelectorAll("#favourite-list .card")) {
        if (ids.includes(card.getAttribute("data-id"))) { card.style.display = ""; total++; }
        else { card.style.display = "none"; }
    }
    const empty = document.getElementById("empty-favourites");
    if (empty) empty.hidden = total !== 0;
}
for (let button of document.querySelectorAll(".fav-btn, .hero-favourite, .detail-favourite")) {
    button.addEventListener("click", function () {
        const id = button.closest("[data-id]").getAttribute("data-id");
        const ids = getFavourites();
        if (ids.includes(id)) { ids.splice(ids.indexOf(id), 1); }
        else { ids.push(id); }
        localStorage.setItem(storageKey, JSON.stringify(ids));
        updateFavourites();
    });
}
updateFavourites();

// 2. Search and category filtering.
const searchInput = document.getElementById("search");
let category = "all";
function filterCards() {
    let total = 0;
    const text = searchInput.value.toLowerCase().trim();
    for (let card of document.querySelectorAll("#attraction-list .card")) {
        if (card.textContent.toLowerCase().includes(text) && (category === "all" || card.getAttribute("data-category") === category)) {
            card.style.display = ""; total++;
        } else { card.style.display = "none"; }
    }
    document.getElementById("results-status").textContent = total + " attraction(s) found.";
}
if (searchInput) {
    searchInput.addEventListener("input", filterCards);
    document.getElementById("attraction-search-form").addEventListener("submit", function(event) { event.preventDefault(); filterCards(); });
    for (let button of document.querySelectorAll(".category-pill")) {
        button.addEventListener("click", function() {
            category = button.getAttribute("data-category");
            for (let pill of document.querySelectorAll(".category-pill")) pill.setAttribute("aria-pressed", String(pill === button));
            filterCards();
        });
    }
    filterCards();
}
// 3. Open or close the navigation on smaller screens.
const menuButton = document.querySelector(".menu-toggle");
if (menuButton) {
  menuButton.addEventListener("click", function () {
    const navigation = document.getElementById("main-nav");
    navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(navigation.classList.contains("open")));
  });
}

// 4. Check contact form inputs. This demonstration does not send emails.
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = contactForm.elements.name.value.trim();
    const email = contactForm.elements.email.value.trim();
    const message = contactForm.elements.message.value.trim();
    const formStatus = document.getElementById("form-status");
    const emailPattern = /^\S+@\S+\.\S+$/;

    if (name.length < 2 || !emailPattern.test(email) || message.length < 10) {
      formStatus.textContent =
        "Please enter a name (2+ characters), valid email and message (10+ characters).";
      return;
    }

    formStatus.textContent =
      "Validation successful. This demonstration does not send messages.";
  });
}





// 5. Homepage image slider (only runs when the slider exists).
const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".slide-dot");
let currentSlide = 0;

function showSlide(number) {
  if (slides.length === 0) return;
  currentSlide = (number + slides.length) % slides.length;

  slides.forEach(function (slide, index) {
    const isActive = index === currentSlide;
    slide.classList.toggle("active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
    slide.inert = !isActive; // Do not tab into hidden slide links.
  });

  dots.forEach(function (dot, index) {
    dot.classList.toggle("active", index === currentSlide);
    if (index === currentSlide) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

if (slides.length > 0) {
  document.querySelector(".previous-slide").addEventListener("click", function () {
    showSlide(currentSlide - 1);
  });
  document.querySelector(".next-slide").addEventListener("click", function () {
    showSlide(currentSlide + 1);
  });
  dots.forEach(function (dot, index) {
    dot.addEventListener("click", function () { showSlide(index); });
  });

  // Automatically change the picture every five seconds.
  // Pause while a visitor hovers over or focuses on the slider.
  const slider = document.querySelector(".hero-slider");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    setInterval(function () {
      if (!slider.matches(":hover") && !slider.contains(document.activeElement) && !document.hidden) {
        showSlide(currentSlide + 1);
      }
    }, 5000);
  }
}



// 6. Gallery: enlarge existing HTML images.
const viewer = document.querySelector(".gallery-lightbox");
const photos = document.querySelectorAll(".gallery-photo img");
if (viewer && photos.length) {
    let activePhoto = 0;
    let returnFocus;
    function showPhoto(index) {
        activePhoto = (index + photos.length) % photos.length;
        const photo = photos[activePhoto];
        const large = viewer.querySelector("figure img");
        large.onerror = function() { large.onerror = null; large.src = photo.getAttribute("data-fallback"); };
        large.src = photo.getAttribute("data-full");
        large.alt = photo.alt;
        viewer.querySelector("figcaption").textContent = photo.parentElement.querySelector("figcaption").textContent;
        viewer.querySelector(".lightbox-count").textContent = (activePhoto + 1) + " / " + photos.length;
        viewer.querySelector(".lightbox-credit").href = photo.getAttribute("data-source");
    }
    function openGallery(index) {
        returnFocus = document.activeElement;
        viewer.hidden = false;
        document.body.classList.add("lightbox-open");
        showPhoto(index);
        viewer.querySelector(".lightbox-close").focus();
    }
    function closeGallery() {
        viewer.hidden = true;
        document.body.classList.remove("lightbox-open");
        returnFocus.focus();
    }
    for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        function fallback() { photo.removeEventListener("error", fallback); photo.src = photo.getAttribute("data-fallback"); }
        photo.addEventListener("error", fallback);
        if (photo.complete && !photo.naturalWidth) fallback();
        photo.addEventListener("click", function() { openGallery(i); });
        photo.addEventListener("keydown", function(event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openGallery(i); } });
    }
    viewer.querySelector(".lightbox-close").addEventListener("click", closeGallery);
    viewer.querySelector(".lightbox-prev").addEventListener("click", function() { showPhoto(activePhoto - 1); });
    viewer.querySelector(".lightbox-next").addEventListener("click", function() { showPhoto(activePhoto + 1); });
    viewer.addEventListener("click", function(event) { if (event.target === viewer) closeGallery(); });
    document.addEventListener("keydown", function(event) {
        if (viewer.hidden) return;
        if (event.key === "Escape") closeGallery();
        if (event.key === "ArrowLeft") showPhoto(activePhoto - 1);
        if (event.key === "ArrowRight") showPhoto(activePhoto + 1);
        if (event.key === "Tab") {
            const controls = viewer.querySelectorAll("button, a");
            const first = controls[0], last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });
}
