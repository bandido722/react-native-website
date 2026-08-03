/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';
const he = require('he');
const magic = require('./magic');

// Adds multiple platform tags for prop name
function formatMultiplePlatform(platforms) {
  let platformString = '';
  platforms.forEach(platform => {
    switch (platform.trim().toLowerCase()) {
      case 'ios':
        platformString += '<div class="label ios">' + 'iOS' + '</div> ';
        break;
      case 'android':
        platformString += '<div class="label android">' + 'Android' + '</div>';
        break;
      case 'tv':
        platformString += '<div class="label tv">' + 'TV' + '</div>';
        break;
      //TODO: Add a new CSS class for VR
      case 'vr':
        platformString += '<div class="label tv">' + 'VR' + '</div>';
    }
  });
  return platformString;
}

// Wraps a string in an inline code block in a way that is safe to include in a
// table cell, by wrapping it as HTML <code> if necessary.
function stringToInlineCodeForTable(str) {
  let useHtml = /[`|]/.test(str);
  str = str.replace(/\n/g, ' ');
  if (useHtml) {
    return '<code>' + he.encode(str).replace(/\|/g, '&#124;') + '</code>';
  }
  return '`' + str + '`';
}

// Looks up the `{text, url}` documentation alias of a type name, if any.
function getTypeAlias(name) {
  if (Object.hasOwnProperty.call(magic.linkableTypeAliases, name)) {
    return magic.linkableTypeAliases[name];
  }
  return undefined;
}

// Looks up the documentation alias of the last aliased element of a flow type.
function getElementsTypeAlias(elements) {
  let alias;
  elements?.forEach(elem => {
    alias = getTypeAlias(elem.name) ?? alias;
  });
  return alias;
}

function markdownLink(text, url) {
  return `[${text}](${url})`;
}

// Renders an aliased type as a Markdown link, falling back to `fallbackText`
// when the type has no alias.
function formatTypeAlias(alias, fallbackText) {
  const text = alias?.text ?? fallbackText;
  return alias?.url ? markdownLink(text, alias.url) : text;
}

// Renders a type name as a Markdown link when it is aliased, `undefined`
// otherwise, so callers can keep their own formatting for unaliased types.
function maybeLinkifyAliasName(name) {
  const alias = getTypeAlias(name);
  return alias?.url ? markdownLink(alias.text, alias.url) : undefined;
}

function maybeLinkifyType(flowType) {
  return formatTypeAlias(
    getElementsTypeAlias(flowType.elements),
    stringToInlineCodeForTable(flowType.raw || formatType(flowType.name))
  );
}

function formatType(name) {
  if (name.toLowerCase() === 'boolean') return 'bool';
  if (name.toLowerCase() === 'stringish') return 'string';
  if (name === '$ReadOnlyArray') return 'array';
  return name;
}

function maybeLinkifyTypeName(name) {
  return formatTypeAlias(getTypeAlias(name), stringToInlineCodeForTable(name));
}

const PLATFORM_TAG = /{@platform ([a-z ,]*)}/;

// Splits a `{@platform ios, android}` pragma out of a docblock string.
function extractPlatformTag(text) {
  const match = text.match(PLATFORM_TAG);
  if (!match) {
    return {text, platforms: []};
  }
  return {
    text: text.replace(new RegExp(PLATFORM_TAG, 'g'), ''),
    platforms: match[1].split(','),
  };
}

// Renders the platform labels of a `{@platform}` pragma, together with the
// string it was extracted from.
function extractPlatformLabels(text) {
  const {text: rest, platforms} = extractPlatformTag(text);
  return {text: rest, labels: formatMultiplePlatform(platforms)};
}

// Removes one level of the indentation the comment parser leaves behind.
function dedentLines(text, spaces = 2) {
  return text
    .split('\n')
    .map(line => line.replace(' '.repeat(spaces), ''))
    .join('\n');
}

function titleToId(title) {
  return title.toLowerCase().replace(/[^a-z]+/g, '-');
}

module.exports = {
  dedentLines,
  extractPlatformLabels,
  extractPlatformTag,
  formatMultiplePlatform,
  getElementsTypeAlias,
  getTypeAlias,
  markdownLink,
  maybeLinkifyAliasName,
  maybeLinkifyType,
  maybeLinkifyTypeName,
  formatType,
  stringToInlineCodeForTable,
  titleToId,
};
