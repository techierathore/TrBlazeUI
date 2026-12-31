const key = "trblazeui.themeMode";

export function initialize() {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    let mode = "System";
    try {
        const saved = localStorage.getItem(key);
        if (saved === "Light" || saved === "Dark") mode = saved;
    } catch { /* Storage may be disabled. */ }

    function apply() {
        document.documentElement.classList.toggle("dark",
            mode === "Dark" || (mode === "System" && system.matches));
    }

    system.addEventListener("change", apply);
    apply();
    return {
        current: () => mode,
        select(value) {
            mode = value;
            apply();
            try { localStorage.setItem(key, mode); } catch { /* Session only. */ }
        },
        dispose: () => system.removeEventListener("change", apply)
    };
}
