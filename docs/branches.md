# Branches, the live site and the test version

There are two copies of LogicLearn online:

| Site             | Address                                   | Built from | Saves under       |
| ---------------- | ----------------------------------------- | ---------- | ----------------- |
| **Live site**    | https://nat-160.github.io/LogicLearn/     | `main`     | `logiclearn:`     |
| **Test version** | https://nat-160.github.io/LogicLearn/dev/ | `dev`      | `logiclearn-dev:` |

The test version shows a **Test version** banner on every page, with a link to the live
site.

## How a change gets to students

1. Work happens on a feature branch, such as a Claude Code session's `claude/…` branch.
2. Open a pull request **into `dev`**. CI tests it. When it is merged, CI tests `dev`
   again and then publishes, so the test version updates about 10 minutes later.
3. Try it on the test version: you, beta testers, the milestone demo. A browser can keep
   showing the copy it already had for up to 10 minutes after a deploy (GitHub Pages lets
   it reuse a page that long), and clearing saved data doesn't change that. A hard reload
   (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) loads the new one.
4. To release, open a pull request **from `dev` into `main`**. When it is merged, the live
   site updates.

### Releasing a version

The pull request from `dev` into `main` is the release. Before opening it:

1. Raise `version` in `package.json` (`npm version <new version> --no-git-tag-version`):
   the last number for fixes, the middle one for new features or lessons.
2. Add the version to the top of [CHANGELOG.md](../CHANGELOG.md), with what changed for
   students and teachers.

The home page shows the version, so a look at the live site tells you which one is out.
After the merge, tag the commit on `main` (`v1.0.0`) so the version can be found again.

An urgent fix can go straight into `main`. Afterwards, merge `main` back into `dev` so the
test version has it too.

## Why the test version saves under other names

Both copies run on the same web address (`nat-160.github.io`), and a browser keeps saved
data per address. Without separate names, testing a lesson on the test version would
change a student's progress, saved work and settings on the live site.

So the test version is built with `.env.dev-branch` (`npm run build:dev`). Its storage
names start with `logiclearn-dev:` instead of `logiclearn:`, and it shows the banner. It
also asks search engines not to list it (`VITE_ROBOTS=noindex`), so a search for
LogicLearn leads students to the live site.

## How publishing works

GitHub Pages holds one site per repository. So every push to `main` or `dev` builds
**both** branches and publishes them together: `main` at the top, `dev` in the `dev/`
folder (`.github/workflows/ci.yml`, job "Deploy").

- Only one deploy runs at a time.
- If the `dev` branch doesn't exist, only the live site is published.

### One-time repository settings

- **Settings → Pages → Source:** GitHub Actions.
- **Settings → Environments → github-pages → Deployment branches and tags:** allow both
  `main` and `dev`. By default only `main` is allowed, and a deploy from `dev` then fails
  with "Branch "dev" is not allowed to deploy to github-pages due to environment
  protection rules".

## Trying the test version locally

```bash
npm run build:dev
npx vite preview
```
