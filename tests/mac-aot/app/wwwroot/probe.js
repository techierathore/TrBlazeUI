// A module the "js-import" scenario loads, as an app's own theme script would be.
export function isSystemDark() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}
