/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const snackplayer = require('../src');

const CODE = "import React from 'react';";

// The plugin replaces code nodes by `mdxJsxTextElement` nodes, which plain
// remark cannot stringify, so assertions are made on the transformed tree.
const transform = async markdown => {
  const {remark} = await import('remark');
  const processor = remark().use(snackplayer);
  const tree = processor.parse(markdown);
  await processor.run(tree);
  return tree;
};

const snackNodes = tree =>
  tree.children.filter(node => node.type === 'mdxJsxTextElement');

const attributes = node =>
  Object.fromEntries(node.attributes.map(({name, value}) => [name, value]));

const codeBlock = (meta, code = CODE) =>
  ['```SnackPlayer ' + meta, code, '```', ''].join('\n');

describe('remark-snackplayer', () => {
  test('replaces a SnackPlayer code block by a snack player div', async () => {
    const [node] = snackNodes(await transform(codeBlock('name=Hello%20World')));

    expect(node.name).toBe('div');
    expect(node.children).toEqual([]);
    expect(attributes(node)).toEqual({
      class: 'snack-player',
      'data-snack-name': 'Hello World',
      'data-snack-description': 'Example usage',
      'data-snack-files': encodeURIComponent(
        JSON.stringify({'App.tsx': {type: 'CODE', contents: CODE}})
      ),
      'data-snack-dependencies': 'react-native-safe-area-context',
      'data-snack-platform': 'web',
      'data-snack-supported-platforms': 'ios,android,web',
      'data-snack-theme': 'light',
      'data-snack-preview': 'true',
      'data-snack-loading': 'lazy',
      'data-snack-device-frame': 'false',
    });
  });

  test('applies the params of the code block', async () => {
    const [node] = snackNodes(
      await transform(
        codeBlock(
          [
            'name=Fox',
            'description=A%20fox',
            'ext=js',
            'dependencies=@react-native-community/slider',
            'platform=android',
            'supportedPlatforms=android,ios',
            'theme=dark',
            'preview=false',
            'loading=eager',
          ].join('&')
        )
      )
    );

    expect(attributes(node)).toMatchObject({
      'data-snack-name': 'Fox',
      'data-snack-description': 'A fox',
      'data-snack-files': encodeURIComponent(
        JSON.stringify({'App.js': {type: 'CODE', contents: CODE}})
      ),
      'data-snack-dependencies':
        'react-native-safe-area-context,@react-native-community/slider',
      'data-snack-platform': 'android',
      'data-snack-supported-platforms': 'android,ios',
      'data-snack-theme': 'dark',
      'data-snack-preview': 'false',
      'data-snack-loading': 'eager',
    });
  });

  test('processes every SnackPlayer code block of the document', async () => {
    const tree = await transform(
      codeBlock('name=First') + '\n' + codeBlock('name=Second')
    );

    expect(
      snackNodes(tree).map(node => attributes(node)['data-snack-name'])
    ).toEqual(['First', 'Second']);
  });

  test('leaves other code blocks untouched', async () => {
    const tree = await transform(['```js', CODE, '```', ''].join('\n'));

    expect(snackNodes(tree)).toHaveLength(0);
    expect(tree.children[0]).toMatchObject({type: 'code', lang: 'js'});
  });
});
