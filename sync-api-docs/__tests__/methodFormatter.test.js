/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {
  formatMethodType,
  formatMethodName,
  formatMethodDescription,
} = require('../methodFormatter');

describe('formatMethodType', () => {
  test('links a union alias that is known', () => {
    expect(
      formatMethodType({type: {name: 'union', alias: 'StatusBarStyle'}})
    ).toBe('[StatusBarStyle](statusbar#statusbarstyle)');
  });

  test('returns the alias itself when it is unknown', () => {
    expect(formatMethodType({type: {name: 'union', alias: 'MyUnion'}})).toBe(
      'MyUnion'
    );
  });

  test('returns the union name when there is no alias', () => {
    expect(formatMethodType({type: {name: 'union'}})).toBe('union');
  });

  test('prefers the nested type over the name', () => {
    expect(
      formatMethodType({type: {name: 'signature', type: 'function'}})
    ).toBe('function');
  });

  test('falls back to the type name', () => {
    expect(formatMethodType({type: {name: 'number'}})).toBe('number');
  });

  test('returns undefined for a param without a type name', () => {
    expect(formatMethodType({type: {}})).toBeUndefined();
  });
});

describe('formatMethodName', () => {
  test('appends platform labels declared in the description', () => {
    expect(
      formatMethodName({
        name: 'animated',
        description: 'Whether to animate. {@platform ios}',
      })
    ).toBe('animated<div class="label ios">iOS</div> ');
  });

  test('supports multiple platforms', () => {
    expect(
      formatMethodName({
        name: 'animated',
        description: '{@platform android,ios}',
      })
    ).toBe(
      'animated<div class="label android">Android</div><div class="label ios">iOS</div> '
    );
  });

  test('returns the bare name when there is no platform tag', () => {
    expect(formatMethodName({name: 'animated', description: 'Whatever.'})).toBe(
      'animated'
    );
    expect(formatMethodName({name: 'animated'})).toBe('animated');
  });
});

describe('formatMethodDescription', () => {
  test('strips the platform tag from the description', () => {
    expect(
      formatMethodDescription({
        description: 'Whether to animate. {@platform ios}',
      })
    ).toBe('Whether to animate. ');
  });

  test('leaves descriptions without a platform tag untouched', () => {
    expect(formatMethodDescription({description: 'Whether to animate.'})).toBe(
      'Whether to animate.'
    );
  });
});
