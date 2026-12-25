// Keep the app inside the part of the screen the on-screen keyboard leaves free.
// CSS units do not know about the keyboard on every phone (dvh ignores it), the
// visual viewport does. App reads the two variables set here.
export function followVisibleArea() {
  const vv = window.visualViewport;
  if (!vv) return;
  const update = () => {
    if (Math.abs(vv.scale - 1) > 0.01) return; // zoomed in: not a keyboard
    const style = document.documentElement.style;
    style.setProperty("--app-height", `${vv.height}px`);
    style.setProperty("--app-top", `${vv.offsetTop}px`);
  };
  vv.addEventListener("resize", update);
  vv.addEventListener("scroll", update);
  update();
}
