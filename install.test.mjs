import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

for (const [mode, folder] of [['shared', '.agents'], ['claude', '.claude']]) {
  test(mode + ' installs four skills and protects existing files', t => {
    const home = mkdtempSync(join(tmpdir(), 'shorts-install-'));
    t.after(() => rmSync(home, {recursive: true, force: true}));
    const run = () => spawnSync(process.execPath, ['install.mjs', mode], {
      env: {...process.env, HOME: home, USERPROFILE: home}, encoding: 'utf8'
    });
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    const root = join(home, folder, 'skills');
    const names = readdirSync(root);
    assert.equal(names.length, 4);
    for (const name of names) {
      const doc = readFileSync(join(root, name, 'SKILL.md'), 'utf8');
      assert.ok(doc.includes('name: ' + name));
      if (mode === 'shared') assert.ok(!doc.includes('~/.claude/skills/'));
    }
    const story = readFileSync(join(root, 'minecraft-story', 'SKILL.md'), 'utf8');
    assert.ok(story.includes('~/' + folder + '/skills/minecraft-story'));
    assert.match(run().stderr, /Already installed/);
  });
}
