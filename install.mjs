import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const usage = 'Usage: node install.mjs shared|claude';
const mode = process.argv[2];
if (mode === '--help') {
  console.log(usage);
  process.exit(0);
}
if (!['shared', 'claude'].includes(mode) || process.argv.length !== 3) {
  console.error(usage);
  process.exit(1);
}
const source = fileURLToPath(new URL('./skills/', import.meta.url));
const root = join(homedir(), mode === 'shared' ? '.agents' : '.claude', 'skills');
const names = ['captions', 'cartoon-3d-short', 'minecraft-shorts', 'minecraft-story'];
for (const name of names) {
  if (!existsSync(join(source, name, 'SKILL.md'))) throw Error('Missing skill: ' + name);
  if (existsSync(join(root, name))) {
    console.error('Already installed. Back up and move this folder first:', join(root, name));
    process.exit(1);
  }
}
mkdirSync(root, {recursive: true});
for (const name of names) {
  const dest = join(root, name);

  cpSync(join(source, name), dest, {
    recursive: true, force: false, errorOnExist: true,
    filter: path => !/(^|[\\/])(__pycache__|node_modules|\.env.*|\.git|frames|.*\.pyc)$/.test(path)
  });
  if (mode === 'shared') {
    for (const file of readdirSync(dest, {recursive: true})) {
      if (!file.endsWith('.md')) continue;
      const path = join(dest, file);
      let doc = readFileSync(path, 'utf8').replaceAll('~/.claude/skills/', '~/.agents/skills/');
      if (file === 'SKILL.md') {
        const note = 'Use this file’s directory as the skill root. Claude model names, hooks and agent installers apply only to Claude Code. In Codex or Gemini CLI, use the role instructions as sequential review steps when native agents are unavailable. Skip missing private references and report any missing tools.\n\n';
        doc = doc.replace(/^# .+$/m, '$&\n\n' + note.trim());
      }
      writeFileSync(path, doc);
    }
  }
  console.log('Installed', dest);
}
