/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {
  formatMultiplePlatform,
  stringToInlineCodeForTable,
  maybeLinkifyType,
  maybeLinkifyTypeName,
  formatType,
  titleToId,
} = require('../utils');

describe('formatMultiplePlatform', () => {
  test('renders a label per known platform', () => {
    expect(formatMultiplePlatform(['ios'])).toBe(
      '<div class="label ios">iOS</div> '
    );
    expect(formatMultiplePlatform(['android'])).toBe(
      '<div class="label android">Android</div>'
    );
    expect(formatMultiplePlatform(['tv'])).toBe(
      '<div class="label tv">TV</div>'
    );
    expect(formatMultiplePlatform(['vr'])).toBe(
      '<div class="label tv">VR</div>'
    );
  });

  test('trims and lowercases platform names', () => {
    expect(formatMultiplePlatform([' iOS ', ' Android'])).toBe(
      '<div class="label ios">iOS</div> <div class="label android">Android</div>'
    );
  });

  test('ignores unknown platforms', () => {
    expect(formatMultiplePlatform(['windows', ''])).toBe('');
    expect(formatMultiplePlatform([])).toBe('');
  });
});

describe('stringToInlineCodeForTable', () => {
  test('wraps plain strings in markdown inline code', () => {
    expect(stringToInlineCodeForTable('number')).toBe('`number`');
  });

  test('collapses newlines into spaces', () => {
    expect(stringToInlineCodeForTable('a\nb')).toBe('`a b`');
  });

  test('uses html code and escapes pipes when the string is table unsafe', () => {
    expect(stringToInlineCodeForTable('a | b')).toBe('<code>a &#124; b</code>');
    expect(stringToInlineCodeForTable('`a`')).toBe(
      '<code>&#x60;a&#x60;</code>'
    );
  });
});

describe('formatType', () => {
  test.each([
    ['boolean', 'bool'],
    ['Boolean', 'bool'],
    ['stringish', 'string'],
    ['Stringish', 'string'],
    ['$ReadOnlyArray', 'array'],
  ])('maps %s to %s', (input, expected) => {
    expect(formatType(input)).toBe(expected);
  });

  test('passes unknown types through', () => {
    expect(formatType('ViewProps')).toBe('ViewProps');
  });
});

describe('maybeLinkifyTypeName', () => {
  test('links known type aliases', () => {
    expect(maybeLinkifyTypeName('ViewProps')).toBe(
      '[View Props](view.md#props)'
    );
  });

  test('falls back to inline code for unknown names', () => {
    expect(maybeLinkifyTypeName('SomeUnknownType')).toBe('`SomeUnknownType`');
  });
});

describe('maybeLinkifyType', () => {
  test('links the first known alias found in the elements', () => {
    expect(
      maybeLinkifyType({
        name: 'union',
        raw: 'ColorValue | null',
        elements: [{name: 'SomeUnknownType'}, {name: 'NativeColorValue'}],
      })
    ).toBe('[color](colors.md)');
  });

  test('falls back to the raw value when no alias matches', () => {
    expect(
      maybeLinkifyType({
        name: 'union',
        raw: 'number | string',
        elements: [{name: 'number'}, {name: 'string'}],
      })
    ).toBe('<code>number &#124; string</code>');
  });

  test('falls back to the formatted name when there is no raw value', () => {
    expect(maybeLinkifyType({name: 'boolean'})).toBe('`bool`');
  });
});

describe('titleToId', () => {
  test('lowercases and replaces non alphabetic runs with a dash', () => {
    expect(titleToId('Image Style Props')).toBe('image-style-props');
    expect(titleToId('onLayout (v0.70)')).toBe('onlayout-v-');
  });
});
