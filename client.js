
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyAygvPOs2WGH2SM1Iv0KBGQT7R-Ffz3mhAkxZbDG5tS68ghGBgeTSYeUxUt1RElwXt/exec";

const form = document.getElementById("clientForm");
const gallery = document.getElementById("photoGallery");
const statusMessage = document.getElementById("statusMessage");
const button = document.getElementById("accessButton");
const filterButtons = document.querySelectorAll(".filter-btn");

let allMedia = [];
let activeFilter = "all";
let requestNumber = 0;

// =====================================
// MENGAMBIL DATA DARI GOOGLE APPS SCRIPT
// =====================================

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

// =====================================
// MENAMPILKAN FOTO DAN VIDEO
// =====================================

function renderGallery() {
  gallery.innerHTML = "";

  const filteredMedia = allMedia.filter(item => {
    if (activeFilter === "all") return true;
    return item.type === activeFilter;
  });

  if (filteredMedia.length === 0) {
    gallery.textContent =
      "Tidak ada media dalam kategori ini.";
    return;
  }

  filteredMedia.forEach(item => {
    const card = document.createElement("div");
    card.className = "media-card";

    // TAMPILAN FOTO
    if (item.type === "image") {
      const img = document.createElement("img");

      img.src = item.url;
      img.alt = item.name;
      img.loading = "lazy";

      img.addEventListener("click", () => {
        document.getElementById("viewerImage").src = item.url;
        document.getElementById("photoViewer").classList.add("active");
      });

      card.appendChild(img);
    }

    // TAMPILAN VIDEO
    else if (item.type === "video") {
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

// =====================================
// FILTER ALL / FOTO / VIDEO
// =====================================

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;

    filterButtons.forEach(filterBtn => {
      filterBtn.classList.toggle(
        "active",
        filterBtn === btn
      );
    });

    renderGallery();
  });
});

// =====================================
// PROSES PENCARIAN GALERI CLIENT
// =====================================

form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const name = document
    .getElementById("clientName")
    .value.trim();

  if (!name) return;

  gallery.innerHTML = "";
  allMedia = [];

  statusMessage.textContent =
    "Sedang mencari galeri Anda...";

  button.disabled = true;

  try {
    const data = await loadClientGallery(name);

    if (!data.success) {
      statusMessage.textContent =
        data.message || "Galeri tidak ditemukan.";
      return;
    }

    // SIMPAN DATA MEDIA
    allMedia = data.media || [];
    activeFilter = "all";

    // AKTIFKAN FILTER ALL
    filterButtons.forEach(btn => {
      btn.classList.toggle(
        "active",
        btn.dataset.filter === "all"
      );
    });

    // JUDUL DAN JUMLAH MEDIA
    document.getElementById("galleryTitle").textContent =
      data.client.toUpperCase();

    document.getElementById("photoCount").textContent =
      `${data.totalPhotos} FOTO · ${data.totalVideos} VIDEO`;

    // PERIKSA MEDIA
    if (allMedia.length === 0) {
      statusMessage.textContent =
        "Folder ditemukan, tetapi belum ada foto atau video.";
      return;
    }

    statusMessage.textContent =
      `Galeri berhasil ditemukan: ${allMedia.length} file media.`;

    // TAMPILKAN SEMUA MEDIA
    renderGallery();

  } catch (error) {
    console.error("Client Gallery:", error);

    statusMessage.textContent =
      "Gagal menghubungi server: " + error.message;

  } finally {
    button.disabled = false;
  }
});

// =====================================
// TUTUP FOTO LAYAR PENUH
// =====================================

document.getElementById("closeViewer").addEventListener("click", () => {
  document.getElementById("photoViewer").classList.remove("active");
  document.getElementById("viewerImage").src = "";
});

document.getElementById("photoViewer").addEventListener("click", e => {
  if (e.target.id === "photoViewer") {
    document.getElementById("photoViewer").classList.remove("active");
    document.getElementById("viewerImage").src = "";
  }
});
