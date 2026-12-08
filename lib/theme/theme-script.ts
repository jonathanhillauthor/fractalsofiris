// Runs in <head> before the page is painted (see app/layout.tsx), so the right
// theme shows from the very first frame: no flash of the wrong colours.
// localStorage "theme" is "light", "dark", or missing (follow the system).
export const THEME_STORAGE_KEY = "theme";

export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
