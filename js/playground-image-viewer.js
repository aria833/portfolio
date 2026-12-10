(() => {
  const dialog = document.getElementById("playground-image-viewer");
  const enlargedImage = document.getElementById("playground-image-viewer-image");
  const caption = document.getElementById("playground-image-viewer-caption");

  if (!dialog || !enlargedImage || !caption) return;

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-playground-image-open]");
    if (trigger) {
      const sourceImage = trigger.querySelector("img");
      if (!sourceImage) return;

      const figure = trigger.closest("figure");
      const version = trigger.closest(".playground-detail__version");
      const figureCaption = figure?.querySelector("figcaption")?.textContent.trim();
      const versionTitle = version?.querySelector(".playground-detail__version-copy h3")?.textContent.trim();

      enlargedImage.src = sourceImage.currentSrc || sourceImage.src;
      enlargedImage.alt = sourceImage.alt || figureCaption || versionTitle || "";
      caption.textContent = figureCaption || versionTitle || sourceImage.alt || "";

      if (!dialog.open) dialog.showModal();
      return;
    }

    if (event.target.closest("[data-playground-image-close]") && dialog.open) {
      dialog.close();
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    enlargedImage.removeAttribute("src");
    enlargedImage.alt = "";
    caption.textContent = "";
  });
})();
