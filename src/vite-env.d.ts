// The settings in .env (live site) and .env.dev-branch (test version).
interface ImportMetaEnv {
  /** Start of every name saved in the browser: "logiclearn:" or "logiclearn-dev:". */
  readonly VITE_STORAGE_PREFIX: string;
  /** "live", or "dev" for the test version built from the dev branch. */
  readonly VITE_SITE: 'live' | 'dev';
  /** Where this copy is published, ending in "/" (the link-preview tags in index.html). */
  readonly VITE_SITE_URL: string;
  /** The robots tag in index.html: the test version is "noindex". */
  readonly VITE_ROBOTS: string;
}

/** The version in package.json, filled in by the build (vite.config.ts). */
declare const __APP_VERSION__: string;
declare const __SOURCE_URL__: string;
