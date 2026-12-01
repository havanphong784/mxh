# Technical Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make source boundaries explicit and enforce maintainable, warning-free checks without changing API behavior.

**Architecture:** Retain the current module layout and libraries. Infer ORM projections where practical, use explicit public types and narrow external data, then type fixtures against their service boundaries. Fix diagnostics at their source before enforcing zero warnings.

**Tech Stack:** TypeScript, React/Vite, NestJS/Fastify, Prisma 8 RC, Biome, ESLint, Node test runner, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-01-technical-quality-design.md` (approved by user).

## Global Constraints

- Preserve existing REST/Socket.IO behavior and timestamp serialization.
- Do not disable rules, exclude application files or replace any with unchecked double assertions merely to satisfy lint.
- Do not edit historical migrations or generated contract types by hand.
- Keep dependency security, SMTP behavior and multi-instance infrastructure separate.
- Run DB/browser suites only with isolated fixtures; state unverified gates honestly.
- No merge/push/publish. Git commands are blocked by the harness; execute reversible source edits in the current workspace and record that limitation.

## Review Focus

1. Missing author/root/quote relations must retain privacy filtering and tombstones.
2. Temporal timestamps must keep their existing JSON representation.
3. Test fixtures must preserve race/error behavior rather than weakening assertions.
4. Auth request/socket types must preserve token revocation and optional identity semantics.
5. CI must run on fixture configuration without production secrets and fail on warnings.

## Task 1: Typed backend boundaries

**Files:** `backend/src/posts/{posts.repository.ts,posts.service.ts,dto/post-response.dto.ts}`, `backend/src/users/{users.repository.ts,users.service.ts}`, `backend/src/auth/*.ts`, guards, notification mapper/repository, gateway, messaging repository, shared types as needed.

**Interfaces:** Repository query return types feed service and mapper input types; network data enters as unknown and is narrowed. Public DTO fields keep existing values/nullability.

- [x] Collect lint diagnostics and type-check baseline; use existing tests as behavior preservation gates.
- [x] Derive repository projection types and mapper input types; remove application any and unused bindings in small groups.
- [x] Narrow auth/socket/request inputs and align public return types.
- [x] Run backend typecheck and relevant tests after each group, including privacy/viewer marks and auth revocation tests.

## Task 2: Fixtures and remaining diagnostics

**Files:** backend `*.test.ts`, `backend/src/testing/*`, frontend `src/` and `checks/` as diagnosed, `biome.json` only for existing formatting settings if needed.

**Interfaces:** Fixtures consume Task 1 projection/service contracts; mocks implement the subset they exercise.

- [x] Type fixture factories and dependencies without weakening assertions.
- [x] Apply safe formatter/import fixes and manually fix unsafe assertions/control-flow diagnostics.
- [x] Run frontend/backend tests and typechecks; inspect remaining lint rules until zero warnings.

## Task 3: Enforced gates and CI

**Files:** root/backend/frontend `package.json`, `.github/workflows/quality.yml`, backend ESLint config only to enforce existing checks.

**Interfaces:** CI invokes the same lint, format, test, build scripts available locally.

- [x] Demonstrate current zero-warning command fails against existing baseline before enabling final gate.
- [x] Enforce zero warnings and add CI with Node compatible with both workspaces and non-secret fixture configuration for contract generation/imports.
- [x] Run workflow-equivalent commands locally; validate YAML structure and environment requirements.

## Task 4: Documentation and final review

**Files:** `docs/01-architecture.md`, `docs/02-backend-db.md`, `docs/04-conventions.md`, `docs/05-runbook-deploy.md`, README files where needed, verification report.

**Interfaces:** Describe source and scripts shipped by Tasks 1–3. Historical reports remain historical.

- [x] Replace obsolete current-architecture claims, document module ownership and testing levels.
- [x] Describe quality gates/CI and distinguish implemented deployment behavior from operational guidance.
- [x] Run full lint, format, tests and builds; review source diff or changed-file inventory when Git unavailable.
- [x] Record results, limitations and self-review in verification report; update spec/plan checklists.

## Execution record

- User approved full design and execution.
- Ruling: execute in current workspace because Git status/worktree operations are blocked by bash-guard; do not attempt bypass or commits. Cost: no isolated commit boundary or Git diff evidence.
- Baseline from the immediately preceding audit: frontend 66/66, backend 179/179; both builds pass; lint has warnings.
- Final verification on 2026-12-01: `npm run format:check`, `npm run lint`, `npm test -- --force` (backend 182/182, frontend 66/66), `npm run build -- --force`, and `git diff --check` passed. Build did not modify generated contract files. Local Node/npm are v26.13.1/11.20.0; CI pins Node 22.18.0/npm 11.19.0, so exact CI runtime was not reproduced. PostgreSQL integration, browser/Playwright, and live/cloud acceptance suites were not run because their isolated services/fixtures were not prepared.
- Final review: self-review (no subagent tool). Reviewed live working diff for repository/mapper types, auth and socket identity, post privacy/tombstones/viewer marks, CI and docs. The review-package script only accepts committed ranges; the current work is intentionally uncommitted and the requested commit range was empty. `git diff --check` passed. No critical/important finding identified. Existing Node deprecation warnings (`module.register`) and Prisma skill-version notice remain non-failing tool notices.
- No commits, merge, push, or publish performed; changes remain in the user's modified checkout on `main` as authorized for continuation.
