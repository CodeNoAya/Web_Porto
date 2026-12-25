const scene = document.querySelector(".workspace-scene");
const cursors = [...document.querySelectorAll(".sim-cursor")];
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pause = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));
let choreographyQueue = Promise.resolve();

const currentYear = String(new Date().getFullYear());
document.querySelector("#year").textContent = currentYear;
document.querySelector("#portfolio-year").textContent = currentYear;

function prepareTypedWords(target) {
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest("svg, [aria-hidden='true']")) {
      textNodes.push(walker.currentNode);
    }
  }

  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    const pieces = node.textContent.match(/\s+|[^\s]+/g) || [];
    pieces.forEach((piece) => {
      if (/^\s+$/.test(piece)) {
        fragment.append(document.createTextNode(piece));
      } else {
        const word = document.createElement("span");
        word.className = "typed-word";
        word.textContent = piece;
        fragment.append(word);
      }
    });
    node.replaceWith(fragment);
  });
}

document.querySelectorAll([
  ".hero-copy h1",
  ".hero-role",
  ".hero-description",
  ".section-heading h2",
  ".about-lead",
  ".about-intro > p",
  ".detail-card strong",
  ".detail-card p",
  ".skills-label",
  ".skill-list span",
  ".certificate-card h3",
  ".certificate-card p",
  ".project-info h3",
  ".project-info p",
  ".contact-content h2",
  ".contact-content > p",
].join(",")).forEach(prepareTypedWords);

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Buka navigasi" : "Tutup navigasi");
    mainNav.classList.toggle("is-open", !isOpen);
  });

  mainNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Buka navigasi");
    }
  });
}

function moveCursorTo(cursor, target) {
  const bounds = target.getBoundingClientRect();
  cursor.style.left = `${bounds.left + bounds.width / 2}px`;
  cursor.style.top = `${bounds.top + bounds.height / 2}px`;
}

async function typeOnCursor(cursor, text) {
  const label = cursor.querySelector(".cursor-label");
  label.textContent = "";
  for (const character of text) {
    label.textContent += character;
    await pause(65);
  }
}

function queueChoreography(animation) {
  choreographyQueue = choreographyQueue.then(animation);
}

function collectVisibleTargets(root, selectors) {
  return selectors.flatMap((selector) => [...root.querySelectorAll(selector)])
    .filter((target) => getComputedStyle(target).display !== "none");
}

async function arrangeTargets(cursor, targets, code) {
  if (!targets.length) return;
  cursor.classList.add("visible");
  moveCursorTo(cursor, targets[0]);
  if (code) await typeOnCursor(cursor, code);

  for (const target of targets) {
    moveCursorTo(cursor, target);
    await pause(650);
    target.classList.add("is-visible");
    if (target.matches(".floating-card")) target.classList.add("widget-settled");
    target.animate(
      [{ scale: 1 }, { scale: 0.975, offset: 0.45 }, { scale: 1 }],
      { duration: 560, easing: "ease-out" },
    );
  }
  cursor.classList.remove("visible");
}

function revealTypingTarget(target) {
  const container = target.closest(".certificate-card, .project-card, .detail-card, .contact-panel");
  if (container) container.classList.add("is-visible");
  target.classList.add("is-visible");
}

async function typeTextTargets(cursor, targets, code) {
  const textTargets = targets.filter((target) => target.querySelector(".typed-word"));
  if (!textTargets.length) return;

  cursor.classList.add("visible");
  let isFirstTarget = true;
  for (const target of textTargets) {
    const words = [...target.querySelectorAll(".typed-word")];
    if (!words.length) continue;
    revealTypingTarget(target);
    moveCursorTo(cursor, words[0]);
    if (isFirstTarget) {
      await typeOnCursor(cursor, code);
      isFirstTarget = false;
    } else {
      cursor.querySelector(".cursor-label").textContent = "typing text";
    }
    await pause(450);
    for (const word of words) {
      moveCursorTo(cursor, word);
      await pause(160);
      word.classList.add("is-typed");
    }
    await pause(230);
  }
  cursor.classList.remove("visible");
}

async function arrangeHome() {
  if (reducedMotion) {
    document.querySelectorAll(".hero-copy > *, .scroll-cue").forEach((target) => {
      target.classList.add("is-visible");
    });
    document.querySelectorAll(".workspace-scene .floating-card, .scene-window, .scene-caption")
      .forEach((target) => target.classList.add("is-visible", "widget-settled"));
    return;
  }

  const headerAndIntro = collectVisibleTargets(document, [
    ".site-header .brand",
    ".site-header .main-nav",
    ".site-header .header-cta",
    ".site-header .menu-toggle",
    ".hero-copy .eyebrow",
  ]);
  const descriptionAndActions = collectVisibleTargets(document, [
    ".hero-actions",
    ".hero-socials",
  ]);
  const workspaceItems = collectVisibleTargets(scene, [
    ".scene-window",
    ".profile-widget",
    ".activity-widget",
    ".stack-widget",
    ".scene-caption",
  ]);

  const [layoutCursor, copyCursor, workspaceCursor, titleCursor, textCursor] = cursors;
  await Promise.all([
    arrangeTargets(layoutCursor, headerAndIntro, 'Ayatullah Daimaini · Programmer'),
    arrangeTargets(copyCursor, descriptionAndActions, "minat: robotika"),
    typeTextTargets(titleCursor, collectVisibleTargets(document, [".hero-copy h1"]), "mengetik nama"),
    typeTextTargets(textCursor, collectVisibleTargets(document, [".hero-role", ".hero-description"]), "mengetik profil"),
    (async () => {
      await arrangeTargets(workspaceCursor, workspaceItems, "susun workspace");
      const editor = scene.querySelector(".editor-pane");
      if (!editor) return;
      workspaceCursor.classList.add("visible");
      moveCursorTo(workspaceCursor, editor);
      await pause(650);
      const typedName = document.querySelector("#typed-name");
      const label = workspaceCursor.querySelector(".cursor-label");
      const name = "Ayatullah Daimaini";
      for (const [index, character] of Array.from(name).entries()) {
        typedName.textContent += character;
        label.textContent = `"${name.slice(0, index + 1)}`;
        await pause(115);
      }
      workspaceCursor.classList.remove("visible");
    })(),
  ]);
}

