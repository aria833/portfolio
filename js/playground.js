document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("playground-modal");

  if (!modal) return;

  // =====================================
  // Elements
  // =====================================

  const openButtons = document.querySelectorAll("[data-playground-open]");

  const closeButton = modal.querySelector("[data-playground-close]");

  const modalId = modal.querySelector("[data-playground-id]");

  const modalTitle = modal.querySelector("[data-playground-title]");

  const modalTechnology = modal.querySelector("[data-playground-technology]");

  const modalDescription = modal.querySelector("[data-playground-description]");

  const modalNote = modal.querySelector("[data-playground-note]");

  const stage = modal.querySelector("[data-playground-stage]");

  const placeholder = modal.querySelector("[data-playground-placeholder]");

  const iframe = modal.querySelector("[data-playground-iframe]");

  const restartButton = modal.querySelector("[data-playground-restart]");

  const fullscreenButton = modal.querySelector("[data-playground-fullscreen]");

  const viewCodeButton = modal.querySelector("[data-playground-view-code]");

  const codePanel = modal.querySelector("[data-playground-code-panel]");

  const codeElement = modal.querySelector("[data-playground-code]");

  // =====================================
  // Current Experiment
  // =====================================

  let currentPath = "";

  let codeLoaded = false;

  let currentExperiment = null;

  // =====================================
  // Translation
  // =====================================

  function getCurrentLanguage() {
    return localStorage.getItem("carrotlab-language") || "zh-TW";
  }

  function translate(key) {
    if (!key) return "";

    const language = getCurrentLanguage();

    const dictionaries = window.CarrotLabDictionaries || {};

    const dictionary = dictionaries[language] || {};

    return dictionary[key] || key;
  }

  // Update Modal translations
  function updateModalTranslations() {
    if (!currentExperiment) return;

    modalTitle.textContent = translate(currentExperiment.titleKey);

    modalTechnology.textContent = currentExperiment.technology;

    modalDescription.textContent = translate(currentExperiment.descriptionKey);

    // Update Note
    if (currentExperiment.noteKey) {
      modalNote.textContent = translate(currentExperiment.noteKey);

      modalNote.hidden = false;
    } else {
      modalNote.textContent = "";

      modalNote.hidden = true;
    }
  }

  // =====================================
  // Load Experiment
  // =====================================

  function loadExperiment(path) {
    if (!path) {
      iframe.hidden = true;
      placeholder.hidden = false;
      return;
    }

    currentPath = path;

    iframe.src = path;

    iframe.hidden = false;

    placeholder.hidden = true;
  }

  // =====================================
  // Load Source Code
  // =====================================

  async function loadCode() {
    if (!currentPath || codeLoaded) return;

    const codePath = new URL(
      "sketch.js",
      new URL(currentPath, window.location.origin),
    );

    try {
      codeElement.textContent = "Loading...";

      const response = await fetch(codePath);

      if (!response.ok) {
        throw new Error("Unable to load source code.");
      }

      const code = await response.text();

      codeElement.textContent = code;

      codeLoaded = true;
    } catch (error) {
      codeElement.textContent = "Unable to load source code.";

      console.error(error);
    }
  }

  // =====================================
  // Open Modal
  // =====================================

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const {
        experimentId,
        experimentTitleKey,
        experimentDescriptionKey,
        experimentTechnology,
        experimentNoteKey,
        experimentPath,
      } = button.dataset;

      // Store current experiment
      currentExperiment = {
        titleKey: experimentTitleKey,

        descriptionKey: experimentDescriptionKey,

        technology: experimentTechnology,

        noteKey: experimentNoteKey,
      };

      // Update Tinkering ID
      modalId.textContent = `TINKERING NO. ${String(experimentId).padStart(3, "0")}`;

      // Update translations
      updateModalTranslations();

      // Reset code viewer
      codePanel.hidden = true;

      codeLoaded = false;

      codeElement.textContent = "";

      // Load experiment
      loadExperiment(experimentPath);

      // Open Modal
      modal.showModal();
    });
  });

  // =====================================
  // Language Change
  // =====================================

  document.addEventListener("languageChanged", () => {
    if (!modal.open || !currentExperiment) return;

    updateModalTranslations();
  });

  // =====================================
  // Close Modal
  // =====================================

  function closeModal() {
    iframe.src = "about:blank";

    iframe.hidden = true;

    placeholder.hidden = false;

    codePanel.hidden = true;

    currentPath = "";

    codeLoaded = false;

    currentExperiment = null;

    codeElement.textContent = "";

    // Reset Note
    modalNote.textContent = "";

    modalNote.hidden = true;
  }

  closeButton?.addEventListener("click", () => {
    modal.close();
  });

  modal.addEventListener("close", closeModal);

  // Click outside Modal
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  // =====================================
  // Restart
  // =====================================

  restartButton?.addEventListener("click", () => {
    if (!currentPath) return;

    iframe.src = currentPath;
  });

  // =====================================
  // Fullscreen
  // =====================================

  fullscreenButton?.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await stage.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen is not supported:", error);
    }
  });

  // =====================================
  // View Code
  // =====================================

  viewCodeButton?.addEventListener("click", async () => {
    if (!currentPath) return;

    const isHidden = codePanel.hidden;

    codePanel.hidden = !isHidden;

    if (isHidden) {
      await loadCode();
    }
  });
});
