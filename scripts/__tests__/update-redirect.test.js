/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {execFileSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCRIPT = require.resolve('../update-redirect/index.js');

let tmpDir;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'update-redirect-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, {recursive: true, force: true});
});

const write = (name, content) => {
  const filePath = path.join(tmpDir, name);
  fs.writeFileSync(filePath, content);
  return filePath;
};

const run = (...args) => {
  try {
    return {
      status: 0,
      output: execFileSync(process.execPath, [SCRIPT, ...args], {
        encoding: 'utf8',
        stdio: 'pipe',
      }),
    };
  } catch (error) {
    return {
      status: error.status,
      output: `${error.stdout}${error.stderr}`,
    };
  }
};

describe('update-redirect', () => {
  test('replaces the version placeholder by the latest version', () => {
    const redirects = write(
      '_redirects',
      '/docs/$LATEST_VERSION$/*  /docs/:splat  200\n'
    );
    const versions = write('versions.json', JSON.stringify(['0.76', '0.75']));

    const {status, output} = run(redirects, versions);

    expect(status).toBe(0);
    expect(output).toContain('/docs/0.76/* -> /docs/*');
    expect(fs.readFileSync(redirects, 'utf8')).toBe(
      '/docs/0.76/*  /docs/:splat  200\n'
    );
  });

  test('fails when the placeholder is missing', () => {
    const redirects = write('_redirects', '/docs/0.76/*  /docs/:splat  200\n');
    const versions = write('versions.json', JSON.stringify(['0.76']));

    const {status, output} = run(redirects, versions);

    expect(status).toBe(1);
    expect(output).toContain('$LATEST_VERSION$');
  });

  test('fails without both arguments', () => {
    const {status, output} = run(write('_redirects', '$LATEST_VERSION$'));

    expect(status).toBe(1);
    expect(output).toContain('Usage: update-redirect');
  });

  test('fails when the arguments are not the expected files', () => {
    const {status, output} = run(
      write('redirects.txt', '$LATEST_VERSION$'),
      write('versions.json', '["0.76"]')
    );

    expect(status).toBe(1);
    expect(output).toContain('Expects _redirects path as 2nd argument');
  });
});
