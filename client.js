
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyAygvPOs2WGH2SM1Iv0KBGQT7R-Ffz3mhAkxZbDG5tS68ghGBgeTSYeUxUt1RElwXt/exec";

const form = document.getElementById("clientForm");
const gallery = document.getElementById("photoGallery");
const statusMessage = document.getElementById("statusMessage");
const button = document.getElementById("accessButton");
const filterButtons = document.querySelectorAll(".filter-btn");

const photoViewer = document.getElementById("photoViewer");
const viewerImage = document.getElementById("viewerImage");
const viewerCounter = document.getElementById("viewerCounter");
const closeViewer = document.getElementById("closeViewer");
const prevPhoto = document.getElementById("prevPhoto");
const nextPhoto = document.getElementById("nextPhoto");

let allMedia = [];
let activeFilter = "all";
let requestNumber = 0;

// DATA SLIDESHOW
let slideshowPhotos = [];
let currentPhotoIndex = 0;
let touchStartX = 0;
let touchStartY = 0;

// ===================================
// MENGAMBIL DATA DARI GOOGLE APPS SCRIPT
// ===================================

function loadClientGallery(name) {
  return new Promise((resolve, reject) => {
    const callbackName = "lxGalleryCallback" + (++requestNumber);
    const script = document.createElement("script");
    let finished = false;

    const timeout = setTimeout(() => {
      finish();
      reject(new Error("Waktu tunggu server habis."));
    }, 30000);

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = function(data) {
      finish();
      resolve(data);
    };

    script.onerror = function() {
      finish();
      reject(new Error("Gagal memuat respons Apps Script."));
    };

    script.src =
      SCRIPT_URL +
      "?name=" + encodeURIComponent(name) +
      "&callback=" + callbackName +
      "&_=" + Date.now();

    document.body.appendChild(script);
  });
}

// ===================================
// DATA FOTO UNTUK SLIDESHOW
// ===================================

function getFilteredPhotos() {
  return allMedia.filter(item => {
    return item.type === "image" &&
      (activeFilter === "all" || activeFilter === "image");
  });
}

// ===================================
// MEMBUKA SLIDESHOW
// ===================================

function openSlideshow(index) {
  slideshowPhotos = getFilteredPhotos();

  if (slideshowPhotos.length === 0) return;

  currentPhotoIndex = index;
  showCurrentPhoto();

  photoViewer.classList.add("active");
  document.body.style.overflow = "hidden";
}

// ===================================
// MENAMPILKAN FOTO AKTIF
// ===================================

function showCurrentPhoto() {
  if (!slideshowPhotos.length) return;

  const photo = slideshowPhotos[currentPhotoIndex];

  viewerImage.src = photo.url;
  viewerImage.alt = photo.name;

  viewerCounter.textContent =
    `${currentPhotoIndex + 1} / ${slideshowPhotos.length}`;

  prevPhoto.disabled = slideshowPhotos.length <= 1;
  nextPhoto.disabled = slideshowPhotos.length <= 1;
}

// ===================================
// FOTO SEBELUMNYA
// ===================================

function showPreviousPhoto() {
  if (slideshowPhotos.length <= 1) return;

  currentPhotoIndex =
    (currentPhotoIndex - 1 + slideshowPhotos.length) %
    slideshowPhotos.length;

  showCurrentPhoto();
}

// ===================================
// FOTO BERIKUTNYA
// ===================================

function showNextPhoto() {
  if (slideshowPhotos.length <= 1) return;

  currentPhotoIndex =
    (currentPhotoIndex + 1) % slideshowPhotos.length;

  showCurrentPhoto();
}

// ===================================
// MENUTUP SLIDESHOW
// ===================================

function closeSlideshow() {
  photoViewer.classList.remove("active");
  viewerImage.src = "";
  document.body.style.overflow = "";

  slideshowPhotos = [];
  currentPhotoIndex = 0;
}

// ===================================
// MENAMPILKAN FOTO DAN VIDEO
// ===================================

