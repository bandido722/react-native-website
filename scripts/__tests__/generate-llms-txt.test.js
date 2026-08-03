/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  convertSidebarConfigToJson,
  extractUrlsFromSidebar,
  extractMetadataFromMarkdown,
  mapDocPath,
  generateMarkdown,
  isEntryUnavailable,
} = require('../generate-llms-txt');

const URL_PREFIX = 'https://reactnative.dev';

let tmpDir;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'llms-txt-'));
  // The transpiled sidebar is written to a fixed path and then required, so the
  // module registry has to be reset between the tests that transpile a config.
  jest.resetModules();
});

afterEach(() => {
  fs.rmSync(tmpDir, {recursive: true, force: true});
});

const writeFile = (name, content) => {
  const filePath = path.join(tmpDir, name);
  fs.writeFileSync(filePath, content);
  return filePath;
};

describe('convertSidebarConfigToJson', () => {
  test('transpiles a typescript sidebar config and returns its default export', () => {
    const filePath = writeFile(
      'sidebars.ts',
      `const sidebars: Record<string, string[]> = {docs: ['getting-started']};
       export default sidebars;`
    );

    expect(convertSidebarConfigToJson(filePath)).toEqual({
      docs: ['getting-started'],
    });
  });

  test('returns null when the config cannot be evaluated', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const filePath = writeFile('sidebars.ts', 'export default oops();');

    expect(convertSidebarConfigToJson(filePath)).toBeNull();

    console.error.mockRestore();
  });

  test('throws when the config does not exist', () => {
    expect(() =>
      convertSidebarConfigToJson(path.join(tmpDir, 'does-not-exist.ts'))
    ).toThrow(/ENOENT/);
  });
});

describe('extractUrlsFromSidebar', () => {
  test('collects urls from strings, doc items and nested categories', () => {
    const urls = extractUrlsFromSidebar(
      {
        docs: {
          Basics: [
            'getting-started',
            {type: 'doc', id: 'intro'},
            {
              type: 'category',
              label: 'Deep',
              items: ['nested', {type: 'doc', id: 'nested-doc'}],
            },
            {type: 'link', href: 'https://example.com'},
          ],
        },
      },
      '/docs'
    );

    expect(urls).toEqual([
      `${URL_PREFIX}/docs/getting-started`,
      `${URL_PREFIX}/docs/intro`,
      `${URL_PREFIX}/docs/nested`,
      `${URL_PREFIX}/docs/nested-doc`,
    ]);
  });

  test('unwraps categories declared as an object with items', () => {
    expect(
      extractUrlsFromSidebar({docs: {Basics: {items: ['a', 'b']}}}, '/docs')
    ).toEqual([`${URL_PREFIX}/docs/a`, `${URL_PREFIX}/docs/b`]);
  });

  test('rewrites the slugs that differ from the sidebar id', () => {
    expect(
      extractUrlsFromSidebar(
        {architecture: {General: ['architecture-overview']}},
        '/architecture'
      )
    ).toEqual([`${URL_PREFIX}/architecture/overview`]);
  });
});

describe('extractMetadataFromMarkdown', () => {
  test('reads the title and the slug from the frontmatter', () => {
    const filePath = writeFile(
      'fox.md',
      [
        '---',
        'id: fox',
        'title: The Fox',
        'slug: /the-fox',
        '---',
        '',
        'Hi.',
      ].join('\n')
    );

    expect(extractMetadataFromMarkdown(filePath)).toEqual({
      title: 'The Fox',
      slug: 'the-fox',
    });
  });

  test('falls back to the file name when the frontmatter has no title', () => {
    const filePath = writeFile(
      'fox.md',
      ['---', 'id: fox', '---', ''].join('\n')
    );

    expect(extractMetadataFromMarkdown(filePath)).toEqual({
      title: 'fox',
      slug: null,
    });
  });

  test('falls back to the file name when there is no frontmatter', () => {
    const filePath = writeFile('fox.md', '# Fox\n');

    expect(extractMetadataFromMarkdown(filePath)).toEqual({
      title: 'fox',
      slug: null,
    });
  });

  test('falls back to the file name when the file is missing', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(extractMetadataFromMarkdown('some/dir/fox.md')).toEqual({
      title: 'fox',
      slug: null,
    });

    console.error.mockRestore();
  });
});

