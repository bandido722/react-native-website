/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

const glob = require('glob');
const fs = require('fs-extra');
const path = require('path');

const imageReferenceRegExp = new RegExp(/!\[.*?\]\((.*)\)/g);

const docsDir = path.resolve(__dirname, '..', 'docs');
const staticDir = path.join(__dirname, 'static');

// The Docusaurus config is TypeScript, so `baseUrl` is read from its source
// instead of requiring the module.
function readBaseUrl() {
  const configPath = path.join(__dirname, 'docusaurus.config.ts');
  const config = fs.readFileSync(configPath, 'utf8');
  const match = config.match(/^\s*baseUrl:\s*['"](.*?)['"]/m);

  if (!match) {
    throw new Error(`Could not find baseUrl in ${configPath}`);
  }

  return match[1];
}

async function collectReferencedAssets(baseUrl) {
  const files = await glob.glob('**/*.md', {cwd: docsDir, absolute: true});

  if (files.length === 0) {
    throw new Error(`No markdown files found in ${docsDir}`);
  }

  const referencedAssets = [];

  for (const file of files) {
    const contents = await fs.readFile(file, 'utf8');
    let matches;
    while ((matches = imageReferenceRegExp.exec(contents))) {
      referencedAssets.push({
        imagePath: path.join('./', matches[1].replace(baseUrl, '')),
        markdownPath: file,
      });
    }
  }

  return referencedAssets;
}

async function checkImageReferences() {
  const baseUrl = readBaseUrl();
  const referencedAssets = await collectReferencedAssets(baseUrl);
  let missingCount = 0;

  for (const {imagePath, markdownPath} of referencedAssets) {
    try {
      await fs.stat(path.join(staticDir, imagePath));
    } catch (e) {
      missingCount++;
      console.error(
        `Could not find static/${imagePath} which has at least one reference ` +
          `in ${markdownPath}. Did you forget to add the asset to ` +
          "'/static/docs/assets'?"
      );
    }
  }

  if (missingCount > 0) {
    throw new Error(`Found ${missingCount} missing image asset(s)`);
  }
}

checkImageReferences().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
