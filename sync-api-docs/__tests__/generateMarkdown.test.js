/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const generateMarkdown = require('../generateMarkdown');

const page = {id: 'fox', title: 'Fox'};

describe('generateMarkdown', () => {
  test('generates the docusaurus header and the reference section', () => {
    const markdown = generateMarkdown(page, {
      description: 'A fox.',
      props: {},
      methods: [],
    });

    expect(markdown).toBe(
      [
        '---',
        'id: fox',
        'title: Fox',
        '---',
        '',
        'A fox.',
        '',
        '---',
        '',
        '# Reference',
        '',
        '',
      ].join('\n')
    );
  });

  test('sorts props with the required ones first and alphabetically', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: {
        zIndex: {required: false, flowType: {name: 'number'}},
        color: {required: false, flowType: {name: 'string'}},
        name: {required: true, flowType: {name: 'string'}},
      },
      methods: [],
    });

    expect(markdown.match(/### .*`(\w+)`/g)).toEqual([
      '### <div class="label required basic">Required</div>`name`',
      '### `color`',
      '### `zIndex`',
    ]);
  });

  test('documents a prop with its description, type and default', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: {
        color: {
          description: 'The color of the fox.',
          rnTags: {platform: ['ios']},
          flowType: {name: 'string'},
          defaultValue: {value: "'red'"},
        },
      },
      methods: [],
    });

    expect(markdown).toContain('### `color`<div class="label ios">iOS</div>');
    expect(markdown).toContain('The color of the fox.');
    expect(markdown).toContain('| Type   | Default |');
    expect(markdown).toContain("| string | `'red'` |");
  });

  test('lists inherited props', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      composes: ['ViewProps'],
      props: {color: {flowType: {name: 'string'}}},
      methods: [],
    });

    expect(markdown).toContain('Inherits [View Props](view.md#props).');
  });

  test('omits the props section when there are no props', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: null,
      methods: [],
    });

    expect(markdown).not.toContain('## Props');
  });

  test('documents methods sorted by name with their parameter table', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: {},
      methods: [
        {
          name: 'sleep',
          modifiers: [],
          description: 'Sleeps.',
          params: [],
        },
        {
          name: 'jump',
          modifiers: ['static'],
          description: 'Jumps.',
          params: [
            {
              name: 'height',
              optional: true,
              description: 'How high. {@platform ios}',
              type: {name: 'number'},
            },
          ],
        },
      ],
    });

    expect(markdown).toContain('## Methods');
    expect(markdown.indexOf('`jump()`')).toBeLessThan(
      markdown.indexOf('`sleep()`')
    );
    expect(markdown).toContain('**Parameters:**');
    expect(markdown).toContain(
      '| height<div class="label ios">iOS</div>  | number | No       | How high.   |'
    );
  });

  test('adds platform labels from the method docblock', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: {},
      methods: [
        {
          name: 'jump',
          modifiers: [],
          docblock: 'Jumps.\n@platform android,ios',
          params: [],
        },
      ],
    });

    expect(markdown).toContain(
      '### `jump()`<div class="label android">Android</div><div class="label ios">iOS</div>'
    );
  });

  test('omits the methods section when there are no methods', () => {
    const markdown = generateMarkdown(page, {
      description: '',
      props: {},
      methods: [],
    });

    expect(markdown).not.toContain('## Methods');
  });

  test('adds an example heading before a snack player block', () => {
    const markdown = generateMarkdown(page, {
      description: [
        'A fox.',
        '',
        '```SnackPlayer name=Fox',
        'const Fox = () => null;',
        '```',
      ].join('\n'),
      props: {},
      methods: [],
    });

    expect(markdown).toContain('## Example\n\n```SnackPlayer name=Fox');
  });

  test('collapses more than two consecutive newlines', () => {
    const markdown = generateMarkdown(page, {
      description: 'A fox.\n\n\n\nWith a tail.',
      props: {},
      methods: [],
    });

    expect(markdown).not.toMatch(/\n{3}/);
  });
});