describe('mapDocPath', () => {
  test('appends the markdown extension to an id', () => {
    expect(mapDocPath('intro', '/docs')).toBe('intro.md');
    expect(mapDocPath({type: 'doc', id: 'intro'}, '/docs')).toBe('intro.md');
  });

  test('maps the ids whose file name differs', () => {
    expect(mapDocPath('environment-setup', '/docs')).toBe('getting-started.md');
    expect(mapDocPath({type: 'doc', id: 'native-platform'}, '/docs')).toBe(
      'native-platforms.md'
    );
  });

  test('maps overview only for the contributing sidebar', () => {
    expect(mapDocPath('overview', '/contributing')).toBe(
      'contributing-overview.md'
    );
    expect(mapDocPath('overview', '/docs')).toBe('overview.md');
  });
});

describe('isEntryUnavailable', () => {
  test('is false when the doc path matches one of the urls', () => {
    expect(
      isEntryUnavailable([{url: `${URL_PREFIX}/docs/fox.md`}], './docs/fox.md')
    ).toBe(false);
  });

  test('is true when no url matches the doc path', () => {
    expect(isEntryUnavailable([], './docs/fox.md')).toBe(true);
    expect(
      isEntryUnavailable([{url: `${URL_PREFIX}/docs/cat.md`}], './docs/fox.md')
    ).toBe(true);
  });
});

describe('generateMarkdown', () => {
  const sidebar = {
    docs: {
      Basics: [
        'fox',
        {type: 'doc', id: 'cat'},
        {
          type: 'category',
          label: 'Animals',
          items: ['owl', {type: 'doc', id: 'bee'}],
        },
      ],
    },
  };

  test('renders a section, category and nested category headings', () => {
    const markdown = generateMarkdown(sidebar, './docs/', '/docs', []);

    expect(markdown).toContain('## Docs');
    expect(markdown).toContain('### Basics');
    expect(markdown).toContain('#### Animals');
  });

  test('renders General as the heading of an unnamed category', () => {
    expect(
      generateMarkdown({docs: {0: ['fox']}}, './docs/', '/docs', [])
    ).toContain('### General');
  });

  // A document is only listed when one of the urls ends with its doc path, so
  // the urls below are built from the doc path the generator resolves.
  test('links the documents whose url is known, using the frontmatter title', () => {
    ['fox', 'cat', 'owl', 'bee'].forEach(id =>
      writeFile(`${id}.md`, ['---', `title: The ${id}`, '---', ''].join('\n'))
    );

    const docPath = `${tmpDir}/`;
    const markdown = generateMarkdown(
      sidebar,
      docPath,
      '/docs',
      ['fox', 'cat', 'owl', 'bee'].map(id => ({
        url: `${URL_PREFIX}${docPath.substring(1)}${id}.md`,
      }))
    );

    expect(markdown).toContain(`- [The fox](${URL_PREFIX}/docs/fox)`);
    expect(markdown).toContain(`- [The cat](${URL_PREFIX}/docs/cat)`);
    expect(markdown).toContain(`- [The owl](${URL_PREFIX}/docs/owl)`);
    expect(markdown).toContain(`- [The bee](${URL_PREFIX}/docs/bee)`);
  });

  test('links to the slug of a document when it declares one', () => {
    const docPath = `${tmpDir}/`;
    writeFile(
      'fox.md',
      ['---', 'title: The fox', 'slug: /the-fox', '---', ''].join('\n')
    );

    const markdown = generateMarkdown(
      {docs: {Basics: ['fox']}},
      docPath,
      '/docs',
      [{url: `${URL_PREFIX}${docPath.substring(1)}fox.md`}]
    );

    expect(markdown).toContain(`- [The fox](${URL_PREFIX}/docs/the-fox)`);
  });

  test('lists the string entries of a category before the object ones', () => {
    const docPath = `${tmpDir}/`;
    ['fox', 'cat'].forEach(id =>
      writeFile(`${id}.md`, ['---', `title: The ${id}`, '---', ''].join('\n'))
    );

    const markdown = generateMarkdown(
      {docs: {Basics: [{type: 'doc', id: 'cat'}, 'fox']}},
      docPath,
      '/docs',
      ['fox', 'cat'].map(id => ({
        url: `${URL_PREFIX}${docPath.substring(1)}${id}.md`,
      }))
    );

    expect(markdown.indexOf('The fox')).toBeLessThan(
      markdown.indexOf('The cat')
    );
  });

  test('never leaves more than one blank line', () => {
    expect(generateMarkdown(sidebar, './docs/', '/docs', [])).not.toMatch(
      /\n{3}/
    );
  });
});
