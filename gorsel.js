const viewer = document.querySelector("#image-viewer");
const caption = document.querySelector("#image-caption");
const image = viewer.querySelector("img");

if (typeof viewer.showModal === "function") {
  for (const link of document.querySelectorAll(".media-link")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      caption.textContent = link.dataset.title;
      image.alt = link.dataset.title;
      image.src = link.href;
      viewer.showModal();
    });
  }
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => image.removeAttribute("src"));
}
