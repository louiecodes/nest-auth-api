# AGENTS.md

NestJS 12 auth API (JWT access/refresh, password reset via SMTP), Prisma 7.2 + MySQL, TypeScript 6 / Jest 30, single package (no workspaces).

## Setup / database

- Copy `.env.example` → `.env` (gitignored). `.env.example` omits `DB_USER`, which `src/prisma/prisma.service.ts` requires; add it. `.env` also defines `DB_CONNECTION_LIMIT`, which no code reads.
- Two DB configurations must be kept in sync: the app's `PrismaService` uses `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME` through `@prisma/adapter-mariadb`; Prisma CLI, migrations and seeding use only `DATABASE_URL` from `prisma.config.ts`.
- `npm run db:dev:restart` is destructive: removes the `dev-db` container **and its volume**, recreates it, waits 10s, then runs `prisma migrate deploy`. It does not seed — follow with `npx prisma db seed`.
- Seed creates roles `1=superadmin`, `2=admin`, `3=user` and user `louie@codes.com` / `123456`; `signup` does not assign a role.

## Prisma 7 quirks

- `prisma.config.ts` is the source of truth. Its `migrations.seed` is `tsx prisma/seed.ts`; the `"prisma": { "seed": "ts-node prisma/seed.ts" }` block in `package.json` is ignored by Prisma 7 — do not "fix" the config to match it.
- The generated client is committed under `src/generated/prisma` and imported as `src/generated/prisma/client`. After editing `prisma/schema.prisma`, run `npx prisma generate` and commit the regenerated files.
- `npx prisma migrate dev` creates migrations + regenerates the client; `npm run prisma:dev:deploy` only deploys existing migrations.
- `prisma/seed.js`, `.d.ts` and `.js.map` are committed compile byproducts; `prisma db seed` runs `seed.ts` through `tsx`, so edit only the TypeScript.

## Verification

- `npm run build` is the only working typecheck (`nest build` → tsc; no `typecheck` script). It uses an incremental cache: a successful build dirties the tracked `tsconfig.build.tsbuildinfo` — revert it unless you intend to commit it.
- There are no unit tests (`jest` rootDir is `src`, matching `*.spec.ts`); `npm test` finds nothing. All test scripts invoke Jest via `node --experimental-vm-modules ./node_modules/jest/bin/jest.js`; use the npm scripts rather than bare `npx jest`.
- `npm run test:e2e` currently fails at compile time under `module: nodenext`: `import * as request from 'supertest'` is not callable, and ts-jest warns that `isolatedModules: true` is needed. The lone e2e file is also stale: it expects `GET /` → `Hello World!`, but no such route exists and the global auth guards apply. Don't treat it as a passing gate.
- `npm run lint` runs `eslint --fix` and mutates files; use `npx eslint "{src,apps,libs,test}/**/*.ts"` for a read-only check. `npm run format` rewrites `src/` and `test/` with Prettier.

## Architecture / conventions

- Code imports via absolute `src/...` paths, now provided by tsconfig `paths: { "src/*": ["./src/*"] }` (no `baseUrl`). Both the build and ts-jest resolve these. Keep extensionless relative imports as in existing files: `module`/`moduleResolution` are `nodenext`, but the package is CommonJS (no `"type": "module"`).
- `AccessTokenGuard` and `RolesGuard` are global `APP_GUARD`s in `app.module.ts`. New endpoints are authenticated by default: add `@Public()` for open ones and `@Roles(...)` for role-restricted ones. `RolesGuard` checks `user.role.name`, loaded by a DB include in `access-token.strategy.ts`.
- Entry point `src/main.ts`: global `ValidationPipe({ whitelist: true })`, Swagger UI at `/api`, port `process.env.PORT || 3000` (`.env.example` sets 3001).
- `JwtModule.register({})` sets no global secret; every sign/verify passes the secret explicitly from `ConfigService`.
- `MAIL_*` is read directly from `process.env` in `mail.service.ts` (nodemailer, `secure: true` hardcoded). The password-reset flow needs working SMTP plus `FRONTEND_URL`.