function renderGallery() {
  gallery.innerHTML = "";

  const filteredMedia = allMedia.filter(item => {
    if (activeFilter === "all") return true;
    return item.type === activeFilter;
  });

  if (filteredMedia.length === 0) {
    gallery.textContent = "Tidak ada media dalam kategori ini.";
    return;
  }

  let photoIndex = 0;

  filteredMedia.forEach(item => {
    const card = document.createElement("div");
    card.className = "media-card";

    if (item.type === "image") {
      const img = document.createElement("img");

      img.src = item.url;
      img.alt = item.name;
      img.loading = "lazy";

      const index = photoIndex++;

      img.addEventListener("click", () => {
        openSlideshow(index);
      });

      card.appendChild(img);

    } else if (item.type === "video") {
      const frame = document.createElement("iframe");

      frame.src = item.previewUrl;
      frame.title = item.name;
      frame.allow = "autoplay; fullscreen; picture-in-picture";
      frame.allowFullscreen = true;
      frame.loading = "lazy";

      card.appendChild(frame);
    }

    const caption = document.createElement("p");
    caption.className = "media-caption";
    caption.textContent = item.name;

    card.appendChild(caption);
    gallery.appendChild(card);
  });
}

// ===================================
// TOMBOL FILTER ALL / FOTO / VIDEO
// ===================================

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    closeSlideshow();

    activeFilter = btn.dataset.filter;

    filterButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button === btn
      );
    });

    renderGallery();
  });
});

// ===================================
// PROSES AKSES GALERI CLIENT
// ===================================

form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const name = document.getElementById("clientName").value.trim();

  if (!name) return;

  closeSlideshow();

  gallery.innerHTML = "";
  allMedia = [];

  statusMessage.textContent = "Sedang mencari galeri Anda...";
  button.disabled = true;

  try {
    const data = await loadClientGallery(name);

    if (!data.success) {
      statusMessage.textContent =
        data.message || "Galeri tidak ditemukan.";
      return;
    }

    allMedia = Array.isArray(data.media) ? data.media : [];
    activeFilter = "all";

    filterButtons.forEach(btn => {
      btn.classList.toggle(
        "active",
        btn.dataset.filter === "all"
      );
    });

    document.getElementById("galleryTitle").textContent =
      data.client.toUpperCase();

    document.getElementById("photoCount").textContent =
      `${data.totalPhotos} FOTO · ${data.totalVideos} VIDEO`;

    if (allMedia.length === 0) {
      statusMessage.textContent =
        "Folder ditemukan, tetapi belum ada foto atau video.";
      return;
    }

    statusMessage.textContent =
      `Galeri berhasil ditemukan: ${allMedia.length} file media.`;

    renderGallery();

  } catch (error) {
    console.error("Client Gallery:", error);

    statusMessage.textContent =
      "Gagal menghubungi server: " + error.message;

  } finally {
    button.disabled = false;
  }
});

// ===================================
// KONTROL SLIDESHOW
// ===================================

closeViewer.addEventListener("click", closeSlideshow);

prevPhoto.addEventListener("click", showPreviousPhoto);

nextPhoto.addEventListener("click", showNextPhoto);

// Klik area gelap untuk menutup
photoViewer.addEventListener("click", e => {
  if (e.target === photoViewer) {
    closeSlideshow();
  }
});

// ===================================
// NAVIGASI KEYBOARD
// ===================================

document.addEventListener("keydown", e => {
  if (!photoViewer.classList.contains("active")) return;

  if (e.key === "ArrowLeft") {
    showPreviousPhoto();
  }

  if (e.key === "ArrowRight") {
    showNextPhoto();
  }

  if (e.key === "Escape") {
    closeSlideshow();
  }
});

// ===================================
// NAVIGASI SWIPE HP
// ===================================

photoViewer.addEventListener("touchstart", e => {
  if (!photoViewer.classList.contains("active")) return;

  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

photoViewer.addEventListener("touchend", e => {
  if (!photoViewer.classList.contains("active")) return;

  const touchEndX = e.changedTouches[0].screenX;
  const touchEndY = e.changedTouches[0].screenY;

  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX < 0) {
      showNextPhoto();
    } else {
      showPreviousPhoto();
    }
  }
}, { passive: true });
