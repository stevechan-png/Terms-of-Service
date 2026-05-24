(function () {
  "use strict";

  const GAME_URL = "https://stevechan-png.github.io/Pokeball-Clicker/";
  const LOCK_MS = 5 * 60 * 1000;
  const STORAGE_KEY = "pokeball-tos-lock-until";

  const titleMenu = document.getElementById("title-menu");
  const termsList = document.getElementById("terms-list");
  const termDetail = document.getElementById("term-detail");
  const deniedScreen = document.getElementById("denied-screen");

  const btnOpen = document.getElementById("btn-open");
  const btnTerm1 = document.getElementById("btn-term-1");
  const btnBackFromList = document.getElementById("btn-back-from-list");
  const btnBackFromDetail = document.getElementById("btn-back-from-detail");
  const btnAgree = document.getElementById("btn-agree");
  const btnDisagree = document.getElementById("btn-disagree");
  const btnCloseDenied = document.getElementById("btn-close-denied");
  const lockNotice = document.getElementById("lock-notice");

  let lockTimerId = null;

  function getLockUntil() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 0;
  }

  function setLockUntil(timestamp) {
    localStorage.setItem(STORAGE_KEY, String(timestamp));
  }

  function isLocked() {
    return Date.now() < getLockUntil();
  }

  function remainingLockMs() {
    return Math.max(0, getLockUntil() - Date.now());
  }

  function formatCountdown(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, "0")}`;
  }

  function showOnly(section) {
    [titleMenu, termsList, termDetail, deniedScreen].forEach((el) => {
      el.classList.toggle("hidden", el !== section);
    });
  }

  function updateLockUI() {
    const locked = isLocked();
    const ms = remainingLockMs();

    btnAgree.disabled = locked;

    if (locked && !termDetail.classList.contains("hidden")) {
      lockNotice.classList.remove("hidden");
      lockNotice.textContent =
        "You cannot agree for " +
        formatCountdown(ms) +
        " (term locked for 5 minutes after declining).";
    } else {
      lockNotice.classList.add("hidden");
      lockNotice.textContent = "";
    }

    if (locked) {
      if (lockTimerId) clearTimeout(lockTimerId);
      lockTimerId = setTimeout(updateLockUI, 1000);
    } else if (lockTimerId) {
      clearTimeout(lockTimerId);
      lockTimerId = null;
    }
  }

  function startLock() {
    setLockUntil(Date.now() + LOCK_MS);
    updateLockUI();
  }

  btnOpen.addEventListener("click", () => {
    showOnly(termsList);
    updateLockUI();
  });

  btnBackFromList.addEventListener("click", () => {
    showOnly(titleMenu);
  });

  btnTerm1.addEventListener("click", () => {
    showOnly(termDetail);
    updateLockUI();
    document.getElementById("term-scroll").scrollTop = 0;
  });

  btnBackFromDetail.addEventListener("click", () => {
    showOnly(termsList);
    updateLockUI();
  });

  btnAgree.addEventListener("click", () => {
    if (isLocked()) return;
    window.location.href = GAME_URL;
  });

  btnDisagree.addEventListener("click", () => {
    startLock();
    showOnly(deniedScreen);
  });

  btnCloseDenied.addEventListener("click", () => {
    showOnly(termsList);
    updateLockUI();
  });

  updateLockUI();
})();
