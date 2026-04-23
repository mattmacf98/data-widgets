import { createViamClient, type ViamClient } from '@viamrobotics/sdk';

import { browser } from '$app/environment';

let sdkClientEventually: Promise<ViamClient> | undefined;

export const getSDKClient = async (): Promise<ViamClient> => {
  if (!browser) {
    throw new Error('getSDKClient called from a non-browser context');
  }

  if (!sdkClientEventually) {
    sdkClientEventually = createViamClient({
      serviceHost: "https://app.viam.com",
      credentials: {
        type: 'api-key',
        authEntity: "700cf4ae-4320-4913-8a2a-1988e26d4c2a",
        payload: "tti81kedkrgga0z60kttw29y1io6dzxv",
      },
    });

  }

  return sdkClientEventually;
};