const sectionRecipes = {
  about: {
    groups: [
      { cursor: 0, selectors: [".section-index", ".heading-note"], code: "01 · about.md" },
      { cursor: 1, selectors: [".text-link"], code: "minat: robotika" },
      { cursor: 2, selectors: [".detail-card"], code: "programmer + robotika" },
    ],
    titleText: [".section-heading h2"],
    bodyText: [".about-intro > p", ".detail-card strong", ".detail-card p", ".skills-label", ".skill-list span"],
    titleCode: "mengetik judul",
    bodyCode: "mengetik tentang saya",
  },
  certificates: {
    groups: [
      { cursor: 0, selectors: [".section-index", ".heading-note"], code: "02 · learning.log" },
      { cursor: 1, selectors: [".certificate-card:nth-child(1)", ".certificate-card:nth-child(3)", ".editable-note"], code: "belajar -> berkembang" },
      { cursor: 2, selectors: [".certificate-card:nth-child(2)"], code: "sertifikat.json" },
    ],
    titleText: [".section-heading h2"],
    bodyText: [".certificate-card h3", ".certificate-card p", ".editable-note"],
    titleCode: "mengetik judul",
    bodyCode: "mengetik sertifikat",
  },
  projects: {
    groups: [
      { cursor: 0, selectors: [".section-index", ".all-projects-link"], code: "03 · projects/" },
      { cursor: 1, selectors: [".project-featured", ".project-card:nth-child(3)", ".editable-note"], code: "robot = build(ide)" },
      { cursor: 2, selectors: [".project-card:nth-child(2)"], code: "sensor -> program -> gerak" },
    ],
    titleText: [".section-heading h2"],
    bodyText: [".project-info h3", ".project-info p", ".editable-note"],
    titleCode: "mengetik judul",
    bodyCode: "mengetik proyek",
  },
  contact: {
    groups: [
      { cursor: 0, selectors: [".contact-panel", ".section-index"], code: "04 · contact.md" },
      { cursor: 1, selectors: [".contact-button", ".contact-aside > a"], code: "kirim ide()" },
      { cursor: 2, selectors: [".contact-aside-label", ".contact-status"], code: "siap terhubung" },
    ],
    titleText: [".contact-content h2"],
    bodyText: [".contact-content > p"],
    titleCode: "mengetik judul",
    bodyCode: "mengetik isi",
  },
};

async function assembleSection(section) {
  const recipe = sectionRecipes[section.id];
  const isOnScreen = section.getBoundingClientRect().bottom > 0
    && section.getBoundingClientRect().top < window.innerHeight;
  section.classList.add("is-visible");

  if (reducedMotion || !isOnScreen) {
    recipe.groups.forEach(({ selectors }) => {
      collectVisibleTargets(section, selectors).forEach((target) => {
        target.classList.add("is-visible");
      });
    });
    [...recipe.titleText, ...recipe.bodyText].forEach((selector) => {
      collectVisibleTargets(section, [selector]).forEach((target) => {
        revealTypingTarget(target);
        target.querySelectorAll(".typed-word").forEach((word) => word.classList.add("is-typed"));
      });
    });
    return;
  }

  await Promise.all([
    ...recipe.groups.map(async ({ cursor: cursorIndex, selectors, code }) => {
      const targets = collectVisibleTargets(section, selectors);
      await arrangeTargets(cursors[cursorIndex], targets, code);
    }),
    typeTextTargets(cursors[3], collectVisibleTargets(section, recipe.titleText), recipe.titleCode),
    typeTextTargets(cursors[4], collectVisibleTargets(section, recipe.bodyText), recipe.bodyCode),
  ]);
}

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js-ready");

  const scrollCueObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          queueChoreography(() => arrangeTargets(cursors[0], [entry.target], "gulir untuk menjelajah"));
        }
      });
    },
    { threshold: 0.12 },
  );
  scrollCueObserver.observe(document.querySelector(".scroll-cue"));

  const sectionObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        queueChoreography(() => assembleSection(entry.target));
      });
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".section-block").forEach((section) => {
    sectionObserver.observe(section);
  });

  const navLinks = document.querySelectorAll(".nav-link");
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" },
  );
  document.querySelectorAll("main section[id]").forEach((section) => {
    navObserver.observe(section);
  });
}

if (cursors.length && !reducedMotion) {
  document.body.append(...cursors);
  scene.classList.add("is-arranging");
  queueChoreography(async () => {
    await pause(220);
    await arrangeHome();
  });
} else if (reducedMotion) {
  arrangeHome();
}
