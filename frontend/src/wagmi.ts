import { createConfig, http } from "wagmi";
import { defineChain } from "viem";
import { injected, metaMask } from "wagmi/connectors";
const arcTestnet = defineChain({
  id: 5042002, name: "Arc Testnet", nativeCurrency: { name:"ARC", symbol:"ARC", decimals:18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
  blockExplorers: { default: { name:"ArcScan", url:"https://testnet.arcscan.app" } },
  testnet: true,
});
export const config = createConfig({
  chains: [arcTestnet],
  connectors: [injected(), metaMask()],
  transports: { [arcTestnet.id]: http() },
});