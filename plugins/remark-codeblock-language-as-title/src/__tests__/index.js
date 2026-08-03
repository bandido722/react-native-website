/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {remark} from 'remark';
import dedent from 'dedent';
import plugin from '../index.js';

const process = md => remark().use(plugin).process(md);

const metaOf = async md => {
  const {value} = await process(md);
  return value;
};

describe('remark-codeblock-language-as-title', () => {
  test('adds the language as title', async () => {
    expect(
      await metaOf(dedent`
        \`\`\`js
        const a = 1;
        \`\`\`
      `)
    ).toContain('```js title="js"');
  });

  test('keeps existing meta and prepends the title', async () => {
    expect(
      await metaOf(dedent`
        \`\`\`js showLineNumbers
        const a = 1;
        \`\`\`
      `)
    ).toContain('```js title="js" showLineNumbers');
  });

  test('leaves a codeblock that already has a title untouched', async () => {
    expect(
      await metaOf(dedent`
        \`\`\`js title="App.js"
        const a = 1;
        \`\`\`
      `)
    ).toContain('```js title="App.js"');
  });

  test('leaves a codeblock without a language untouched', async () => {
    expect(
      await metaOf(dedent`
        \`\`\`
        const a = 1;
        \`\`\`
      `)
    ).toContain('```\nconst a = 1;');
  });

  test('processes every codeblock of the document', async () => {
    const value = await metaOf(dedent`
      \`\`\`js
      const a = 1;
      \`\`\`

      \`\`\`tsx
      const b = 2;
      \`\`\`
    `);

    expect(value).toContain('```js title="js"');
    expect(value).toContain('```tsx title="tsx"');
  });
});
