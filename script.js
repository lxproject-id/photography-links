
const slider = document.getElementById("photoSlider");
const slides = [...slider.querySelectorAll(".slide")];
const dots = [...slider.querySelectorAll(".dot")];

let current = 0;
let timer;
let startX = 0;
let startY = 0;
let pointerDown = false;

const intervalMs = 3800;

function renderSlides() {
    const total = slides.length;

    slides.forEach((slide, i) => {
        slide.classList.remove(
            "active",
            "prev",
            "next",
            "prev-2",
            "next-2"
        );

        const offset = (i - current + total) % total;

        if (offset === 0) {
            slide.classList.add("active");
        } else if (offset === 1) {
            slide.classList.add("next");
        } else if (offset === 2) {
            slide.classList.add("next-2");
        } else if (offset === total - 1) {
            slide.classList.add("prev");
        } else if (offset === total - 2) {
            slide.classList.add("prev-2");
        }
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === current);

        dot.setAttribute(
            "aria-current",
            i === current ? "true" : "false"
        );
    });
}

function showSlide(index) {
    current = (index + slides.length) % slides.length;
    renderSlides();
}

function stopAuto() {
    clearInterval(timer);
}

function startAuto() {
    stopAuto();

    if (
        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        timer = setInterval(() => {
            showSlide(current + 1);
        }, intervalMs);
    }
}

function goTo(index) {
    showSlide(index);
    startAuto();
}

/* Navigasi dots */
dots.forEach((dot, i) => {
    dot.addEventListener("click", () => goTo(i));
});

/* Swipe dan drag */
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

    if (
        Math.abs(dx) > 35 &&
        Math.abs(dx) > Math.abs(dy)
    ) {
        showSlide(current + (dx < 0 ? 1 : -1));
    }

    startAuto();
});

slider.addEventListener("pointercancel", () => {
    pointerDown = false;
    startAuto();
});

/* Pause ketika mouse berada di slideshow */
slider.addEventListener("mouseenter", stopAuto);
slider.addEventListener("mouseleave", startAuto);

/* Keyboard */
slider.addEventListener("focusin", stopAuto);
slider.addEventListener("focusout", startAuto);

slider.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(current + 1);
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(current - 1);
    }
});

/* Inisialisasi */
renderSlides();
startAuto();

/* Tahun footer */
document.getElementById("year").textContent =
    new Date().getFullYear();


function openCekFoto() {
  document.getElementById("cekFotoModal")
    .classList.add("active");
}

function closeCekFoto() {
  document.getElementById("cekFotoModal")
    .classList.remove("active");
}

document.getElementById("cekFotoModal")
  .addEventListener("click", function(e) {
    if (e.target === this) closeCekFoto();
  });
