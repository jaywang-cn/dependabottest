import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

function copyFixture(source, destination, memberPath, simulateChange) {
  for (const path of ["package.json", "package-lock.json", `${memberPath}/package.json`]) {
    const json = JSON.parse(readFileSync(join(source, path), "utf8"));
    simulateChange(path, json);
    const target = join(destination, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, JSON.stringify(json));
  }
}

function expectValidationFailure(directory, expectedMessage) {
  const result = spawnSync(process.execPath, ["validate.mjs", directory], { encoding: "utf8" });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, expectedMessage);
}

test("rejects a member-only Vitest upgrade", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "nested-workspace-"));
  copyFixture("case-1-nested-workspace", fixture.path, "packages/example-lib", (path, json) => {
    if (path === "packages/example-lib/package.json") {
      json.devDependencies.vitest = "5.0.1";
    }
  });
  expectValidationFailure(fixture.path, /stale devDependencies for packages\/example-lib/);
});

test("rejects removal of a generated workspace link and target", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "generated-workspace-"));
  copyFixture("case-2-generated-workspace", fixture.path, "generated/packages/example-lib", (path, json) => {
    if (path === "package-lock.json") {
      delete json.packages["node_modules/example-lib"];
      delete json.packages["generated/packages/example-lib"];
    }
  });
  expectValidationFailure(fixture.path, /missing link node_modules\/example-lib/);
});
