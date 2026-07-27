// 아래 CONFIG 값만 수정하면 청첩장 전체 내용이 반영됩니다.
const CONFIG = {
  weddingDateTime: "2026-10-17T13:00:00",
  venue: {
    name: "더그랜드컨벤션웨딩홀 3층 그랜드홀",
    address: "서울특별시 강남구 테헤란로 123",
  },
  galleryCount: 8,
  accounts: {
    groom: [
      { role: "신랑 이준서", bank: "국민은행", number: "123456-78-901234" },
      { role: "신랑 아버지 이O명", bank: "신한은행", number: "110-987-654321" },
    ],
    bride: [
      { role: "신부 김서윤", bank: "농협은행", number: "352-1234-5678-90" },
      { role: "신부 어머니 최O정", bank: "우리은행", number: "1002-345-678901" },
    ],
  },
};

// Supabase 프로젝트를 만든 뒤 아래 두 값을 채워주세요.
// 프로젝트 대시보드 > Project Settings > API 에서 확인할 수 있습니다.
// anon public key는 RLS(Row Level Security) 정책으로 보호되므로 클라이언트에 노출해도 안전합니다.
const SUPABASE_URL = "https://imdafjzlggcjfxeaozwz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9awvl1vbvIM10jEvPk0_9g_ZqYT8MMK";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timerId);
  showToast.timerId = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

async function copyToClipboard(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch (error) {
    showToast("복사에 실패했습니다. 직접 선택해 복사해주세요.");
  }
}

function renderCalendar(weddingDate) {
  const weekdaysRow = document.getElementById("calendar-weekdays");
  WEEKDAYS.forEach((day) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = day;
    weekdaysRow.appendChild(th);
  });

  const year = weddingDate.getFullYear();
  const month = weddingDate.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const weddingDay = weddingDate.getDate();

  const body = document.getElementById("calendar-body");
  let row = document.createElement("tr");

  for (let i = 0; i < firstWeekday; i += 1) {
    row.appendChild(document.createElement("td"));
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const cell = document.createElement("td");
    if (day === weddingDay) {
      cell.className = "is-wedding-day";
      const span = document.createElement("span");
      span.textContent = String(day);
      cell.appendChild(span);
    } else {
      cell.textContent = String(day);
    }
    row.appendChild(cell);

    if ((firstWeekday + day) % 7 === 0 || day === totalDays) {
      body.appendChild(row);
      row = document.createElement("tr");
    }
  }
}

function formatCountdownCaption(diffMs) {
  if (diffMs <= 0) {
    return "두 사람의 새로운 시작을 축하해주세요 🎉";
  }
  return "결혼식이 다가오고 있어요";
}

