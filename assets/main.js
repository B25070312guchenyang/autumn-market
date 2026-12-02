"use strict";

const root = document.documentElement;
const body = document.body;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const header = document.getElementById("site-header");
const backToTop = document.getElementById("back-to-top");
const menuToggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
const dialogOverlay = document.getElementById("dialog-overlay");
const dialog = document.getElementById("dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogClose = document.getElementById("dialog-close");
const guideView = document.getElementById("guide-view");
const applyView = document.getElementById("apply-view");
const applyForm = document.getElementById("apply-form");
const toast = document.getElementById("toast");
const dayTabs = [...document.querySelectorAll("[data-day-tab]")];
const dayPanels = [...document.querySelectorAll("[data-day-panel]")];

const mobileQuery = window.matchMedia("(max-width: 640px)");
let lastDialogTrigger = null;
let closeTimer = 0;
let toastTimer = 0;
let lockedScrollY = 0;
let currentDialog = "";
let currentDay = "sat";
let menuOpen = false;

const dialogContent = {
  guide: {
    title: "参观指南 · 我要来逛"
  },
  apply: {
    title: "申请摊位 · 报名方式"
  }
};

/* ---------- 页面滚动状态 ---------- */
function updateScrollInterface() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
  backToTop.classList.toggle("is-visible", window.scrollY > 400);
}

function scrollToTarget(target) {
  if (!target) return;
  target.scrollIntoView({
    behavior: reduceMotion.matches ? "auto" : "smooth",
    block: "start"
  });
}

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: reduceMotion.matches ? "auto" : "smooth"
  });
});

window.addEventListener("scroll", updateScrollInterface, { passive: true });
updateScrollInterface();

/* ---------- 移动菜单 ---------- */
function setMenu(open) {
  menuOpen = open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  mobileMenu.classList.toggle("is-open", open);
  mobileMenu.setAttribute("aria-hidden", String(!open));
  body.classList.toggle("is-locked", open);

  if (open) {
    window.setTimeout(() => {
      mobileMenu.querySelector("a")?.focus();
    }, 80);
  }
}

menuToggle.addEventListener("click", () => {
  setMenu(!menuOpen);
});

document.querySelectorAll(".mobile-menu a, .brand").forEach((link) => {
  link.addEventListener("click", () => {
    if (menuOpen) setMenu(false);
  });
});

/* ---------- 锚点导航与高亮 ---------- */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    if (menuOpen) setMenu(false);
    scrollToTarget(target);
    if (history.replaceState) {
      history.replaceState(null, "", hash);
    }
  });
});

const navLinks = [...document.querySelectorAll("[data-nav]")];
const observeIds = ["highlights", "schedule", "participate", "faq"];
const observedSections = observeIds
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const visibleSections = new Set();

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      visibleSections.add(entry.target.id);
    } else {
      visibleSections.delete(entry.target.id);
    }
  });

  let activeId = "";
  for (const section of observedSections) {
    if (visibleSections.has(section.id)) activeId = section.id;
  }

  navLinks.forEach((link) => {
    const active = link.dataset.nav === activeId;
    link.classList.toggle("is-active", active);
    if (active) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}, {
  rootMargin: "-22% 0px -55% 0px",
  threshold: 0
});

observedSections.forEach((section) => navObserver.observe(section));

/* ---------- 进入视口动效 ---------- */
const revealItems = [...document.querySelectorAll(".reveal-item")];

if (reduceMotion.matches) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        entry.target.style.transitionDelay = `${Math.min(index, 4) * 60}ms`;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.08
  });

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- 共用弹窗 ---------- */
function getFocusableElements(container) {
  return [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((element) => !element.hidden && element.offsetParent !== null);
}

function lockPage() {
  lockedScrollY = window.scrollY;
  body.style.top = `-${lockedScrollY}px`;
  body.style.position = "fixed";
  body.style.width = "100%";
  body.classList.add("is-locked");
}

function unlockPage() {
  body.classList.remove("is-locked");
  body.style.removeProperty("position");
  body.style.removeProperty("top");
  body.style.removeProperty("width");
  window.scrollTo(0, lockedScrollY);
}

function openDialog(type, trigger) {
  window.clearTimeout(closeTimer);
  currentDialog = type;
  lastDialogTrigger = trigger;

  const isApply = type === "apply";
  dialogTitle.textContent = dialogContent[type].title;
  guideView.hidden = isApply;
  applyView.hidden = !isApply;

  if (isApply) {
    document.getElementById("description-count").textContent = "0 / 200";
  }

  lockPage();
  dialogOverlay.setAttribute("aria-hidden", "false");
  dialogOverlay.classList.add("is-open");

  window.setTimeout(() => {
    dialogClose.focus({ preventScroll: true });
  }, reduceMotion.matches ? 0 : 80);
}

function closeDialog({ restoreFocus = true } = {}) {
  if (!dialogOverlay.classList.contains("is-open")) return;

  dialogOverlay.classList.remove("is-open");
  unlockPage();

  if (restoreFocus && lastDialogTrigger) {
    lastDialogTrigger.focus({ preventScroll: true });
  }

  closeTimer = window.setTimeout(() => {
    dialogOverlay.setAttribute("aria-hidden", "true");
    currentDialog = "";
  }, reduceMotion.matches ? 0 : 270);
}

document.querySelectorAll("[data-dialog-trigger]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openDialog(trigger.dataset.dialogTrigger, trigger);
  });
});

dialogClose.addEventListener("click", () => closeDialog());

