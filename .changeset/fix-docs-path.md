---
'@clippium/preset-config': patch
'clippium-toolkit': patch
---

Treat relative paths without a `./` prefix as files, fail when they do not exist instead of parsing the path as text, and return a non-zero exit code on CLI errors.
