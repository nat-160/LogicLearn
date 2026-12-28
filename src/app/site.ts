/**
 * Which copy of LogicLearn this is (set at build time, see .env and .env.dev-branch):
 *
 *  - the live site, built from `main`:         https://nat-160.github.io/LogicLearn/
 *  - the test version, built from `dev`:       https://nat-160.github.io/LogicLearn/dev/
 *
 * The test version says so in a banner on every page, and saves under its own names
 * (storageKey() in src/storage/storage.ts).
 */
export const IS_TEST_VERSION = import.meta.env.VITE_SITE === 'dev';

/**
 * The version of LogicLearn this is, from package.json (CHANGELOG.md says what each one
 * changed). The home page shows it, so a teacher reporting a problem can say which
 * version they saw it in.
 */
export const APP_VERSION = __APP_VERSION__;

/**
 * Where LogicLearn's source code is (the `homepage` in package.json). The About page
 * links to it, and problem reports go to its Issues.
 */
export const SOURCE_URL = __SOURCE_URL__;
