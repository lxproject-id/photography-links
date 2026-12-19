const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".dot")];
let current = 0;
let timer;
function showSlide(index) {
  current = index;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === current));
}
function restart() {
  clearInterval(timer);
  timer = setInterval(() => showSlide((current + 1) % slides.length), 3500);
}
dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); restart(); }));
restart();
document.getElementById("year").textContent = new Date().getFullYear();
