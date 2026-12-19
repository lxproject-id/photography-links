const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyAygvPOs2WGH2SM1Iv0KBGQT7R-Ffz3mhAkxZbDG5tS68ghGBgeTSYeUxUt1RElwXt/exec";

const form = document.getElementById("clientForm");
const gallery = document.getElementById("photoGallery");
const statusMessage = document.getElementById("statusMessage");
const button = document.getElementById("accessButton");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = document.getElementById("clientName").value.trim();

  if (!name) return;

  gallery.innerHTML = "";
  statusMessage.textContent = "Sedang mencari galeri Anda...";
  button.disabled = true;

  try {
    const response = await fetch(
      SCRIPT_URL + "?name=" + encodeURIComponent(name)
    );

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    if (!data.success) {
      statusMessage.textContent =
        data.message || "Galeri tidak ditemukan.";
      return;
    }

    const media = data.media || [];

    document.getElementById("galleryTitle").textContent =
      data.client.toUpperCase();

    document.getElementById("photoCount").textContent =
      `${data.totalPhotos} FOTO · ${data.totalVideos} VIDEO`;

    if (media.length === 0) {
      statusMessage.textContent =
        "Folder ditemukan, tetapi belum ada foto atau video.";
      return;
    }

    statusMessage.textContent =
      `Galeri berhasil ditemukan: ${media.length} file media.`;

    media.forEach(item => {
      const card = document.createElement("div");
      card.className = "media-card";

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

      } else if (item.type === "video") {
        const videoFrame = document.createElement("iframe");

        videoFrame.src = item.previewUrl;
        videoFrame.title = item.name;
        videoFrame.allow =
          "autoplay; fullscreen; picture-in-picture";
        videoFrame.allowFullscreen = true;
        videoFrame.loading = "lazy";

        card.appendChild(videoFrame);
      }

      const caption = document.createElement("p");
      caption.className = "media-caption";
      caption.textContent = item.name;

      card.appendChild(caption);
      gallery.appendChild(card);
    });

  } catch (error) {
    console.error(error);

    statusMessage.textContent =
      "Gagal menghubungi server. Periksa koneksi atau konfigurasi Apps Script.";
  } finally {
    button.disabled = false;
  }
});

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