dialogOverlay.addEventListener("click", (event) => {
  if (event.target === dialogOverlay) closeDialog();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (dialogOverlay.classList.contains("is-open")) {
      closeDialog();
      return;
    }
    if (menuOpen) {
      setMenu(false);
      menuToggle.focus();
    }
  }

  if (event.key === "Tab" && dialogOverlay.classList.contains("is-open")) {
    const focusable = getFocusableElements(dialog);
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* ---------- 报名表单 ---------- */
const formFields = {
  name: document.getElementById("name"),
  studentId: document.getElementById("student-id"),
  phone: document.getElementById("phone"),
  stallType: document.getElementById("stall-type"),
  description: document.getElementById("description")
};

const errorElements = {
  name: document.getElementById("name-error"),
  studentId: document.getElementById("student-id-error"),
  phone: document.getElementById("phone-error"),
  stallType: document.getElementById("stall-type-error"),
  description: document.getElementById("description-error")
};

const descriptionCount = document.getElementById("description-count");
const formStatus = document.getElementById("form-status");

function setFieldError(key, message) {
  const field = formFields[key];
  const error = errorElements[key];
  field.setAttribute("aria-invalid", message ? "true" : "false");
  error.textContent = message;
}

function clearFieldError(key) {
  if (errorElements[key].textContent) setFieldError(key, "");
}

function getFieldError(key) {
  const value = formFields[key].value.trim();

  if (key === "name" && !value) return "请填写姓名。";
  if (key === "studentId" && !value) return "请填写学号。";
  if (key === "phone" && !/^1\d{10}$/.test(value)) return "请输入以 1 开头的 11 位手机号。";
  if (key === "stallType" && !value) return "请选择摊位类型。";
  if (key === "description" && !value) return "请填写商品简介。";
  if (key === "description" && value.length > 200) return "商品简介不能超过 200 字。";
  return "";
}

function validateForm() {
  const results = Object.keys(formFields).map((key) => {
    const message = getFieldError(key);
    setFieldError(key, message);
    return { key, message };
  });

  const firstInvalid = results.find((result) => result.message);
  if (firstInvalid) {
    formStatus.textContent = "请检查标红的表单字段。";
    formFields[firstInvalid.key].focus({ preventScroll: true });
    formFields[firstInvalid.key].scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "center"
    });
    return false;
  }

  formStatus.textContent = "";
  return true;
}

Object.entries(formFields).forEach(([key, field]) => {
  const eventName = field.tagName === "SELECT" ? "change" : "input";
  field.addEventListener(eventName, () => {
    if (field.getAttribute("aria-invalid") === "true") {
      const message = getFieldError(key);
      if (!message) clearFieldError(key);
    }
  });
});

formFields.phone.addEventListener("input", () => {
  formFields.phone.value = formFields.phone.value.replace(/\D/g, "").slice(0, 11);
});

formFields.description.addEventListener("input", () => {
  const length = formFields.description.value.length;
  descriptionCount.textContent = `${length} / 200`;
  descriptionCount.classList.toggle("is-near-limit", length >= 180);
});

function showToast() {
  window.clearTimeout(toastTimer);
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3600);
}

applyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) return;

  showToast();
  applyForm.reset();
  descriptionCount.textContent = "0 / 200";
  Object.keys(formFields).forEach((key) => setFieldError(key, ""));
  formStatus.textContent = "";

  window.setTimeout(() => closeDialog(), 520);
});

/* ---------- 日程切换 ---------- */
function syncScheduleLayout() {
  if (mobileQuery.matches) {
    dayPanels.forEach((panel) => {
      const active = panel.dataset.dayPanel === currentDay;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
      dayTabs.forEach((tab) => {
        const selected = tab.dataset.dayTab === currentDay;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        tab.classList.toggle("is-active", selected);
      });
    });
  } else {
    dayPanels.forEach((panel) => {
      panel.hidden = false;
      panel.classList.remove("is-active");
    });
    dayTabs.forEach((tab) => {
      tab.classList.remove("is-active");
      tab.tabIndex = -1;
    });
  }
}

function selectDay(day, moveFocus = false) {
  currentDay = day;
  syncScheduleLayout();
  if (moveFocus) {
    dayTabs.find((tab) => tab.dataset.dayTab === day)?.focus();
  }
}

dayTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    selectDay(tab.dataset.dayTab);
  });

  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + dayTabs.length) % dayTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % dayTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = dayTabs.length - 1;
    selectDay(dayTabs[nextIndex].dataset.dayTab, true);
  });
});

mobileQuery.addEventListener("change", syncScheduleLayout);
syncScheduleLayout();

/* ---------- 常见问题 ---------- */
const faqItems = [...document.querySelectorAll(".faq-item")];

faqItems.forEach((item) => {
  const button = item.querySelector("button");
  const answer = item.querySelector(".faq-answer");

  button.addEventListener("click", () => {
    const willOpen = button.getAttribute("aria-expanded") !== "true";

    faqItems.forEach((otherItem) => {
      const otherButton = otherItem.querySelector("button");
      const otherAnswer = otherItem.querySelector(".faq-answer");
      otherButton.setAttribute("aria-expanded", "false");
      otherAnswer.hidden = true;
      otherItem.classList.remove("is-open");
    });

    if (willOpen) {
      button.setAttribute("aria-expanded", "true");
      answer.hidden = false;
      item.classList.add("is-open");
    }
  });
});

/* ---------- 窗口尺寸变化 ---------- */
window.addEventListener("resize", () => {
  if (window.innerWidth > 640 && menuOpen) {
    setMenu(false);
  }
}, { passive: true });

reduceMotion.addEventListener("change", (event) => {
  if (event.matches) {
    revealItems.forEach((item) => {
      item.style.transitionDelay = "0ms";
      item.classList.add("is-visible");
    });
  }
});
