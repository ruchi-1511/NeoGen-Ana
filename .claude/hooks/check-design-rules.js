#!/usr/bin/env node
/**
 * PostToolUse hook (Edit|Write). Enforces the NeoGenAna design rules from CLAUDE.md:
 *  - no .ts / .tsx files in src/
 *  - no hex / rgb() / rgba() literals in src/screens and src/components
 *  - no static `colors` import from utils/colors in screens/components (use useTheme())
 * Exit code 2 sends the message back to Claude so it fixes the file.
 */
const fs = require('fs');
const path = require('path');

let raw = '';
process.stdin.on('data', chunk => (raw += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const filePath = input && input.tool_input && input.tool_input.file_path;
  if (!filePath) process.exit(0);

  const normalized = filePath.replace(/\\/g, '/');
  const srcIndex = normalized.lastIndexOf('/src/');
  if (srcIndex === -1) process.exit(0);
  const rel = normalized.slice(srcIndex + 1); // src/...

  const problems = [];

  if (/\.(ts|tsx)$/.test(rel)) {
    problems.push('TypeScript files are not allowed. Use plain .js (see CLAUDE.md).');
  }

  const isUiFile =
    /^src\/(screens|components)\//.test(rel) &&
    !rel.startsWith('src/components/illustrations/') &&
    rel.endsWith('.js');

  if (isUiFile && fs.existsSync(filePath)) {
    const lines = fs.readFileSync(filePath, 'utf8').split('\n');

    lines.forEach((line, i) => {
      const code = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
      const n = i + 1;
      if (/#[0-9a-fA-F]{3,8}\b/.test(code) && /['"`]/.test(code)) {
        problems.push(`${rel}:${n} hardcoded hex color. Use useTheme() colors or tint()/withAlpha().`);
      }
      if (/['"`]rgba?\(/.test(code)) {
        problems.push(`${rel}:${n} hardcoded rgb()/rgba(). Use withAlpha(colors.x, a) or a theme color.`);
      }
      if (/import\s+(\{[^}]*\bcolors\b[^}]*\}|colors\b)[^;]*from\s+['"][./]+\/utils\/colors['"]/.test(code)) {
        problems.push(`${rel}:${n} static colors import. Read colors from useTheme() instead.`);
      }
    });
  }

  if (problems.length) {
    process.stderr.write(
      'Design rule violations (see CLAUDE.md > Theming rules):\n' +
        problems.slice(0, 15).map(p => ' - ' + p).join('\n') +
        '\n',
    );
    process.exit(2);
  }
  process.exit(0);
});
