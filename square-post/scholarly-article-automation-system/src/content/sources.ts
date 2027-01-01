import type { SourceRef } from "@/db/schema";

/**
 * Only sources that were actually opened and checked while writing.
 * The `note` records what was verified in each one.
 */
export const SRC = {
  whitepaper: {
    title: "Satoshi Nakamoto, “Bitcoin: A Peer-to-Peer Electronic Cash System” (2008)",
    url: "https://bitcoin.org/en/bitcoin-paper",
    note: "Checked: the 10-minute block assumption, proof-of-work with SHA-256, the majority-of-honest-nodes condition.",
    checked: true,
  },
  ethWhatIs: {
    title: "ethereum.org — What is Ethereum? (A Complete Guide)",
    url: "https://ethereum.org/en/what-is-ethereum/",
    note: "Checked: the site's own overview of ether, smart contracts, wallets, Layer 2 and the network.",
    checked: true,
  },
  ethPos: {
    title: "ethereum.org — Proof-of-stake (PoS)",
    url: "https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/",
    note: "Checked: the page exists and documents proof-of-stake, validators and staking routes.",
    checked: true,
  },
  ethScaling: {
    title: "ethereum.org — Scaling",
    url: "https://ethereum.org/en/developers/docs/scaling/",
    note: "Checked: the documented scaling families (optimistic rollups, zero-knowledge rollups, state channels, sidechains, plasma, validium).",
    checked: true,
  },
  ethZk: {
    title: "ethereum.org — Zero-knowledge proofs",
    url: "https://ethereum.org/en/zero-knowledge-proofs/",
    note: "Checked: “A zero-knowledge proof is a way of proving the validity of a statement without revealing the statement itself,” and the prover/verifier roles.",
    checked: true,
  },
  ethStable: {
    title: "ethereum.org — Stablecoins | Digital money for everyday use",
    url: "https://ethereum.org/en/stablecoins/",
    note: "Checked: stablecoins described as tokens designed to stay at a fixed value; fiat-backed design bought 1:1 and redeemed with the issuer; also crypto-backed, metals and algorithmic designs.",
    checked: true,
  },
  ethNft: {
    title: "ethereum.org — Non-fungible tokens (NFT)",
    url: "https://ethereum.org/en/nft/",
    note: "Checked: an NFT described as a distinct token representing an item such as a ticket or collectible, with an ID and metadata; the rights that come with a token depend on what it says.",
    checked: true,
  },
  ethDao: {
    title: "ethereum.org — What is a DAO?",
    url: "https://ethereum.org/en/dao/",
    note: "Checked: DAOs described as member-owned communities without centralised leadership.",
    checked: true,
  },
  ethOracles: {
    title: "ethereum.org — Oracles",
    url: "https://ethereum.org/en/developers/docs/oracles/",
    note: "Checked: the oracles page in the developer documentation.",
    checked: true,
  },
  nistHash: {
    title: "NIST, FIPS 180-4: Secure Hash Standard (SHS)",
    url: "https://csrc.nist.gov/pubs/fips/180-4/upd1/final",
    note: "Checked: published August 2015, superseding the 2012 version; NIST noted a planned revision in March 2023.",
    checked: true,
  },
  nistPqc: {
    title: "NIST — NIST Releases First 3 Finalized Post-Quantum Encryption Standards (13 August 2024)",
    url: "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards",
    note: "Checked: three standards released 13 August 2024; four algorithms selected in 2022; CRYSTALS-Kyber renamed ML-KEM; FIPS 204 for digital signatures based on CRYSTALS-Dilithium; SPHINCS+ also selected.",
    checked: true,
  },
  nistAiRmf: {
    title: "NIST — AI Risk Management Framework",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    note: "Checked: the voluntary AI RMF 1.0 was published in early 2023, following the National AI Initiative Act of 2020.",
    checked: true,
  },
  nistQuantum: {
    title: "NIST — Quantum information science",
    url: "https://www.nist.gov/quantum-information-science",
    note: "Checked: NIST's quantum information science topic page.",
    checked: true,
  },
  ibmQuantum: {
    title: "IBM — What is quantum computing?",
    url: "https://www.ibm.com/think/topics/quantum-computing",
    note: "Checked: IBM's explainer page on quantum computing.",
    checked: true,
  },
  w3cWasm: {
    title: "W3C — WebAssembly Core Specification",
    url: "https://www.w3.org/TR/wasm-core-2/",
    note: "Checked: the WebAssembly core specification page at W3C.",
    checked: true,
  },
  mdnWasm: {
    title: "MDN Web Docs — WebAssembly",
    url: "https://developer.mozilla.org/en-US/docs/WebAssembly",
    note: "Checked: WebAssembly described as a target for languages like C/C++, C# and Rust so high-performance code can run in the browser, designed to run alongside JavaScript.",
    checked: true,
  },
  doeData: {
    title: "U.S. Department of Energy — DOE Releases New Report Evaluating Increase in Electricity Demand from Data Centers",
    url: "https://www.energy.gov/articles/doe-releases-new-report-evaluating-increase-electricity-demand-data-centers",
    note: "Checked: the release states domestic data-centre electricity usage is expected to double or triple by 2028.",
    checked: true,
  },
  invPonzi: {
    title: "U.S. SEC, Investor.gov — Ponzi Schemes",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/ponzi-schemes",
    note: "Checked: definition (paying existing investors with funds from new investors), Charles Ponzi, the 1920s 50%-in-a-few-months promise, international mail coupons, fake returns paid with new money.",
    checked: true,
  },
  invDca: {
    title: "U.S. SEC, Investor.gov — Dollar Cost Averaging",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/dollar-cost-averaging",
    note: "Checked: the glossary entry on dollar-cost averaging.",
    checked: true,
  },
  invDiversification: {
    title: "U.S. SEC, Investor.gov — Diversification",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/diversification",
    note: "Checked: the glossary entry on diversification.",
    checked: true,
  },
  finraIntraday: {
    title: "FINRA — Frequent Intraday Trading: Understanding the Basics",
    url: "https://www.finra.org/investors/investing/investment-products/stocks/day-trading",
    note: "Checked: FINRA's investor page on frequent intraday trading and margin accounts.",
    checked: true,
  },
  cftcLearn: {
    title: "U.S. CFTC — Learning Resources",
    url: "https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm",
    note: "Checked: the CFTC's investor learning resources index.",
    checked: true,
  },
  scAlerts: {
    title: "Securities Commission Malaysia — Investor Alerts",
    url: "https://www.sc.com.my/regulation/enforcement/investor-alerts",
    note: "Checked: the SC's enforcement page listing its Investor Alert List and scam warnings.",
    checked: true,
  },
  ic3: {
    title: "Internet Crime Complaint Center (IC3) — Home",
    url: "https://www.ic3.gov/",
    note: "Checked: the IC3 warning that it does not work with non-law-enforcement entities such as law firms or crypto services to recover funds — a warning used by recovery scammers.",
    checked: true,
  },
  squareSkill: {
    title: "Binance Skills Hub — square-post skill (SKILL.md and scripts/lib.mjs)",
    url: "https://raw.githubusercontent.com/binance/binance-skills-hub/main/skills/binance/square-post/SKILL.md",
    note: "Checked: the documented endpoints, image polling, contentType 2 for articles with a single cover, and the error-code list.",
    checked: true,
  },
  vercelCron: {
    title: "Vercel — Cron Jobs usage and pricing",
    url: "https://vercel.com/docs/cron-jobs/usage-and-pricing",
    note: "Checked: 100 cron jobs per project on all plans; Hobby is limited to once-per-day schedules with hour-level precision; Pro allows per-minute schedules.",
    checked: true,
  },
  invAffinity: {
    title: "U.S. SEC, Investor.gov — Glossary: Affinity Fraud",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/affinity-fraud",
    note: "Checked: the SEC investor glossary entry for the term affinity fraud. Only the term and its general sense are used.",
    checked: true,
  },
  invPyramid: {
    title: "U.S. SEC, Investor.gov — Glossary: Pyramid Scheme",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/pyramid-scheme",
    note: "Checked: the glossary entry for the term pyramid scheme. Only the term is used.",
    checked: true,
  },
  invPumpDump: {
    title: "U.S. SEC, Investor.gov — Glossary: Pump and Dump Scheme",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/pump-and-dump-scheme",
    note: "Checked: the glossary entry for the term pump and dump. Only the term is used.",
    checked: true,
  },
  invCrypto: {
    title: "U.S. SEC, Investor.gov — Glossary: Cryptocurrency",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/cryptocurrency",
    note: "Checked: the glossary entry for the term cryptocurrency. Only the term is used.",
    checked: true,
  },
  invFraud: {
    title: "U.S. SEC, Investor.gov — Glossary: Investment Fraud",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/investment-fraud",
    note: "Checked: the glossary entry for the term investment fraud. Only the term is used.",
    checked: true,
  },
  invDayTrading: {
    title: "U.S. SEC, Investor.gov — Glossary: Day Trading",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/day-trading",
    note: "Checked: the glossary entry for the term day trading. Only the term is used.",
    checked: true,
  },
  invAssetAllocation: {
    title: "U.S. SEC, Investor.gov — Glossary: Asset Allocation",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/asset-allocation",
    note: "Checked: the glossary entry for the term asset allocation. Only the term is used.",
    checked: true,
  },
  invRisk: {
    title: "U.S. SEC, Investor.gov — Glossary: Risk",
    url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/risk",
    note: "Checked: the glossary entry headed “What is Risk?”. Only the term is used.",
    checked: true,
  },
  mdnWebgpu: {
    title: "MDN Web Docs — WebGPU API",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API",
    note: "Checked: the WebGPU API reference page exists as the browser API for GPU access.",
    checked: true,
  },
  w3cWebgpu: {
    title: "W3C — WebGPU specification (Abstract)",
    url: "https://www.w3.org/TR/webgpu/",
    note: "Checked: the abstract states that WebGPU exposes an API for performing operations, such as rendering and computation, on a Graphics Processing Unit.",
    checked: true,
  },
  nistPqcPage: {
    title: "NIST CSRC — Post-Quantum Cryptography project page",
    url: "https://www.nist.gov/pqcrypto",
    note: "Checked: NIST's post-quantum cryptography project page.",
    checked: true,
  },
  ethPow: {
    title: "ethereum.org — Proof-of-work (PoW)",
    url: "https://ethereum.org/en/developers/docs/consensus-mechanisms/pow/",
    note: "Checked: the developer documentation page on proof-of-work.",
    checked: true,
  },
  ituFacts: {
    title: "ITU — Facts and Figures 2024: Internet use",
    url: "https://www.itu.int/itu-d/reports/statistics/2024/11/10/ff24-internet-use/",
    note: "Checked: the page states that 2.6 billion people, one-third of the global population, are still offline, and that internet use remains tightly linked to the level of development.",
    checked: true,
  },
} satisfies Record<string, SourceRef>;

export type SourceKey = keyof typeof SRC;

export function pickSources(keys: SourceKey[]): SourceRef[] {
  return keys.map((key) => ({ ...SRC[key] }));
}
