// The 10 ready-to-post educational articles for Binance Square.
// Each article is published as a Square article (contentType=2) with a 5:2 cover image.
// Keep copy factual and educational: no price predictions, no financial advice,
// no guaranteed returns. Bodies stay well under the Square content length limit.

export const articles = [
  {
    id: 1,
    cover: "01",
    topic: "Blockchain Basics",
    title: "What Is a Blockchain? The Distributed Ledger Behind Crypto",
    body: `A blockchain is a shared, append-only record of transactions maintained by thousands of computers around the world. Instead of one company keeping the only copy of the ledger, every node in the network holds a copy and agrees on new entries through a consensus process.

Transactions are grouped into blocks. Each block contains a cryptographic hash of the previous block, linking them into a chain. Changing an old block would change its hash and break every link after it, so tampering with history becomes immediately obvious to the whole network.

Bitcoin's blockchain has run continuously since January 2009, when the first block — the genesis block — was created. Since then the chain has grown block by block with no central operator, letting strangers transact without trusting a single intermediary.

The key idea: a blockchain replaces trust in one institution with verification by the network. Anyone can download the history, check the hashes, and confirm the records match.

#Blockchain #Crypto #Web3`,
  },
  {
    id: 2,
    cover: "02",
    topic: "Wallets & Security",
    title: "Private Keys and Seed Phrases: How Crypto Wallets Work",
    body: `A crypto wallet does not store your coins — it stores the keys that prove ownership. A private key is a secret number. From it, a public key is derived, and from that, a wallet address that you share to receive funds. Anyone who knows the private key can move the funds, which is why it must never be shared.

Most modern wallets are generated from a seed phrase: a list of 12 or 24 ordinary words defined by the BIP39 standard. The seed phrase is the master key — it can recreate every address and balance in the wallet. Write it down offline, store it somewhere safe, and never type it into a website, app, or form, no matter how official it looks.

If you lose the seed phrase and have no backup, the funds are gone permanently. There is no password reset for a self-custodied wallet. Hardware wallets reduce the risk by keeping keys offline and signing transactions on the device itself.

Rule of thumb: your seed phrase is your money. Treat it like cash — never photograph it, never upload it, never share it.

#Wallet #Security #Crypto`,
  },
  {
    id: 3,
    cover: "03",
    topic: "Stablecoins",
    title: "Stablecoins Explained: USDT, USDC, and the Dollar Peg",
    body: `A stablecoin is a crypto token designed to hold a steady value, usually pegged 1:1 to the US dollar. The two largest are USDT (Tether, launched 2014) and USDC (Circle, launched 2018). Together they account for the vast majority of stablecoin supply.

The peg works because issuers hold reserves — cash, bank deposits, and short-term US Treasury bills — and allow holders to redeem tokens for dollars. Arbitrage keeps the market price near $1: if USDT trades below $1, traders buy it cheap and redeem it for a full dollar.

Stablecoins are widely used for payments, remittances, and as trading pairs on exchanges because they move like crypto but settle like dollars. They are not bank deposits, though: they are not covered by FDIC insurance, and their safety depends on the quality and transparency of the reserves behind them.

Before holding a stablecoin, check who issues it, what backs it, and how often reserves are audited. A peg is a promise — the reserves are what make the promise credible.

#Stablecoin #USDT #USDC`,
  },
  {
    id: 4,
    cover: "04",
    topic: "Exchanges",
    title: "How Centralized Exchanges Work: Order Books and Matching Engines",
    body: `A centralized exchange (CEX) is a company that holds customers' crypto and runs the marketplace where orders meet. When you place a buy order, it enters the order book — a live list of bids and asks. A matching engine pairs your order with an opposite one at the best available price.

Exchanges typically charge two kinds of fees: maker fees for adding liquidity to the book, and taker fees for removing it. Spot trading means you buy or sell the actual asset; margin and derivatives let you borrow or use leverage, which multiplies both gains and losses.

The trade-off of a CEX is custody. Your coins sit in the exchange's wallets, so you are exposed to the company's security and honesty. History shows why this matters: Mt. Gox collapsed in 2014 and FTX in 2022, and customers lost access to funds in both cases.

That is why many users pair exchanges with self-custody wallets, and why proof-of-reserves reports — cryptographic evidence of what an exchange actually holds — have become an industry standard.

#Exchange #Trading #Crypto`,
  },
  {
    id: 5,
    cover: "05",
    topic: "Bitcoin",
    title: "Bitcoin Mining and Proof of Work, Explained Simply",
    body: `Bitcoin has no central operator, so the network needs a way for strangers to agree on which transactions are valid. It uses proof of work: miners around the world compete to solve a cryptographic puzzle.

Each miner bundles pending transactions into a block, then repeatedly hashes the block header with SHA-256, changing a small number each time, until the resulting hash meets a target difficulty. The first miner to find a valid hash broadcasts the block, and the network accepts it. That miner earns the block reward plus transaction fees.

The difficulty target adjusts every 2,016 blocks — roughly every two weeks — so blocks arrive about every 10 minutes no matter how many miners join or leave. Currently the block reward is 3.125 BTC, set by the April 2024 halving.

Mining is expensive by design: the energy cost is what makes rewriting history impractical. An attacker would need to out-compute the entire honest network, which is why Bitcoin's security grows with its hashrate.

#Bitcoin #Mining #BTC`,
  },
  {
    id: 6,
    cover: "06",
    topic: "Bitcoin",
    title: "The Bitcoin Halving and the 21 Million Cap",
    body: `Bitcoin's supply is fixed by code, not by committee. There will never be more than 21 million BTC. New coins are created only as mining rewards, and that reward is cut in half every 210,000 blocks — an event called the halving, which happens roughly every four years.

The reward started at 50 BTC per block in 2009. It dropped to 25 in 2012, 12.5 in 2016, 6.25 in 2020, and 3.125 in April 2024 at block 840,000. At this rate, about 99% of all bitcoin will be mined by the mid-2030s, and the final coins will be issued around the year 2140.

This predictable issuance is the opposite of fiat money, where central banks can expand supply. With Bitcoin, the schedule is public, enforced by every node, and cannot be changed without breaking consensus.

Whether scarcity makes bitcoin valuable is a separate question — but the cap itself is a fact of the protocol: 21 million, hard-coded since day one.

#Bitcoin #Halving #BTC`,
  },
  {
    id: 7,
    cover: "07",
    topic: "Ethereum",
    title: "Smart Contracts and Ethereum: Programmable Money",
    body: `Bitcoin can transfer value. Ethereum, launched in July 2015, added a general-purpose computer to the blockchain: the Ethereum Virtual Machine (EVM). Programs deployed on it — smart contracts — can hold funds and enforce rules without any company in the middle.

A smart contract is code that runs identically on thousands of nodes. Once deployed, it cannot be quietly changed or stopped. This made possible decentralized exchanges, lending markets, stablecoins, and NFTs — entire financial systems built from composable contracts.

Every action costs gas, paid in ETH, which compensates validators for computation and secures the network against spam. In September 2022, Ethereum switched from proof of work to proof of stake in an upgrade known as The Merge. Validators now lock up ETH to propose and attest blocks, which arrive about every 12 seconds.

The lesson: smart contracts turn blockchains from ledgers into platforms — but code that holds money must be audited, because bugs in immutable code are expensive to fix.

#Ethereum #ETH #SmartContracts`,
  },
  {
    id: 8,
    cover: "08",
    topic: "Scaling",
    title: "Layer 2 Networks: Faster, Cheaper Crypto Transactions",
    body: `When a blockchain gets busy, fees rise and transactions slow down. Layer 2 networks solve this by moving execution off the main chain (Layer 1) while still anchoring security to it.

The most common design is the rollup. Transactions are bundled and processed off-chain, then a compact proof or summary is posted to Layer 1. Optimistic rollups — like Optimism and Arbitrum — assume transactions are valid and allow a challenge window of about seven days. Zero-knowledge rollups — like zkSync and Starknet — post cryptographic proofs that can be verified instantly.

Bitcoin has its own Layer 2: the Lightning Network, which opens payment channels between users so they can transact instantly with minimal fees, settling to the main chain only when channels close.

The trade-off is complexity. Layer 2s inherit most of Layer 1's security, but each design makes different assumptions about validators, bridges, and withdrawal times. Always check how a network secures its funds before trusting it.

#Layer2 #Ethereum #Scaling`,
  },
  {
    id: 9,
    cover: "09",
    topic: "Tools & Security",
    title: "How to Verify a Crypto Transaction on a Block Explorer",
    body: `A block explorer is a public search engine for blockchain data. Sites like Etherscan, Blockchair, and mempool.space let you look up any transaction, address, or block — no account needed.

To verify a payment, paste the transaction hash (txid) into the explorer. You will see the sender, recipient, amount, fee, timestamp, and confirmation count. A transaction with zero confirmations sits in the mempool, waiting to be included in a block. Once mined, each new block on top adds one confirmation.

Conventions vary by chain. For Bitcoin, six confirmations — about an hour — is the traditional standard for large payments. On Ethereum, blocks arrive every 12 seconds and finality takes about two epochs, roughly 13 minutes, after which the transaction cannot be reversed.

Always verify on the explorer before treating a payment as complete. A screenshot of a "sent" screen proves nothing; the blockchain record proves everything.

#Blockchain #Security #Crypto`,
  },
  {
    id: 10,
    cover: "10",
    topic: "Security",
    title: "Crypto Security Essentials: Spotting Phishing and Scams",
    body: `Most crypto losses do not come from broken cryptography — they come from tricking people. Phishing is the main weapon: fake websites, emails, and direct messages that imitate real exchanges, wallets, or support teams and ask you to connect your wallet or enter your seed phrase.

Defend yourself with a few habits. Check URLs character by character — scammers register lookalike domains. Never enter a seed phrase anywhere; no legitimate service will ever ask for it. Use an authenticator app for two-factor authentication instead of SMS. And beware clipboard hijackers, malware that swaps the address you pasted with the attacker's.

Red flags are consistent across scams: urgency ("act now"), guaranteed returns, unsolicited messages from "support", and requests to move funds to "verify" your account. If someone pressures you, slow down — that pressure is the tell.

The old saying still holds: not your keys, not your coins. Keep your keys offline, verify everything, and assume any unsolicited message is a scam until proven otherwise.

#Security #Scam #Crypto`,
  },
];

export function getArticleById(id) {
  return articles.find((a) => a.id === Number(id)) || null;
}
