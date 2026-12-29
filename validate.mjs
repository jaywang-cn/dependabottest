import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function validateWorkspace(directory) {
  const { packages } = readJson(join(directory, "package-lock.json"));
  const [pattern] = readJson(join(directory, "package.json")).workspaces;
  const memberPath = pattern.replace(/^\.\//, "").replace(/\*$/, "example-lib");
  const member = readJson(join(directory, memberPath, "package.json"));
  const linkPath = `node_modules/${member.name}`;

  assert.equal(packages[linkPath]?.link, true, `${directory}: missing link ${linkPath}`);
  assert.equal(packages[linkPath].resolved, memberPath, `${directory}: wrong link target`);
  assert.ok(packages[memberPath], `${directory}: missing lock entry ${memberPath}`);
  assert.deepEqual(packages[memberPath].devDependencies, member.devDependencies,
    `${directory}: stale devDependencies for ${memberPath}`);

  for (const [path, entry] of Object.entries(packages)) {
    if (entry.resolved && !entry.link) {
      assert.equal(new URL(entry.resolved).origin, "https://registry.npmjs.org",
        `${directory}: unexpected registry for ${path}`);
    }
  }
  console.log(`${directory}: OK`);
}

const directories = process.argv.slice(2);
for (const directory of directories.length ? directories : [
  "case-1-nested-workspace", "case-2-generated-workspace", "control-workspace"
]) {
  validateWorkspace(directory);
}
