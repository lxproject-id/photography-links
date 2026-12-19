

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyAygvPOs2WGH2SM1Iv0KBGQT7R-Ffz3mhAkxZbDG5tS68ghGBgeTSYeUxUt1RElwXt/exec";


const form = document.getElementById("clientForm");
const gallery = document.getElementById("photoGallery");
const status = document.getElementById("statusMessage");
const button = document.getElementById("accessButton");

form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const name = document.getElementById("clientName")
    .value.trim();

  if (!name) return;

  gallery.innerHTML = "";
  status.textContent = "Sedang mencari galeri Anda...";
  button.disabled = true;

  try {
    const response = await fetch(
      SCRIPT_URL + "?name=" + encodeURIComponent(name)
    );

    const data = await response.json();

    if (!data.success) {
      status.textContent = data.message;
      return;
    }

    status.textContent = "Galeri berhasil ditemukan.";
    document.getElementById("galleryTitle").textContent =
      data.client.toUpperCase();

    document.getElementById("photoCount").textContent =
      data.total + " FOTO";

    data.photos.forEach(photo => {
      const img = document.createElement("img");

      img.src = photo.url;
      img.alt = photo.name;
      img.loading = "lazy";

      img.addEventListener("click", () => {
        document.getElementById("viewerImage").src = photo.url;
        document.getElementById("photoViewer")
          .classList.add("active");
      });

      gallery.appendChild(img);
    });

    if (data.total === 0) {
      status.textContent = "Folder ditemukan, tetapi belum ada foto.";
    }

  } catch (error) {
    status.textContent =
      "Gagal menghubungi server. Silakan coba kembali.";
  } finally {
    button.disabled = false;
  }
});

document.getElementById("closeViewer")
  .addEventListener("click", () => {
    document.getElementById("photoViewer")
      .classList.remove("active");
  });
