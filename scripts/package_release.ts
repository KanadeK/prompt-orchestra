import {
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { execSync } from "node:child_process";
execSync("npm run build", { stdio: "inherit" });
const root = "dist-release";
const name = "prompt-orchestra-0.1.0-web";
await rm(root, { recursive: true, force: true });
await mkdir(root, { recursive: true });
await cp("dist", join(root, name), { recursive: true });
async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory);
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry);
      return (await stat(path)).isDirectory() ? files(path) : [path];
    }),
  );
  return nested.flat();
}
const payload = await files(join(root, name));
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