function initCountdown(weddingDate) {
  const daysEl = document.getElementById("countdown-days");
  const hoursEl = document.getElementById("countdown-hours");
  const minutesEl = document.getElementById("countdown-minutes");
  const secondsEl = document.getElementById("countdown-seconds");
  const captionEl = document.getElementById("countdown-caption");

  function tick() {
    const diffMs = weddingDate.getTime() - Date.now();
    const clamped = Math.max(diffMs, 0);

    const days = Math.floor(clamped / (1000 * 60 * 60 * 24));
    const hours = Math.floor((clamped / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((clamped / (1000 * 60)) % 60);
    const seconds = Math.floor((clamped / 1000) % 60);

    daysEl.textContent = String(days);
    hoursEl.textContent = String(hours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
    captionEl.textContent = formatCountdownCaption(diffMs);

    if (diffMs <= 0) {
      window.clearInterval(intervalId);
    }
  }

  tick();
  const intervalId = window.setInterval(tick, 1000);
}

function initGallery() {
  const grid = document.getElementById("gallery-grid");
  const tiles = [];

  for (let i = 1; i <= CONFIG.galleryCount; i += 1) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "gallery-tile";
    tile.style.background = `linear-gradient(160deg, hsl(${(i * 37) % 360} 45% 78%), hsl(${(i * 37 + 40) % 360} 45% 65%))`;
    tile.setAttribute("aria-label", `웨딩 사진 ${i}번 크게 보기`);
    tile.textContent = `사진 ${i}`;
    tile.addEventListener("click", () => openLightbox(i - 1));
    grid.appendChild(tile);
    tiles.push(tile);
  }

  initLightbox(tiles);
}

let lightboxState = { index: 0, tiles: [], lastFocused: null };

function initLightbox(tiles) {
  lightboxState.tiles = tiles;

  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lightbox-next").addEventListener("click", () => stepLightbox(1));

  document.getElementById("lightbox").addEventListener("click", (event) => {
    if (event.target.id === "lightbox") {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    const lightbox = document.getElementById("lightbox");
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });
}

function openLightbox(index) {
  lightboxState.index = index;
  lightboxState.lastFocused = document.activeElement;
  renderLightboxImage();

  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = false;
  document.getElementById("lightbox-close").focus();
}

function closeLightbox() {
  document.getElementById("lightbox").hidden = true;
  if (lightboxState.lastFocused) {
    lightboxState.lastFocused.focus();
  }
}

function stepLightbox(delta) {
  const total = lightboxState.tiles.length;
  lightboxState.index = (lightboxState.index + delta + total) % total;
  renderLightboxImage();
}

function renderLightboxImage() {
  const sourceTile = lightboxState.tiles[lightboxState.index];
  const imageEl = document.getElementById("lightbox-image");
  imageEl.style.background = sourceTile.style.background;
  imageEl.textContent = `사진 ${lightboxState.index + 1}`;
}

function renderAccountRows(accounts) {
  const fragment = document.createDocumentFragment();

  accounts.forEach((account) => {
    const row = document.createElement("div");
    row.className = "account-row";
    row.innerHTML = `
      <p>
        <span class="account-role">${account.role} · ${account.bank}</span><br />
        <span class="account-number">${account.number}</span>
      </p>
    `;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-outline btn-sm";
    copyBtn.textContent = "복사";
    copyBtn.addEventListener("click", () => {
      copyToClipboard(account.number, `${account.bank} 계좌번호가 복사되었습니다.`);
    });

    row.appendChild(copyBtn);
    fragment.appendChild(row);
  });

  return fragment;
}

function initAccordion(triggerId, panelId, accounts) {
  const trigger = document.getElementById(triggerId);
  const panel = document.getElementById(panelId);
  let isRendered = false;

  trigger.addEventListener("click", () => {
    const isExpanded = trigger.getAttribute("aria-expanded") === "true";

    if (!isRendered) {
      panel.appendChild(renderAccountRows(accounts));
      isRendered = true;
    }

    trigger.setAttribute("aria-expanded", String(!isExpanded));
    panel.hidden = isExpanded;
  });
}

function initLocationLinks() {
  const query = encodeURIComponent(CONFIG.venue.name);
  document.getElementById("naver-map-link").href = `https://map.naver.com/p/search/${query}`;
  document.getElementById("kakao-map-link").href = `https://map.kakao.com/?q=${query}`;
  document.getElementById("venue-address").textContent = CONFIG.venue.address;

  document.getElementById("copy-address-btn").addEventListener("click", () => {
    copyToClipboard(CONFIG.venue.address, "주소가 복사되었습니다.");
  });
}

function initShareButton() {
  document.getElementById("share-btn").addEventListener("click", async () => {
    const shareData = {
      title: "이준서 ♥ 김서윤 결혼합니다",
      text: "저희 두 사람의 결혼식에 초대합니다.",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        // 사용자가 공유를 취소한 경우이므로 별도 처리가 필요 없습니다.
      }
      return;
    }

    copyToClipboard(window.location.href, "청첩장 링크가 복사되었습니다.");
  });
}

function initDotNavHighlight() {
  const links = document.querySelectorAll(".dot-nav a");
  if (links.length === 0) return;

  const sections = Array.from(links).map((link) =>
    document.querySelector(link.getAttribute("href"))
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = sections.indexOf(entry.target);
        links.forEach((link, i) => {
          link.setAttribute("aria-current", i === index ? "true" : "false");
        });
      });
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );

  sections.forEach((section) => {
    if (section) observer.observe(section);
  });
}

// ---------- Guestbook: Supabase REST API ----------

async function fetchGuestbookEntries() {
  const endpoint = `${SUPABASE_URL}/rest/v1/guestbook?select=name,message,created_at&order=created_at.desc&limit=50`;
  const response = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });

  if (!response.ok) {
    throw new Error(`방명록을 불러오지 못했습니다. (${response.status})`);
  }
  return response.json();
}

