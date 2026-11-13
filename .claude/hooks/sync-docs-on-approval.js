#!/usr/bin/env node
// UserPromptSubmit hook: when the user types "nice" or "perfect", ask Claude to
// bring the project's .md files up to date with the work approved so far.
let raw = '';
process.stdin.on('data', chunk => (raw += chunk));
process.stdin.on('end', () => {
  let prompt = '';
  try {
    prompt = String(JSON.parse(raw).prompt || '');
  } catch (e) {
    process.exit(0);
  }

  if (!/\b(nice|perfect)\b/i.test(prompt)) {
    process.exit(0);
  }

  const context = [
    'The user approved the latest work (said "nice" or "perfect").',
    'Before anything else, update the project docs so later sessions know what was done:',
    '- CLAUDE.md: new or changed screens, components, props, navigation, theme roles and decisions (keep its existing structure and concise style).',
    '- .claude/skills/neogenana-design/SKILL.md: only if shared components or their props changed.',
    'Record durable facts only (what exists, how it behaves, user preferences). No change logs, no code dumps, no duplicates; edit existing lines instead of appending.',
    'If nothing new needs recording, change nothing. Do not touch rule.md or README.md unless asked.',
    'Then give a one-line note of what you updated, and carry on with any other request in the same message.',
  ].join('\n');

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context },
    }),
  );
});
