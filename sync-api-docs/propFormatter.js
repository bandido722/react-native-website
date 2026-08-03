/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {typeOf} = require('tokenize-comment/lib/utils');
const {
  extractPlatformTag,
  formatMultiplePlatform,
  getElementsTypeAlias,
  getTypeAlias,
  markdownLink,
  maybeLinkifyAliasName,
  stringToInlineCodeForTable,
  formatType,
} = require('./utils');

function formatTypeColumn(prop) {
  // Checks for @type pragma comment
  if (prop.rnTags && prop.rnTags.type) {
    let tableRows = '';
    const typeTags = prop.rnTags.type;

    typeTags.forEach(tag => {
      // Checks for @platform pragma in @type string
      const {text: type, platforms} = extractPlatformTag(tag);
      if (platforms.length) {
        tag =
          (maybeLinkifyAliasName(type) ?? type) +
          formatMultiplePlatform(platforms);
      } else if (tag.match(/, /)) {
        // Multiple comma separated types in a single line
        tag = tag
          .split(', ')
          .map(item => maybeLinkifyAliasName(item) ?? item)
          .join(', ');
      } else {
        // If there is no comma separated types in rnTags
        tag = maybeLinkifyAliasName(tag) ?? tag;
      }
      tableRows = tableRows + tag + '<hr/>';
    });
    tableRows = tableRows.replace(/<hr\/>$/, '');
    return tableRows;
  }

  // To extract type from prop flowType
  else if (prop.flowType && Object.keys(prop.flowType).length >= 1) {
    let alias;

    // Handles flowtype name for signatures
    if (prop.flowType.name === 'signature') {
      // Handles flowtype for function signature
      if (prop.flowType.type === 'function') {
        // Extracts EventType from the raw value
        const isMatch = prop.flowType.raw.match(/: [a-zA-Z]*/);
        if (isMatch) {
          // Formats EventType
          const eventType = isMatch[0].slice(2);
          // Checks for aliases in magic and generates md url
          const link = maybeLinkifyAliasName(eventType);
          if (link) {
            return `${prop.flowType.type}(${link})`;
          }
          // TODO: Handling unknown function params
          return `${prop.flowType.type}`;
        } else {
          return prop.flowType.type;
        }
      } else if (prop.flowType.type === 'object') {
        return prop.flowType.type;
      }
    } else if (prop.flowType.name.includes('$ReadOnlyArray')) {
      alias = getElementsTypeAlias(prop.flowType.elements[0]?.elements);
      if (alias?.url) return `array of ${markdownLink(alias.text, alias.url)}`;
      else if (prop?.flowType?.elements[0].name === 'union') {
        const unionTypes = prop?.flowType?.elements[0]?.elements.reduce(
          (acc, curr) => {
            acc.push(curr.value);
            return acc;
          },
          []
        );
        return `array of enum(${unionTypes.join(', ')})`;
      } else if (prop?.flowType?.elements[0]?.name) {
        const typeName = prop.flowType.elements[0].name;
        //array of number
        if (typeName === 'number') return `array of ${typeName}`;
        const link = maybeLinkifyAliasName(typeName);
        //default array for all other types
        if (link) return `array of ${link}`;
        else return 'array';
      }
    } else if (prop.flowType.name === '$ReadOnly') {
      // Special Case: switch#trackcolor
      let markdown = '';
      if (prop.flowType.elements[0]?.type === 'object') {
        prop?.flowType?.elements[0]?.signature?.properties.forEach(
          ({key, value}) => {
            value?.elements?.forEach(elem => {
              const elemAlias = getTypeAlias(elem.name);
              if (elemAlias) {
                alias = elemAlias;
                markdown +=
                  `${key}: ${markdownLink(alias.text, alias.url)}` + ', ';
              }
            });
            if (!alias?.url) markdown += `${key}: ${value.name}` + ', ';
          }
        );
        if (markdown.match(/, $/)) markdown = markdown.replace(/, $/, '');
        return `${prop.flowType.elements[0]?.type}: {${markdown}}`;
      }
    } else if (prop.flowType.name === 'union') {
      let unionTypes = prop.flowType.raw.split('|');

      // Trim whitespaces and remove any leftover `|` (to avoid table split)
      unionTypes = unionTypes
        .map(elem => {
          return elem.trim().replace(/|/g, '');
        })
        .filter(item => {
          if (item) return item;
        });

      // Get text and url from magic aliases
      alias = getElementsTypeAlias(prop.flowType.elements);

      if (alias?.url) return markdownLink(alias.text, alias.url);

      return `enum(${unionTypes.join(', ')})`;
    } else if (prop.flowType.name === 'ReactElement') {
      return 'element';
    } else {
      // Get text and url from magic aliases
      alias = getElementsTypeAlias(prop.flowType.elements);
    }

    // If no alias is found, get raw values as text
    const text =
      alias?.text ??
      ((prop.flowType.raw && stringToInlineCodeForTable(prop.flowType.raw)) ||
        formatType(prop.flowType.name));

    // If URL is found, return text and link in markdown format
    if (alias?.url) {
      return markdownLink(text, alias.url);
    }

    return text;
  }
}

// Adds proper markdown formatting to component's default value.
function formatDefaultColumn(prop) {
  if (prop?.rnTags?.default) {
    // Parse from @default annotation
    let tableRows = '';
    prop.rnTags.default.forEach(tag => {
      const {text: defaultValue, platforms} = extractPlatformTag(tag);

      if (platforms.length) {
        tag = defaultValue;

        // Checks component for NativeColorValue in default
        let colorBlock = '';
        prop?.flowType?.elements.some(elem => {
          if (elem.name === 'NativeColorValue' && !tag.includes('null')) {
            colorBlock = `<ins style={{background: '${tag.replace(
              /'/g,
              ''
            )}'}} className="color-box" />`;
            return true;
          }
        });

        tag =
          colorBlock +
          (!tag.includes('null') ? '`' + tag + '`' : tag) +
          formatMultiplePlatform(platforms);
      } else if (!tag.includes('`')) {
        tag = '`' + tag + '`';
      }
      tableRows = tableRows + tag + '<hr/>';
    });
    tableRows = tableRows.replace(/<hr\/>$/, '');
    return {Default: tableRows};
  } else {
    // Parse defaultValue if @default annotation not provided
    return prop?.defaultValue?.value
      ? {Default: stringToInlineCodeForTable(prop?.defaultValue?.value)}
      : '';
  }
}

module.exports = {
  formatTypeColumn,
  formatDefaultColumn,
};
