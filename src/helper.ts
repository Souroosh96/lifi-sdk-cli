import { ChainType, getChains } from '@lifi/sdk';

async function listChains() {
  try {
    const chains = await getChains({ chainTypes: [ChainType.EVM] });
    console.log(chains);
  } catch (error) {
    console.error(error);
  }
}

listChains();
