import { createViamClient, type ViamClient } from '@viamrobotics/sdk';

import { browser } from '$app/environment';
import type { Credentials } from '@viamrobotics/sdk';

let sdkClientEventually: Promise<ViamClient> | undefined;

export const getSDKClient = async (credentials: Credentials): Promise<ViamClient> => {
  if (!browser) {
    throw new Error('getSDKClient called from a non-browser context');
  }

  if (!sdkClientEventually) {
    sdkClientEventually = createViamClient({
      serviceHost: "https://app.viam.com",
      credentials: credentials,
    });

  }

  return sdkClientEventually;
};
