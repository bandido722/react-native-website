/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {typeOf} = require('tokenize-comment/lib/utils');
const {extractPlatformLabels, maybeLinkifyAliasName} = require('./utils');

function formatMethodType(param) {
  if (param?.type?.name === 'union') {
    if (param?.type?.alias) {
      return maybeLinkifyAliasName(param.type.alias) ?? param.type.alias;
    }
    return param.type.name;
  } else {
    if (param?.type?.type) return param.type.type;
    else return param.type.name;
  }
}

function formatMethodName(param) {
  if (param.description) {
    const {labels} = extractPlatformLabels(param.description);
    return param.name + labels;
  }
  return param.name;
}

function formatMethodDescription(param) {
  // Drops the `{@platform}` pragma, which is rendered next to the name instead
  return extractPlatformLabels(param.description).text;
}

module.exports = {
  formatMethodType,
  formatMethodName,
  formatMethodDescription,
};
