# dependabottest

Minimal npm workspace fixtures for investigating Dependabot updates. The checked-in
locks represent valid baselines, not broken updates.

| Directory | Purpose |
| --- | --- |
| `case-1-nested-workspace` | A member pins Vitest 4.1.12. Intended for scanning both root and member. |
| `control-workspace` | Same dependency tree as case 1. Intended for root-only scanning. |
| `case-2-generated-workspace` | The root pins Vite 7.3.7. The lock includes a generated member absent from Git. |

## GitHub Actions

[Validate npm workspaces](.github/workflows/validate.yml) runs on pull requests,
pushes to `main`, and manual dispatch. Each fixture has its own job. Case 2
regenerates its member without rewriting the lock. The job runs `npm ci` even
if the validator reports a mismatch, so both results are visible in the logs.

## Local checks

Tested with Node 24.24.0 and npm 12.2.0. From the repository root, generate
the ignored package **before** installing or validating:

```sh
node case-2-generated-workspace/generate-workspace.mjs
npm ci --prefix case-1-nested-workspace --ignore-scripts --no-audit --registry=https://registry.npmjs.org
npm ci --prefix case-2-generated-workspace --ignore-scripts --no-audit --registry=https://registry.npmjs.org
npm ci --prefix control-workspace --ignore-scripts --no-audit --registry=https://registry.npmjs.org
node validate.mjs
node --test validate.test.mjs
```

The validator checks the example member's lock entry, link, devDependencies
and public registry origins. Pass a directory to check just one fixture.
The tests change only temporary copies: one bumps Vitest to 5.0.1 without
updating the root lock, and the other removes both generated workspace entries.
Passing tests mean the validator detected those simulated errors, not that
Dependabot produced them.
