import { spawnSync } from "node:child_process"

function git(...args) {
  return spawnSync("git", args, {
    encoding: "utf8",
    windowsHide: true,
  })
}

function fail(message) {
  console.error(`\n${message}\n`)
  process.exit(1)
}

const branch = git("branch", "--show-current")

if (branch.status !== 0) {
  fail("Cannot determine the current branch.")
}

if (branch.stdout.trim() !== "main") {
  process.exit(0)
}

// Check GitHub without modifying local refs.
const remote = git("ls-remote", "--exit-code", "origin", "refs/heads/main")

if (remote.status !== 0) {
  // Offline commits are permitted.
  console.warn("WARNING: Could not check GitHub. Remote sync not verified.")
  process.exit(0)
}

const remoteSha = remote.stdout.trim().split(/\s+/)[0]

if (!/^[a-f0-9]{40,64}$/.test(remoteSha)) {
  fail("Could not parse GitHub main commit.")
}

// Determine whether the latest GitHub commit exists locally.
const exists = git("cat-file", "-e", `${remoteSha}^{commit}`)

if (exists.status !== 0) {
  fail(`
BLOCKED: FETCH REQUIRED

GitHub main points to a commit missing from your local repository.

Run:
  git fetch origin

Then review and integrate the changes, and run:
  npm ci

No changes were made automatically.
`)
}

// The commit exists. Check whether local main contains it.
const ancestor = git("merge-base", "--is-ancestor", remoteSha, "HEAD")

if (ancestor.status !== 0) {
  fail(`
BLOCKED: INTEGRATION REQUIRED

The latest GitHub main commit exists locally,
but is not part of your current main history.

Review the incoming commits:
  git log --oneline main..origin/main
  git diff main...origin/main

Integrate origin/main manually.
Then run npm ci before resuming development.
`)
}

console.log("Remote sync verified.")
