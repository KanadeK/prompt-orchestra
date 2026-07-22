# Release checklist

- [ ] `npm ci`
- [ ] lint, typecheck, coverage, E2E, and build pass
- [ ] `npm run package` produces `dist-release/` and SHA256SUMS
- [ ] unpack or serve the built artifact in a clean location and smoke-check it
- [ ] no secrets, generated cache, or empty-shell markers are tracked
- [ ] contributor/author/committer identities are verified
- [ ] CI is green before tag and release
