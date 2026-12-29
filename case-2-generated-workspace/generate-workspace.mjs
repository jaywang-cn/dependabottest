import { mkdirSync, writeFileSync } from "node:fs";

const directory = new URL("./generated/packages/example-lib/", import.meta.url);
const manifest = { name: "example-lib", version: "1.0.0", private: true };

mkdirSync(directory, { recursive: true });
writeFileSync(new URL("package.json", directory), JSON.stringify(manifest, null, 2) + "\n");
