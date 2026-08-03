/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

jest.mock('https');

const https = require('https');
const {checkUrl, processUrls} = require('../generate-llms-txt');

// Minimal stand-in for a `https.ClientRequest`, driven by the behaviour the
// request is expected to have: a response, an error or a timeout.
const mockRequest = behaviour => {
  https.request.mockImplementation((options, onResponse) => {
    const listeners = {};
    return {
      on: (event, listener) => {
        listeners[event] = listener;
      },
      end: () => {
        if (behaviour.statusCode) {
          onResponse({statusCode: behaviour.statusCode});
        } else if (behaviour.error) {
          listeners.error(new Error(behaviour.error));
        } else {
          listeners.timeout();
        }
      },
      destroy: jest.fn(),
    };
  });
};

beforeEach(() => {
  https.request.mockReset();
});

describe('checkUrl', () => {
  test('sends a HEAD request to the host and path of the url', async () => {
    mockRequest({statusCode: 200});

    await expect(checkUrl('https://reactnative.dev/docs/fox')).resolves.toEqual(
      {
        url: 'https://reactnative.dev/docs/fox',
        status: 200,
        is404: false,
      }
    );
    expect(https.request).toHaveBeenCalledWith(
      {
        hostname: 'reactnative.dev',
        path: '/docs/fox',
        method: 'HEAD',
        timeout: 5000,
      },
      expect.any(Function)
    );
  });

  test('flags a 404 response', async () => {
    mockRequest({statusCode: 404});

    await expect(
      checkUrl('https://reactnative.dev/docs/fox')
    ).resolves.toMatchObject({status: 404, is404: true});
  });

  test('resolves with the error message when the request fails', async () => {
    mockRequest({error: 'getaddrinfo ENOTFOUND'});

    await expect(checkUrl('https://reactnative.dev/docs/fox')).resolves.toEqual(
      {
        url: 'https://reactnative.dev/docs/fox',
        status: 'Error',
        is404: false,
        error: 'getaddrinfo ENOTFOUND',
      }
    );
  });

  test('resolves with a timeout status when the request times out', async () => {
    mockRequest({timeout: true});

    await expect(
      checkUrl('https://reactnative.dev/docs/fox')
    ).resolves.toMatchObject({status: 'Timeout', is404: false});
  });
});

describe('processUrls', () => {
  test('reports the urls that are not reachable', async () => {
    mockRequest({statusCode: 404});

    await expect(
      processUrls(['https://reactnative.dev/docs/fox'])
    ).resolves.toEqual({
      totalUrls: 1,
      unavailableUrls: [
        {url: 'https://reactnative.dev/docs/fox', status: 404, error: null},
      ],
    });
  });

  test('reports no unavailable url when every request succeeds', async () => {
    mockRequest({statusCode: 200});

    await expect(
      processUrls([
        'https://reactnative.dev/docs/fox',
        'https://reactnative.dev/docs/cat',
      ])
    ).resolves.toEqual({totalUrls: 2, unavailableUrls: []});
  });
});
