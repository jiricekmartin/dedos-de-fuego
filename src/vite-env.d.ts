/// <reference types="svelte" />
/// <reference types="vite/client" />

/** App version from package.json (injected by vite.config.ts). */
declare const __APP_VERSION__: string;
/** Short git commit hash of the build ('' if unknown). */
declare const __APP_COMMIT__: string;
/** Build date, YYYY-MM-DD (UTC). */
declare const __APP_BUILD_DATE__: string;
