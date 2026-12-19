const slider = document.getElementById("photoSlider");
const slides = [...slider.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".dot")];
let current = 0;
let timer;
let startX = 0;
let startY = 0;
let pointerDown = false;
const intervalMs = 3800;

function renderSlides() {
  const total = slides.length;
  slides.forEach((slide, i) => {
    slide.classList.remove("active", "prev", "next", "hidden-left", "hidden-right");
    if (i === current) slide.classList.add("active");
    else if (i === (current - 1 + total) % total) slide.classList.add("prev");
    else if (i === (current + 1) % total) slide.classList.add("next");
    else slide.classList.add(i < current ? "hidden-left" : "hidden-right");
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === current);
    dot.setAttribute("aria-current", i === current ? "true" : "false");
  });
}
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  renderSlides();
}
function stopAuto() { clearInterval(timer); }
function startAuto() {
  stopAuto();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    timer = setInterval(() => showSlide(current + 1), intervalMs);
  }
}
function goTo(index) { showSlide(index); startAuto(); }

dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
slider.addEventListener("pointerdown", event => {
  pointerDown = true;
  startX = event.clientX;
  startY = event.clientY;
  stopAuto();
});
slider.addEventListener("pointerup", event => {
  if (!pointerDown) return;
  pointerDown = false;
  const dx = event.clientX - startX;
  const dy = event.clientY - startY;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
    showSlide(current + (dx < 0 ? 1 : -1));
  }
  startAuto();
});
slider.addEventListener("pointercancel", () => { pointerDown = false; startAuto(); });
slider.addEventListener("mouseenter", stopAuto);
slider.addEventListener("mouseleave", startAuto);
slider.addEventListener("focusin", stopAuto);
slider.addEventListener("focusout", startAuto);
slider.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") { event.preventDefault(); goTo(current + 1); }
  if (event.key === "ArrowLeft") { event.preventDefault(); goTo(current - 1); }
});
renderSlides();
startAuto();
document.getElementById("year").textContent = new Date().getFullYear();
