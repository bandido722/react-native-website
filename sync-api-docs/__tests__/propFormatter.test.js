/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {formatTypeColumn, formatDefaultColumn} = require('../propFormatter');

describe('formatTypeColumn', () => {
  describe('@type pragma', () => {
    test('joins several type tags with a rule', () => {
      expect(formatTypeColumn({rnTags: {type: ['number', 'string']}})).toBe(
        'number<hr/>string'
      );
    });

    test('links known aliases', () => {
      expect(formatTypeColumn({rnTags: {type: ['ViewProps']}})).toBe(
        '[View Props](view.md#props)'
      );
    });

    test('links every known alias of a comma separated tag', () => {
      expect(
        formatTypeColumn({rnTags: {type: ['ViewProps, number, ReactNode']}})
      ).toBe(
        '[View Props](view.md#props), number, [React.Node](react-node.md)'
      );
    });

    test('links the alias and appends platform labels declared inside the tag', () => {
      expect(
        formatTypeColumn({rnTags: {type: ['ViewProps{@platform android}']}})
      ).toBe(
        '[View Props](view.md#props)<div class="label android">Android</div>'
      );
    });

    test('appends platform labels to a non linkable tag', () => {
      expect(
        formatTypeColumn({rnTags: {type: ['number{@platform ios}']}})
      ).toBe('number<div class="label ios">iOS</div> ');
    });
  });

  describe('flowType', () => {
    test('returns the type of a function signature', () => {
      expect(
        formatTypeColumn({
          flowType: {name: 'signature', type: 'function', raw: '() => void'},
        })
      ).toBe('function');
    });

    test('links the event type of a function signature', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: 'signature',
            type: 'function',
            raw: '(event: PressEvent) => void',
          },
        })
      ).toBe('function([PressEvent](pressevent.md))');
    });

    test('returns the type of an object signature', () => {
      expect(
        formatTypeColumn({flowType: {name: 'signature', type: 'object'}})
      ).toBe('object');
    });

    test('formats an array of a linkable type', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: '$ReadOnlyArray',
            elements: [{name: 'union', elements: [{name: 'NativeColorValue'}]}],
          },
        })
      ).toBe('array of [color](colors.md)');
    });

    test('formats an array of an enum', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: '$ReadOnlyArray',
            elements: [
              {
                name: 'union',
                elements: [{value: "'a'"}, {value: "'b'"}],
              },
            ],
          },
        })
      ).toBe("array of enum('a', 'b')");
    });

    test('formats an array of numbers', () => {
      expect(
        formatTypeColumn({
          flowType: {name: '$ReadOnlyArray', elements: [{name: 'number'}]},
        })
      ).toBe('array of number');
    });

    test('formats an array of any other type as a plain array', () => {
      expect(
        formatTypeColumn({
          flowType: {name: '$ReadOnlyArray', elements: [{name: 'Something'}]},
        })
      ).toBe('array');
    });

    test('formats a read only object of linkable and plain properties', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: '$ReadOnly',
            elements: [
              {
                type: 'object',
                signature: {
                  properties: [
                    {
                      key: 'false',
                      value: {
                        name: 'union',
                        elements: [{name: 'NativeColorValue'}],
                      },
                    },
                  ],
                },
              },
            ],
          },
        })
      ).toBe('object: {false: [color](colors.md)}');
    });

    test('formats a union as an enum', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: 'union',
            raw: "'auto' | 'yes' | 'no'",
            elements: [{name: 'literal'}],
          },
        })
      ).toBe("enum('auto', 'yes', 'no')");
    });

    test('links a union that contains a known alias', () => {
      expect(
        formatTypeColumn({
          flowType: {
            name: 'union',
            raw: 'NativeColorValue | null',
            elements: [{name: 'NativeColorValue'}],
          },
        })
      ).toBe('[color](colors.md)');
    });

    test('maps ReactElement to element', () => {
      expect(formatTypeColumn({flowType: {name: 'ReactElement'}})).toBe(
        'element'
      );
    });

    test('falls back to the raw value as inline code', () => {
      expect(
        formatTypeColumn({flowType: {name: 'custom', raw: 'Foo<Bar>'}})
      ).toBe('`Foo<Bar>`');
    });

    test('falls back to the formatted type name', () => {
      expect(formatTypeColumn({flowType: {name: 'boolean'}})).toBe('bool');
    });

    test('returns undefined when there is no type information', () => {
      expect(formatTypeColumn({})).toBeUndefined();
      expect(formatTypeColumn({flowType: {}})).toBeUndefined();
    });
  });
});

describe('formatDefaultColumn', () => {
  test('wraps a @default annotation in inline code', () => {
    expect(formatDefaultColumn({rnTags: {default: ['false']}})).toEqual({
      Default: '`false`',
    });
  });

  test('joins several @default annotations with a rule', () => {
    expect(formatDefaultColumn({rnTags: {default: ['`false`', '0']}})).toEqual({
      Default: '`false`<hr/>`0`',
    });
  });

  test('appends platform labels declared in the annotation', () => {
    expect(
      formatDefaultColumn({rnTags: {default: ['false {@platform android}']}})
    ).toEqual({
      Default: '`false `<div class="label android">Android</div>',
    });
  });

  test('does not wrap a null default in inline code', () => {
    expect(
      formatDefaultColumn({
        rnTags: {default: ['null {@platform ios}']},
        flowType: {elements: [{name: 'ReactNode'}]},
      })
    ).toEqual({
      Default: 'null <div class="label ios">iOS</div> ',
    });
  });

  test('renders a color box for a native color default', () => {
    expect(
      formatDefaultColumn({
        rnTags: {default: ["'#333' {@platform android}"]},
        flowType: {elements: [{name: 'NativeColorValue'}]},
      })
    ).toEqual({
      Default:
        '<ins style={{background: \'#333 \'}} className="color-box" />`\'#333\' `<div class="label android">Android</div>',
    });
  });

  test('falls back to the parsed default value', () => {
    expect(formatDefaultColumn({defaultValue: {value: 'true'}})).toEqual({
      Default: '`true`',
    });
  });

  test('returns an empty string when there is no default', () => {
    expect(formatDefaultColumn({})).toBe('');
  });
});
