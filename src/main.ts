import 'dotenv/config'
import { createConfig, getRoutes } from '@lifi/sdk'
import { createInterface } from 'readline/promises'
import { stdin as input, stdout as output } from 'process'

// ==============================
// Known chains
// ==============================
const CHAINS: Record<string, number> = {
  linea: 59144,
  base: 8453,
  ethereum: 1,
  arbitrum: 42161,
  op_mainnet: 10,
  zksync_era: 324,
}

const ETH = '0x0000000000000000000000000000000000000000'

// ==============================
// LI.FI config
// ==============================
createConfig({
  integrator: 'lifi_sdk_cli',
})

// ==============================
// Helpers
// ==============================
function ethToWei(amount: string): string {
  return BigInt(Math.floor(Number(amount) * 1e18)).toString()
}

function weiToEth(amount: string): string {
  return (Number(amount) / 1e18).toFixed(6)
}

// ==============================
// CLI logic
// ==============================
async function runQuoteCLI() {
  const rl = createInterface({ input, output })

  try {
    console.log('\n🔁 LI.FI Cross-Chain Quote CLI\n')

    const fromChainKey = (await rl.question(
      `From chain (${Object.keys(CHAINS).join(', ')}): `
    )).toLowerCase()

    const toChainKey = (await rl.question(
      `To chain (${Object.keys(CHAINS).join(', ')}): `
    )).toLowerCase()

    const amountEth = await rl.question('Amount (ETH): ')

    if (!CHAINS[fromChainKey] || !CHAINS[toChainKey]) {
      throw new Error('Unsupported chain selected')
    }

    const numberOfTopRoutes = await rl.question('Number of top routes to display (default 3): ')

    const fromChainId = CHAINS[fromChainKey]
    const toChainId = CHAINS[toChainKey]
    const fromAmount = ethToWei(amountEth)

    console.log('\n📡 Requesting quote...\n')

    const result = await getRoutes({
      fromChainId,
      toChainId,
      fromTokenAddress: ETH,
      toTokenAddress: ETH,
      fromAmount,
    })

    if (!result.routes.length) {
      console.log('❌ No routes found')
      return
    }

    const topRoutes = result.routes.slice(0, numberOfTopRoutes ? Number(numberOfTopRoutes) : 3)

    console.log(`🏆 Top ${topRoutes.length} Routes Found\n`)

    topRoutes.forEach((route, index) => {
      const step = route.steps[0]

      console.log(`Route #${index + 1}`)
      console.log(`Bridge        : ${step?.toolDetails.name ?? 'Unknown'}`)
      console.log(`From → To     : ${fromChainKey} → ${toChainKey}`)
      console.log(`Input Amount : ${amountEth} ETH`)
      console.log(`Output Amount: ${weiToEth(route.toAmount)} ETH`)
      console.log(`Gas Cost     : ~$${route.gasCostUSD}`)
      console.log(`Steps        : ${route.steps.length}`)
      console.log(`Route ID     : ${route.id}`)
      console.log('-----------------------------------')
    })
  } catch (err) {
    if (err instanceof Error) {
      console.error('❌ Error:', err.message)
    } else {
      console.error('❌ Unknown error:', err)
    }
  } finally {
    rl.close()
  }
}

runQuoteCLI()
