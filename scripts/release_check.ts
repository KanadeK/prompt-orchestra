import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const fail = (message: string): never => {
  console.error(`release-check: ${message}`);
  process.exit(1);
};
if (
  spawnSync("git", ["status", "--porcelain"], {
    encoding: "utf8",
  }).stdout.trim()
)
  fail("working tree is not clean");
if (!readFileSync("package.json", "utf8").includes('"version": "0.1.0"'))
  fail("package version mismatch");
if (!readFileSync("CHANGELOG.md", "utf8").includes("## [0.1.0]"))
  fail("missing changelog entry");
if (!existsSync("dist-release/SHA256SUMS.txt"))
  fail("missing release artifacts");
if (!existsSync("dist-release/prompt-orchestra-0.1.0-web.tar.gz"))
  fail("missing release archive");
const banned = spawnSync(
  "git",
  [
    "grep",
    "-nE",
    "TODO|FIXME|NotImplemented|placeholder|coming soon|lorem ipsum",
    "--",
    ":!docs/ROADMAP.md",
    ":!scripts/release_check.ts",
  ],
  { encoding: "utf8" },
);
if (banned.status === 0) fail(`forbidden marker found\n${banned.stdout}`);
const authors = spawnSync("git", ["log", "--format=%an <%ae>"], {
  encoding: "utf8",
}).stdout;
if (!authors.includes("KanadeK")) fail("unexpected commit author");
console.log("release-check: passed");
