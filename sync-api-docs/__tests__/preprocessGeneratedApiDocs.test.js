/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const preprocessGeneratedApiDocs = require('../preprocessGeneratedApiDocs');

const docsWith = component => [{file: 'Fox.js', component}];

describe('preprocessGeneratedApiDocs', () => {
  test('extracts the pragma tags of a prop into rnTags', () => {
    const color = {
      description: [
        'The color of the fox.',
        '@platform android, ios',
        '@default red',
        '@type NativeColorValue',
      ].join('\n'),
    };
    const docs = docsWith({
      description: 'A fox.',
      props: {color},
      methods: [],
    });

    preprocessGeneratedApiDocs(docs);

    expect(color.rnTags).toEqual({
      platform: ['android', ' ios'],
      default: ['red'],
      type: ['NativeColorValue'],
    });
    expect(color.description.trim()).toBe('The color of the fox.');
  });

  test('collects every default and type tag of a prop', () => {
    const color = {
      description: ['@default red', '@default blue', '@type A', '@type B'].join(
        '\n'
      ),
    };

    preprocessGeneratedApiDocs(
      docsWith({description: 'A fox.', props: {color}, methods: []})
    );

    expect(color.rnTags).toEqual({
      default: ['red', 'blue'],
      type: ['A', 'B'],
    });
  });

  test('leaves a tagless description untouched and sets no tags', () => {
    const color = {description: 'The color of the fox.'};

    preprocessGeneratedApiDocs(
      docsWith({description: 'A fox.', props: {color}, methods: []})
    );

    expect(color).toEqual({
      description: 'The color of the fox.',
      rnTags: {},
    });
  });

  test('processes the methods of the component', () => {
    const jump = {description: 'Jumps.\n@platform ios'};

    preprocessGeneratedApiDocs(
      docsWith({description: 'A fox.', props: {}, methods: [jump]})
    );

    expect(jump.rnTags).toEqual({platform: ['ios']});
  });

  test('skips a component without props or without a description', () => {
    const jump = {description: 'Jumps.\n@platform ios'};
    const docs = [
      {file: 'a.js', component: {description: 'A fox.', methods: [jump]}},
      {file: 'b.js', component: {props: {}, methods: [jump]}},
    ];

    expect(() => preprocessGeneratedApiDocs(docs)).not.toThrow();
    expect(jump.rnTags).toBeUndefined();
  });
});
