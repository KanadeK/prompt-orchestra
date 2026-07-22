import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { execFileSync, execSync } from "node:child_process";
execSync("npm run build", { stdio: "inherit" });
const root = "dist-release";
const name = "prompt-orchestra-0.1.0-web";
await rm(root, { recursive: true, force: true });
await mkdir(root, { recursive: true });
await cp("dist", join(root, name), { recursive: true });
const archive = `${name}.tar.gz`;
execFileSync("tar", ["-czf", archive, name], { cwd: root });
const payload = [join(root, archive)];
const sums = await Promise.all(
  payload.map(
    async (file) =>
      `${createHash("sha256")
        .update(await readFile(file))
        .digest("hex")}  ${file.replaceAll("\\", "/")}`,
  ),
);
await writeFile(join(root, "SHA256SUMS.txt"), `${sums.join("\n")}\n`);
console.log(`Packaged ${name}`);
