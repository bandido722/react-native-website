/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

type BlogSidebarItem = {permalink: string};

// The blog permalinks are of the shape `/blog/<year>/<month>/<day>/<slug>`
function getPostYear(item: BlogSidebarItem): string {
  return item.permalink.split('/')[2];
}

// Pairs every sidebar item with the year to display above it, which is only set
// for the first post of each year.
export function groupItemsByYear<Item extends BlogSidebarItem>(
  items: Item[]
): {item: Item; year: string | null}[] {
  let previousYear: string | null = null;
  return items.map(item => {
    const postYear = getPostYear(item);
    const year = previousYear === postYear ? null : postYear;
    previousYear = postYear;
    return {item, year};
  });
}