async function createGuestbookEntry(entry) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/guestbook`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(entry),
  });

  if (!response.ok) {
    throw new Error(`방명록 등록에 실패했습니다. (${response.status})`);
  }
  const [created] = await response.json();
  return created;
}

function formatGuestbookDate(isoString) {
  return new Date(isoString).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function createGuestbookItem(entry) {
  const item = document.createElement("li");
  item.className = "guestbook-item";

  const header = document.createElement("div");
  header.className = "guestbook-item-header";

  const name = document.createElement("span");
  name.className = "guestbook-item-name";
  name.textContent = entry.name;

  const date = document.createElement("span");
  date.className = "guestbook-item-date";
  date.textContent = formatGuestbookDate(entry.created_at);

  header.appendChild(name);
  header.appendChild(date);

  const message = document.createElement("p");
  message.className = "guestbook-item-message";
  message.textContent = entry.message;

  item.appendChild(header);
  item.appendChild(message);
  return item;
}

function setGuestbookStatus(message) {
  const statusEl = document.getElementById("guestbook-status");
  statusEl.textContent = message;
  statusEl.hidden = !message;
}

async function loadGuestbookEntries() {
  const listEl = document.getElementById("guestbook-list");
  setGuestbookStatus("방명록을 불러오는 중...");

  try {
    const entries = await fetchGuestbookEntries();
    listEl.innerHTML = "";

    if (entries.length === 0) {
      setGuestbookStatus("아직 남겨진 메시지가 없어요. 첫 번째 축하 메시지를 남겨보세요!");
      return;
    }

    setGuestbookStatus("");
    entries.forEach((entry) => listEl.appendChild(createGuestbookItem(entry)));
  } catch (error) {
    setGuestbookStatus("방명록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
  }
}

function readGuestbookForm(form) {
  const formData = new FormData(form);
  return {
    name: String(formData.get("name") || "").trim(),
    message: String(formData.get("message") || "").trim(),
    website: String(formData.get("website") || "").trim(),
  };
}

function validateGuestbookEntry({ name, message }) {
  if (!name || !message) {
    return "이름과 메시지를 모두 입력해주세요.";
  }
  if (name.length > 20) {
    return "이름은 20자 이내로 입력해주세요.";
  }
  if (message.length > 300) {
    return "메시지는 300자 이내로 입력해주세요.";
  }
  return "";
}

async function handleGuestbookSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const errorEl = document.getElementById("guestbook-error");
  const submitBtn = document.getElementById("guestbook-submit");
  const { name, message, website } = readGuestbookForm(form);

  errorEl.hidden = true;

  if (website) {
    // 허니팟 필드가 채워져 있으면 봇으로 간주하고 조용히 무시합니다.
    form.reset();
    return;
  }

  const validationError = validateGuestbookEntry({ name, message });
  if (validationError) {
    errorEl.textContent = validationError;
    errorEl.hidden = false;
    return;
  }

  submitBtn.disabled = true;
  try {
    const created = await createGuestbookEntry({ name, message });
    const listEl = document.getElementById("guestbook-list");
    listEl.insertBefore(createGuestbookItem(created), listEl.firstChild);
    setGuestbookStatus("");
    form.reset();
    showToast("방명록에 메시지가 등록되었습니다.");
  } catch (error) {
    errorEl.textContent = "등록에 실패했습니다. 잠시 후 다시 시도해주세요.";
    errorEl.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
}

function initGuestbook() {
  document.getElementById("guestbook-form").addEventListener("submit", handleGuestbookSubmit);
  loadGuestbookEntries();
}

function init() {
  const weddingDate = new Date(CONFIG.weddingDateTime);

  renderCalendar(weddingDate);
  initCountdown(weddingDate);
  initGallery();
  initLocationLinks();
  initAccordion("accordion-groom", "panel-groom", CONFIG.accounts.groom);
  initAccordion("accordion-bride", "panel-bride", CONFIG.accounts.bride);
  initGuestbook();
  initShareButton();
  initDotNavHighlight();
}

document.addEventListener("DOMContentLoaded", init);
