(() => {
  // Header: the phone menu and the language list
  const menu = document.getElementById("mk-menu"), menuButton = document.getElementById("mk-menu-button"), languages = document.getElementById("mk-lang");
  const openMenu = on => { menu.toggleAttribute("data-open", on); menuButton.setAttribute("aria-expanded", String(on)); };
  menuButton.addEventListener("click", () => openMenu(!menu.hasAttribute("data-open")));
  languages.addEventListener("toggle", () => { if (languages.open) openMenu(false); });
  addEventListener("click", e => { if (!languages.contains(e.target)) languages.open = false; });
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (languages.open) { languages.open = false; languages.querySelector("summary").focus(); }
    if (menu.hasAttribute("data-open")) { openMenu(false); menuButton.focus(); }
  });
})();
