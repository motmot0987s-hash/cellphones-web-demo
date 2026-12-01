let activeSlideNum = 1;
let autoPlayOn = false;
let autoTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  buildThumbnails();
  bindSlideEvents();

  const hashMatch = window.location.hash.match(/slide=(\d+)/i);
  const startNum = hashMatch ? Number(hashMatch[1]) : 1;
  showSlide(startNum, false);
});

function buildThumbnails() {
  const strip = document.getElementById("thumbStrip");
  strip.innerHTML = SLIDES_DATA.map(
    (s) => `
    <div class="thumb-item" data-slide="${s.index}" onclick="showSlide(${s.index})">
      <img src="${s.img}" alt="Slide ${s.index}" loading="lazy" />
      <span class="thumb-num">${s.index}</span>
    </div>`
  ).join("");
}

function bindSlideEvents() {
  document.getElementById("prevSlideBtn").addEventListener("click", () => showSlide(activeSlideNum - 1));
  document.getElementById("nextSlideBtn").addEventListener("click", () => showSlide(activeSlideNum + 1));
  document.getElementById("autoPlayBtn").addEventListener("click", toggleAutoPlay);
  document.getElementById("intervalSelect").addEventListener("change", () => {
    if (autoPlayOn) restartAutoProgress();
  });

  document.getElementById("toggleNotesBtn").addEventListener("click", () => {
    document.getElementById("notesDrawer").classList.toggle("open");
    document.getElementById("toggleNotesBtn").classList.toggle("active");
  });

  document.getElementById("fullscreenBtn").addEventListener("click", toggleFullscreen);

  document.querySelectorAll(".agenda-pill[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => showSlide(Number(btn.dataset.goto)));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showSlide(activeSlideNum + 1);
    else if (e.key === "ArrowLeft") showSlide(activeSlideNum - 1);
    else if (e.key === " ") {
      e.preventDefault();
      toggleAutoPlay();
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (e.key.toLowerCase() === "n") {
      document.getElementById("toggleNotesBtn").click();
    }
  });

  window.addEventListener("hashchange", () => {
    const m = window.location.hash.match(/slide=(\d+)/i);
    if (m) showSlide(Number(m[1]), false);
  });
}

function showSlide(num, updateHash = true) {
  const total = SLIDES_DATA.length;
  if (num < 1) num = total;
  if (num > total) num = 1;
  activeSlideNum = num;

  const slide = SLIDES_DATA[num - 1];
  const img = document.getElementById("slideImage");

  img.classList.add("transitioning");
  setTimeout(() => {
    img.src = slide.img;
    img.alt = `Slide ${slide.index}: ${slide.title}`;
    img.classList.remove("transitioning");
  }, 130);

  document.getElementById("slideCounter").textContent = `Slide ${slide.index} / ${total}`;
  document.getElementById("slideTitleText").textContent = slide.title;
  document.getElementById("notesText").textContent = slide.notes || "Không có ghi chú thêm cho slide này.";

  if (updateHash) {
    history.replaceState(null, "", `#slide=${num}`);
  }

  // Cập nhật highlight thumbnail và cuộn vào vùng nhìn thấy
  document.querySelectorAll(".thumb-item").forEach((el) => {
    const isActive = Number(el.dataset.slide) === num;
    el.classList.toggle("active", isActive);
    if (isActive) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });

  // Cập nhật mục lục đang chọn
  const sectionStarts = [1, 2, 3, 6, 9, 12, 15, 17, 20];
  let currentSec = 1;
  for (const st of sectionStarts) {
    if (num >= st) currentSec = st;
  }
  document.querySelectorAll(".agenda-pill[data-goto]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.goto) === currentSec);
  });

  if (autoPlayOn) {
    restartAutoProgress();
  } else {
    resetProgressBar();
  }
}

function toggleAutoPlay() {
  autoPlayOn = !autoPlayOn;
  const btn = document.getElementById("autoPlayBtn");
  btn.classList.toggle("active", autoPlayOn);
  btn.textContent = autoPlayOn ? "⏸ Tạm dừng" : "▶ Tự chuyển slide";

  if (autoPlayOn) {
    restartAutoProgress();
  } else {
    clearTimeout(autoTimer);
    resetProgressBar();
  }
}

function resetProgressBar() {
  const fill = document.getElementById("progressFill");
  fill.style.transition = "none";
  fill.style.width = "0%";
}

function restartAutoProgress() {
  clearTimeout(autoTimer);
  const ms = Number(document.getElementById("intervalSelect").value) || 6000;
  const fill = document.getElementById("progressFill");
  resetProgressBar();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fill.style.transition = `width ${ms}ms linear`;
      fill.style.width = "100%";
    });
  });

  autoTimer = setTimeout(() => {
    showSlide(activeSlideNum + 1);
  }, ms);
}

function toggleFullscreen() {
  const frame = document.getElementById("slideFrame");
  if (!document.fullscreenElement) {
    frame.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}
