const root = document.documentElement;
const pageLoader = document.querySelector(".page-loader");
const themeToggle = document.querySelector("#theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const savedTheme = localStorage.getItem("nt-theme");
const initialTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
root.setAttribute("data-theme", initialTheme);

if (!reduceMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const loaderScene = pageLoader.querySelector(".loader-scene");

  pageLoader.addEventListener("pointermove", (event) => {
    const bounds = pageLoader.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    pageLoader.style.setProperty("--pointer-x", `${x * 100}%`);
    pageLoader.style.setProperty("--pointer-y", `${y * 100}%`);
    loaderScene.style.setProperty("--tilt-x", `${(x - 0.5) * 12}deg`);
    loaderScene.style.setProperty("--tilt-y", `${(0.5 - y) * 12}deg`);
  });

  pageLoader.addEventListener("pointerleave", () => {
    pageLoader.style.removeProperty("--pointer-x");
    pageLoader.style.removeProperty("--pointer-y");
    loaderScene.style.removeProperty("--tilt-x");
    loaderScene.style.removeProperty("--tilt-y");
  });
}

window.addEventListener("load", () => {
  window.setTimeout(() => {
    pageLoader.classList.add("is-hidden");
    window.setTimeout(() => pageLoader.remove(), 500);
  }, 2000);
});

themeToggle.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", nextTheme);
  localStorage.setItem("nt-theme", nextTheme);
});

menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  menuToggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
  nav.classList.toggle("is-open", !open);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        entry.target.style.transitionDelay = `${Math.min(index % 5, 4) * 70}ms`;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelector("#current-year").textContent = new Date().getFullYear();

if (!reduceMotion.matches) {
  const heroArt = document.querySelector(".hero-art");
  const projects = document.querySelectorAll(".project");
  const pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (pointerFine) {
    heroArt.addEventListener("pointermove", (event) => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroArt.style.transform = `perspective(1100px) rotateX(${y * -7}deg) rotateY(${x * 9}deg)`;
      heroArt.classList.add("is-tilting");
    });

    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.transform = "";
      heroArt.classList.remove("is-tilting");
    });

    projects.forEach((project) => {
      project.addEventListener("pointermove", (event) => {
        const bounds = project.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        project.style.setProperty("--tilt-x", `${y * -3}deg`);
        project.style.setProperty("--tilt-y", `${x * 4}deg`);

        const preview = event.target.closest(".project-preview");
        if (preview) {
          const previewBounds = preview.getBoundingClientRect();
          preview.style.setProperty("--shine-x", `${event.clientX - previewBounds.left}px`);
          preview.style.setProperty("--shine-y", `${event.clientY - previewBounds.top}px`);
        }
      });

      project.addEventListener("pointerleave", () => {
        project.style.removeProperty("--tilt-x");
        project.style.removeProperty("--tilt-y");
      });
    });
  }

  const canvas = document.querySelector(".particle-field");
  const context = canvas.getContext("2d");
  const hero = document.querySelector(".hero");
  const pointer = { x: -1000, y: -1000 };
  let particles = [];
  let frame = 0;
  let active = true;

  const resizeCanvas = () => {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    canvas.style.width = `${bounds.width}px`;
    canvas.style.height = `${bounds.height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(58, Math.round(bounds.width / 20)) }, () => ({
      x: Math.random() * bounds.width,
      y: Math.random() * bounds.height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius: Math.random() * 1.4 + 0.45,
    }));
  };

  const drawParticles = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    context.clearRect(0, 0, width, height);

    particles.forEach((particle, index) => {
      if (active) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0 || particle.x > width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      }

      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(pointer.x, pointer.y);
        context.strokeStyle = `rgba(82,212,200,${(1 - distance / 150) * 0.13})`;
        context.stroke();
      }

      for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
        const other = particles[otherIndex];
        const separation = Math.hypot(particle.x - other.x, particle.y - other.y);
        if (separation < 105) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(82,212,200,${(1 - separation / 105) * 0.11})`;
          context.stroke();
        }
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(172,225,216,.52)";
      context.fill();
    });

    if (active) frame = requestAnimationFrame(drawParticles);
  };

  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
  });
  hero.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
  document.addEventListener("visibilitychange", () => {
    active = !document.hidden;
    cancelAnimationFrame(frame);
    if (active) drawParticles();
  });
  window.addEventListener("resize", resizeCanvas, { passive: true });

  resizeCanvas();
  drawParticles();
}
