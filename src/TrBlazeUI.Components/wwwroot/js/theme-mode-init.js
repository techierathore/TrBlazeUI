// Load synchronously before styles. ThemeModeSelect takes over when Blazor starts.
(() => {
    let mode;
    try {
        mode = localStorage.getItem("trblazeui.themeMode");
    } catch { /* Storage blocked: use the device preference. */ }
    document.documentElement.classList.toggle("dark",
        mode === "Dark" || (mode !== "Light" && matchMedia("(prefers-color-scheme: dark)").matches));
})();
