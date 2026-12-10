// the menu button on narrow screens
const btn = document.querySelector(".menu-toggle");
const nav = document.getElementById("nav");
if (btn && nav) {
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
}
// a shadow under the header once the page scrolls
const head = document.querySelector(".site-head");
if (head) {
  const mark = () => head.classList.toggle("scrolled", window.scrollY > 8);
  mark();
  window.addEventListener("scroll", mark, { passive: true });
}
