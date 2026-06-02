(function () {
  "use strict";

  const LOCK_MS = 5 * 60 * 1000;
  const LOCK_PREFIX = "tos-lock-until-";

  const TERMS = {
    pokeball: {
      listTitle: "Pokeball Clicker — Player Agreement",
      longRow:
        "1) If you want to play Pokeball Clicker, you must consent with these rules. — 2) The rainbow coin language is a language that you will not be allowed to mimic or use to duplicate rainbow coins in any way. — 3) If you begin playing this game, you are NOT allowed to quit until you reach the goal of each update, for this current moment, is to obtain the Party Master Advancement. — Please read every word in this row before choosing I agree or I do not agree. — This agreement applies to all sessions of Pokeball Clicker until the next update changes the required goal advancement. — By continuing you acknowledge that automated tools, scripts, or duplicated rainbow-coin systems are forbidden. — You accept that your personal goal for this version of the game is Party Master Advancement and you will not stop playing until that goal is reached. — Thank you for reading.",
      rules: [
        "If you want to play Pokeball Clicker, you must consent with these rules.",
        "The rainbow coin language is a language that you will not be allowed to mimic or use to duplicate rainbow coins in any way.",
        "If you begin playing this game, you are NOT allowed to quit until you reach the goal of each update, for this current moment, is to obtain the Party Master Advancement.",
      ],
      agree: { type: "redirect", url: "https://stevechan-png.github.io/Pokeball-Clicker/" },
      deniedMessage: "Sadly, you are not allowed to play if you don't agree.",
      deniedSub: "This term of service is locked for 5 minutes.",
    },
    rng: {
      listTitle: "RNG 1v1 Terms of Service",
      longRow:
        "1) Admin's ( Room Owners ) Are allowed to ban under any reasoning — 2) No Begging is permitted — 3) Reading and accepting this terms of service will obtain you the terms of service launcher. — Please read every word in this row before choosing I agree or I do not agree. — Room owners may enforce rules at their discretion. — Begging for items, wins, or favors is not allowed in RNG 1v1. — Accepting grants access to the Terms of Service launcher reward via redeem code. — Thank you for reading.",
      rules: [
        "Admin's ( Room Owners ) Are allowed to ban under any reasoning",
        "No Begging is permitted",
        "Reading and accepting this terms of service will obtain you the terms of service launcher.",
      ],
      agree: {
        type: "clipboard",
        code: "ur3adthet3rm50fs3r1ve",
        successMessage:
          "Code copied to your clipboard! Paste it into RNG 1v1 Codes to claim the Terms of Service launcher.",
      },
      deniedMessage: "Sadly, you are not allowed to use RNG 1v1 rewards if you don't agree.",
      deniedSub: "This term of service is locked for 5 minutes.",
    },
  };

  const titleMenu = document.getElementById("title-menu");
  const termsList = document.getElementById("terms-list");
  const termDetail = document.getElementById("term-detail");
  const deniedScreen = document.getElementById("denied-screen");
  const acceptedScreen = document.getElementById("accepted-screen");

  const termsListItems = document.getElementById("terms-list-items");
  const termDetailTitle = document.getElementById("term-detail-title");
  const termLongRow = document.getElementById("term-long-row");
  const termRules = document.getElementById("term-rules");
  const termScroll = document.getElementById("term-scroll");
  const lockNotice = document.getElementById("lock-notice");
  const deniedMessageEl = document.getElementById("denied-message");
  const deniedSubEl = document.getElementById("denied-sub");
  const acceptedMessageEl = document.getElementById("accepted-message");
  const acceptedCodeEl = document.getElementById("accepted-code");

  const btnOpen = document.getElementById("btn-open");
  const btnBackFromList = document.getElementById("btn-back-from-list");
  const btnBackFromDetail = document.getElementById("btn-back-from-detail");
  const btnAgree = document.getElementById("btn-agree");
  const btnDisagree = document.getElementById("btn-disagree");
  const btnCloseDenied = document.getElementById("btn-close-denied");
  const btnCloseAccepted = document.getElementById("btn-close-accepted");

  let currentTermId = null;
  let lockTimerId = null;

  function lockKey(id) {
    return LOCK_PREFIX + id;
  }

  function getLockUntil(id) {
    const raw = localStorage.getItem(lockKey(id));
    if (!raw) return 0;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 0;
  }

  function setLockUntil(id, timestamp) {
    localStorage.setItem(lockKey(id), String(timestamp));
  }

  function isLocked(id) {
    return id && Date.now() < getLockUntil(id);
  }

  function remainingLockMs(id) {
    return Math.max(0, getLockUntil(id) - Date.now());
  }

  function formatCountdown(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, "0")}`;
  }

  const panels = [titleMenu, termsList, termDetail, deniedScreen, acceptedScreen];

  function showOnly(section) {
    panels.forEach((el) => {
      el.classList.toggle("hidden", el !== section);
    });
  }

  function renderTermsList() {
    termsListItems.innerHTML = "";
    Object.entries(TERMS).forEach(([id, term]) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "terms-item";
      btn.textContent = term.listTitle;
      btn.addEventListener("click", () => openTerm(id));
      li.appendChild(btn);
      termsListItems.appendChild(li);
    });
  }

  function openTerm(id) {
    const term = TERMS[id];
    if (!term) return;

    currentTermId = id;
    termDetailTitle.textContent = term.listTitle;
    termLongRow.textContent = term.longRow;
    termRules.innerHTML = term.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    termScroll.scrollTop = 0;
    termScroll.scrollLeft = 0;

    showOnly(termDetail);
    updateLockUI();
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function updateLockUI() {
    const id = currentTermId;
    const locked = id ? isLocked(id) : false;
    const ms = id ? remainingLockMs(id) : 0;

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

  function startLock(id) {
    setLockUntil(id, Date.now() + LOCK_MS);
    updateLockUI();
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  btnOpen.addEventListener("click", () => {
    showOnly(termsList);
    updateLockUI();
  });

  btnBackFromList.addEventListener("click", () => {
    currentTermId = null;
    showOnly(titleMenu);
  });

  btnBackFromDetail.addEventListener("click", () => {
    showOnly(termsList);
    currentTermId = null;
    updateLockUI();
  });

  btnAgree.addEventListener("click", async () => {
    const id = currentTermId;
    if (!id || isLocked(id)) return;

    const term = TERMS[id];
    const agree = term.agree;

    if (agree.type === "redirect") {
      window.location.href = agree.url;
      return;
    }

    if (agree.type === "clipboard") {
      try {
        await copyToClipboard(agree.code);
      } catch {
        /* fallback shown below */
      }

      acceptedMessageEl.textContent = agree.successMessage;
      acceptedCodeEl.textContent = "Code: " + agree.code;
      showOnly(acceptedScreen);
    }
  });

  btnDisagree.addEventListener("click", () => {
    const id = currentTermId;
    if (!id) return;

    const term = TERMS[id];
    deniedMessageEl.textContent = term.deniedMessage;
    deniedSubEl.textContent = term.deniedSub;
    startLock(id);
    showOnly(deniedScreen);
  });

  btnCloseDenied.addEventListener("click", () => {
    showOnly(termsList);
    updateLockUI();
  });

  btnCloseAccepted.addEventListener("click", () => {
    showOnly(termsList);
    currentTermId = null;
  });

  renderTermsList();
  updateLockUI();
})();
