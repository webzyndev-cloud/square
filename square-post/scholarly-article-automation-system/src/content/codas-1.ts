/**
 * Closing paragraphs ("codas") for articles whose first draft fell under the
 * 400-word floor. They are appended to the body by src/content/index.ts.
 */
export const CODAS_1: Record<string, string> = {
  "what-a-node-repeats":
    "There is a modest test for any claim about decentralisation: how many copies exist, and who is allowed to read them? Counting copies is a dull exercise that answers a question marketing language cannot, because a single verbatim record held by one operator is a database, while the same record held by strangers is something else entirely.",
  "a-signature-not-a-password":
    "One last consequence deserves stating plainly. Because a signature proves an act rather than a password, the meaningful question about a breach is not whether a database was copied, but whether a device was compromised at the moment of signing. That distinction changes how a person should treat unfamiliar links, requests for seed phrases and any device on which a key is stored.",
  "confirmations-what-a-number-of-blocks-means":
    "It is worth adding that a confirmation is a statement about ordering, not about correctness. A perfectly valid payment can still have been made to the wrong address or for the wrong reason. The chain confirms sequence and value transfer; it has no opinion about whether the payer intended what happened, and it never will.",
  "the-whitepaper-nobody-finished":
    "There is a practical benefit to this habit that extends beyond crypto. Documents written before a thing was fashionable tend to be less rhetorical, because their authors had to persuade rather than reassure. Reading them is a way of hearing the argument before it was adopted as an identity.",
  "three-standards-one-idea":
    "A final nuance concerns metadata. Because some standards separate the token from the information describing it, the description often lives somewhere else entirely, published as a file addressed by a link. The interface can be permanent while the description is not, which is a useful reminder that a standard specifies form and rarely guarantees content.",
  "volatility-is-a-description":
    "One consequence of this view is practical and slightly freeing. If volatility is a measurement of a window rather than a property of an asset, then matching a holding to a horizon is a decision that precedes the market and does not depend on it. That decision can be reviewed calmly, long before the next noisy week arrives.",
  "difficulty-the-thermostat":
    "There is a wider lesson about automatic feedback worth carrying beyond this subject. A rule that measures an outcome and adjusts a parameter is a way of delegating judgement to a mechanism that cannot be persuaded, flattered or lobbied, and it works best when the thing being measured is genuinely scarce, cheap to observe and hard to fake.",
  "who-holds-the-key-while-you-sleep":
    "A useful exercise is to write the answer down rather than feel it. Name the custodian, list what would happen if that party failed, then list what would happen if you forgot your own secret. Whichever risk you can actually manage is the one to take on, and knowing which that is may be the most valuable piece of homework available.",
  "two-ledgers-and-a-bridge":
    "The practical question to carry away is where custody sits during the crossing. At any moment, the original asset is locked or destroyed somewhere and a claim exists elsewhere, and the identity of the keeper in between is the only thing standing between a transfer and a very confident mistake.",
  "what-a-smart-contract-cannot-know":
    "A well-documented design answers this with redundancy and transparency: several independent sources, a published method for combining them, and a visible record of what was reported and when. The reader does not need to understand the mathematics to judge whether the reporting structure looks like a single point of failure.",
  "the-cost-of-a-second-opinion":
    "One comfort is worth adding. The rungs do not need to be climbed alone. Reading a document with another person, and disagreeing about what it says, is a far better use of an afternoon than either of you arriving at certainty separately, because a shared disagreement establishes where the uncertainty actually lives. That is also the cheapest form of peer review available to anyone.",
  "custody-options-compared":
    "One further axis could be added, though it complicates the picture: who you can complain to. A regulated institution has a complaints process with a paper trail. A self-custody tool has a bug tracker. Neither is a substitute for a plan, and both are worth knowing about before the plan is needed rather than after.",
  "charts-are-mirrors":
    "One refinement closes the argument. Patterns drawn on a chart are drawn by consensus: conventions shared by practitioners, which is why they can be referenced at all. That makes them a form of language, and like all language they are better at organising a conversation about the past than at predicting a reply from the world.",
  "what-the-whitepaper-assumed":
    "Notice, finally, what the storage calculation reveals about the author's method. Every number in it is either given or computable from something given, so a reader can redo it in a few minutes. That reproducibility is the practical value of a primary source: it allows verification by anyone with patience, regardless of their possible views about the currency.",
  "fraud-wears-familiar-clothes":
    "One practical addendum: the request for documents is easiest when it is habitual rather than targeted. A community that always asks for the written terms, for every proposal, does not single out any member for suspicion. It simply makes verification an ordinary part of belonging.",
  "anatomy-of-a-ponzi-scheme":
    "One final observation belongs in the record. The SEC's description mentions that fake returns were paid to earlier investors, which is the detail that transforms a promise into a schedule. A promise is merely a claim; a payment is a claim with a ceremony attached, and the ceremony is what recruits the next participant.",
  "guaranteed-returns-and-other-ghost-stories":
    "So the question worth memorising is not whether something sounds too good. It is a two-part query that works on any product: what return is promised, and what risk somebody is absorbing in order to promise it? A silence on either point is the most useful information the conversation will produce.",
  "the-recovery-that-never-comes":
    "One addition for anyone helping a friend: the most valuable sentence is not an argument but a rule. Nothing further is paid to anybody, in any form, until an official process has been started by the victim directly through a channel they found themselves. That rule survives exhaustion, which makes it a better safeguard than any amount of scepticism.",
  "how-a-ponzi-holds-its-shape":
    "A last point about terminology. Because the loop is mechanical, the vocabulary is not a matter of opinion. A scheme that pays existing participants from new arrivals is a Ponzi scheme whether or not the word is used in its marketing, and the definition is available in a public glossary that anyone can read in under a minute.",
  "pump-and-dump-a-named-pattern":
    "For completeness, the glossary also contains a cryptocurrency entry, which serves a similar purpose: it establishes that the vocabulary of investor protection applies to the newer asset class rather than being suspended while the technology is novel. The glossary lists terms; readers supply the recognition.",
  "urgency-is-the-product":
    "A last practical note. The waiting period also has a social function. A person who says, politely and without apology, that they will decide tomorrow has just told the seller something useful and themselves something more useful: that a decision this quick was never about the offer.",
  "six-questions-before-you-send-money":
    "Two additions are worth keeping on the same list. First, delays in withdrawals are information, not inconveniences. Second, receipt of a payment is not independent confirmation of anything, because another participant's money is precisely what a scheme prefers. The list is complete when it can be answered in writing.",
  "the-arithmetic-of-sympathy":
    "There is a practical corollary for anyone who organises giving as well as for those who do it. Publicising the destination of funds — the accounts, the recipient, the amount — protects the sympathy of the contributors as much as the funds themselves, because it keeps the authentic act from being confused with the imitation.",
  "the-second-mistake":
    "One refinement makes the rule easier to keep. Write the maximum daily loss and the maximum monthly loss somewhere visible, and decide in advance what happens when either is reached. A limit that has already been decided is a policy. A limit decided in the moment is only a hope with a number attached.",
  "careful-is-not-cynical":
    "For completeness: care includes a second direction that is often forgotten. A person who checks can discover that a warning was premature, that the unfamiliar name is licensed, or that the new payment rail really does settle what it claims. The posture is not a wall; it is a door with a better lock on it.",
  "pyramid-and-ponzi-two-engines":
    "One further diagnostic deserves a place beside the diagram. Count what participants are rewarded for. If activity is rewarded and the activity is building or selling to customers, revenue exists. If the rewarded activity is signing up others, the flow of money has been identified, and no amount of product imagery changes where it goes. The diagram will be revised by the money rather than by the branding.",
  "the-cost-of-being-first":
    "There is a practical exercise that captures the idea. Before acting on any claim of early advantage, write down in one sentence what would have to be true for it to matter. If the sentence cannot be written without appealing to other people's future enthusiasm, the advantage is not early. It is borrowed.",
  "where-to-check-registers-and-alert-lists":
    "A closing caution about lists: the absence of a name tells you almost nothing. Regulators can only flag what they know, and new schemes appear faster than any register can be updated. The lists are a way of finding out that a flag exists, not a substitute for the small questions a person can ask in five minutes.",
  "the-kindness-of-strangers-priced":
    "One addition may help those who feel foolish afterwards. No amount of intelligence is a defence here, because the mechanism addresses a social instinct rather than an analytic one. What works is a rule fixed in advance: money does not move on the strength of a relationship that began online, whatever its warmth or duration.",
  "numbers-that-feel-like-proof":
    "A useful final test is arithmetic in the reader's own hands. Convert any percentage gain over a stated period into a doubling time and compare it with the returns available from ordinary, boringly describable assets. If the comparison requires an explanation of why the ordinary numbers do not apply, that explanation is the thing being sold.",
  "nobody-is-average-here":
    "One small practical addition: ask for the median as well as the mean. When the two differ sharply, one is carrying the story and the other is carrying the experience of most participants, and the gap between them is nearly the whole difference between a brochure and a record.",
  "a-short-glossary-of-fraud-terms":
    "A final note on using the vocabulary. Terms are for describing mechanisms, not for labelling people, and the SEC's glossary entries are written for the first purpose. Being able to say precisely which mechanism a proposition resembles is a way of asking a better question, not of reaching a verdict.",
  "the-gurus-ledger":
    "One further test is worth adding. Ask what the teacher has said would prove them wrong, and when. A teacher who has never specified the condition under which their view fails has not provided instruction. They have provided a position, and positions do not survive contact with a market for very long.",
  "group-chats-are-not-audits":
    "There is a refinement that helps in practice. Ask questions about documents rather than opinions, and notice whether the answers arrive as references or as reassurance. A room that can point to a filing, a specification or a published figure is doing the work of an audit at a small scale. A room that points to its own size is not.",
  "reporting-a-suspected-fraud":
    "One practical addition concerns timing. Delegating the reporting to a platform's support channel may produce a ticket number, but it is not the same as a report to an authority, and the two serve different purposes. Keep copies of everything sent, and record the date of each submission alongside the reference it produces. Those copies are also what makes a later conversation with a bank, a platform or a lawyer possible at all.",
  "the-sentence-that-cannot-be-checked":
    "A useful refinement is to demand the falsifying condition in writing, in the claim's own words. Not as a challenge, but as a service to precision, since a claim that can be made specific is nearly always a claim worth taking seriously. Vagueness, in this sense, is not a sign of confidence. It is a hedge.",
  "the-first-loss-is-tuition":
    "One small procedural addition makes the ceremony more useful. Note the time of day, the state of mind and the reason for clicking. None of those notes matter for the arithmetic, and all of them matter for recognising that the last three mistakes had something in common which was not the market.",
  "position-size-the-one-number-you-set":
    "One further practical point is that sizing makes two different losses comparable. A small position with a good reason and a large position with a vague one are not two degrees of the same decision; they are two distinct commitments. Writing the size next to the reason records which kind of commitment was actually taken on.",
  "a-trading-plan-is-a-letter":
    "A refinement for the second version of the plan. Keep the old page. Its replacement reveals which rules were burdensome, which were never tested and which were abandoned in exactly the moments they were designed for. That comparison is more instructive than any amount of fresh drafting.",
  "risk-per-trade-a-worked-example":
    "The worked example can be repeated with any numbers. Change the risk budget, change the exit distance, and the position follows mechanically. That transferability is what makes the arithmetic worth learning: it converts a debate about conviction into a calculation that two people can check on paper.",
  "the-chart-is-a-rorrschach-test":
    "One refinement is worth adopting from other interpretive professions. Write the reading before the outcome, including the level at which the interpretation would be wrong. A prediction that cannot fail is a description of the observer, and no amount of subsequent chart study will make it more informative. Keep the written readings in a list and revisit them at the end of each month, and the eye slowly acquires the one thing it cannot supply by looking harder: a memory of its own errors that cannot be edited.",
  "boredom-is-cheap":
    "One small addition about alternatives: the opposite of boredom is not always activity but attention. Reading a primary document, checking a fee schedule or reviewing a record of past decisions uses the same hours and leaves something behind, which is more than can be said for a refresh of the price screen.",
  "leverage-why-margin-cuts-both-ways":
    "One refinement that matters to the arithmetic: leverage multiplies returns on capital, not returns on the underlying asset, and the two are easily confused in conversation. Saying which figure is being discussed resolves most disputes about leverage before any numbers are exchanged.",
  "the-diary-is-the-strategy":
    "A practical note closes the piece. Keep the journal in one place and back it up, because a record with gaps is a record that flatters. And read it once a month rather than once a year, since review is the step that converts a list of decisions into a changed habit.",
  "drawdown-arithmetic-the-way-back-is-longer":
    "One addition makes the table still more useful. The same arithmetic applies to a series of small losses, which is why position size and frequency belong in the same conversation. Many small reductions compound exactly as one large one does, and the recovery requirement accumulates the same way.",
  "survivors-write-the-books":
    "A practical refinement: when reading a method with an impressive record, ask what the worst period in it was and how the account behaved. If the record contains no difficult stretch at all, it is probably a record of a period rather than of a method, and a period is something anybody can have.",
  "dollar-cost-averaging-what-it-does":
    "One addition clarifies the comparison with a lump sum. Spreading purchases changes the timing risk rather than the asset risk, and if prices rise over the period, the scheduled buyer pays more on average than the immediate one. That is the price of not having to guess, and it should be stated honestly as a trade-off.",
  "signal-noise-and-the-bill":
    "A final arithmetic note: costs are charged per action while gains accrue to the position, and the two are measured over different intervals. A cost is certain at the moment of the trade. A gain is an outcome reported later. Any comparison between them should therefore be made with the certainty of the cost fully in view.",
  "diversification-spreading-the-guess":
    "One caution completes the picture. Spreading exposure does not eliminate risk; it redistributes it into the common factors that remain. A portfolio of many holdings that all depend on the same credit conditions is diversified in appearance and concentrated in substance, which is why the question to ask is what the holdings share.",
  "the-cost-of-certainty":
    "A practical addendum: read the guarantee. Terms such as insurance, guarantee and protection have specific meanings in a contract, and their limits are almost always stated in the same document. The price of certainty is usually visible there, in the clause nobody reads, rather than in the yield. Ask as well who is providing the guarantee and what would happen to it if that provider's circumstances changed; the same document usually answers that question too.",
  "friction-spread-slippage-and-fees":
    "One final word on the illustration. The figures are invented, and the conclusion does not depend on them. Whatever the per-trade cost is, more trades cost more, and the only way to reduce the drag is to reduce the unnecessary activity. That inference requires no forecast of any kind.",
  "a-position-is-a-hypothesis":
    "A final note on language: say “the model failed” rather than “I failed”, and then write down which assumption broke. That single substitution turns an expensive hour into something reusable, and it is the cheapest improvement available to anyone who keeps records of what they did.",
  "volatility-versus-risk":
    "One practical way to keep them apart is to state both in writing before any decision. Record the recent range, then record what a permanent loss would mean for the plan. The first line will be a number. The second will be a sentence about the person, and it is the sentence that governs the size.",
  "overtrading-is-a-conversation-with-yourself":
    "A final observation: the market's silence is not a reply, and the desire to hear one is what turns an idle afternoon into a series of positions. A schedule answers that desire more cheaply, because it converts the question into a timetable and the timetable into an answer you already agreed to.",
  "a-journal-template-on-one-page":
    "One small addition makes the template easier to keep. Write the fields as a form and fill them in before the outcome is known. A record entered afterwards, from memory, records the story rather than the hypothesis, and the story is precisely the thing that the journal exists to replace. A form filled in before the outcome is known is also the quickest way to notice that a trade had no hypothesis at all.",
  "the-temptation-of-the-round-number":
    "A practical consequence follows. If a level is busy because many people are watching it, then execution around it deserves care: orders may fill further from the quoted price and stops may trigger in a thin moment. That is information about mechanics, and it can be used without any belief about direction. Humility about levels is not indecision; it is the correct response to a fact about crowds.",
  "asset-allocation-and-the-shape-of-a-portfolio":
    "One refinement concerns rebalancing, which is the practical consequence of choosing a mix. If the mix is a decision rather than an accident, then it must occasionally be restored deliberately. That act is not a prediction; it is the maintenance of a proportion, and it is the least glamorous part of the discipline.",
  "time-is-the-variable-you-cannot-borrow":
    "One practical addition: write the horizon on the first line of the plan. Every subsequent rule — size, exit, how often to look — should be a consequence of that line. A plan whose horizon is unspecified will quietly acquire the shortest horizon available, which is the one belonging to the market's most recent move.",
  "liquidation-in-a-leveraged-account":
    "One closing observation: the venue is not being punitive when it closes a position, and it is not expressing a view. It is enforcing a threshold written into the terms. Reading those terms before trading is therefore not legal housekeeping. It is the only way to know in advance which decision will be taken out of your hands.",
  "machines-that-remember-in-silences":
    "One practical addition: the same attention applies at the smallest scale. A local backup, a version history and an exported copy are all versions of the same idea, and the question to ask of a store of data is not whether it feels permanent but whether a copy exists somewhere that the original's failure could not reach.",
  "hash-functions-and-why-length-matters":
    "One practical note closes the piece. Because a digest is a commitment to exact content, changing a single character produces an entirely different value, which is what makes it useful for detecting accidental corruption as well as deliberate alteration. The same property makes it useless for judging whether content is good, true or valuable. It only answers: is this the same bytes?",
  "the-cloud-is-a-building":
    "A final practical note: the metaphor can be checked. Every service has regions, and every region has an address and an electricity supply. Reading a provider's documentation for where a workload runs is a five-minute exercise that converts an abstraction into a location, and locations can be reasoned about in ways that abstractions cannot.",
  "data-centres-and-the-grid":
    "One added nuance concerns the word expected. A projection published by an agency is a planning input, not a result, and its value lies in prompting capacity decisions before demand arrives. Grids take years to build, so the forecast's real function is to start a slow process early. Read as a warning about the future, it is useful; read as a description of the present, it is not.",
  "silicon-and-patience":
    "One addition about comparisons. When two devices are compared, the interesting difference is rarely the headline figure; it is the process margin — how close to its limits a part is running, and therefore how much of its reliability has been spent. That information appears in specifications and test reports, not in announcements, and it rewards the same patience that produced the device.",
  "gpu-cpu-and-the-shape-of-a-workload":
    "One practical corollary: performance problems in such systems are often data-movement problems wearing compute clothes. A computation dispatched to a graphics processor and returned in small pieces will be dominated by the transfer, not the arithmetic. Knowing that shape lets an engineer diagnose a slow feature before reaching for a bigger device. The same holds inside a browser: a feature that feels slow may be moving data rather than computing anything.",
  "small-models-small-promises":
    "One refinement: scale is not the only variable that matters. A small system with a clear purpose, a narrow input and a named owner is easier to audit than a large one with an undefined remit, and its mistakes are easier to bound. Modesty in scope is an engineering property, not merely an aesthetic preference.",
  "ai-risk-frameworks-what-nist-published":
    "One practical addition: a voluntary framework still generates accountability when it is cited. An organisation that says it follows a published framework has made a statement that can be examined, and the examination is simply a request for the artefacts the framework describes. The document's influence comes from being a shared vocabulary rather than a rule.",
  "the-ethics-of-an-autocomplete":
    "One practical addition: label the draft. Saying clearly that a text was produced with machine help, and stating which claims were verified by a person, costs a sentence and preserves the reader's ability to check. The alternative is a document whose authorship is unknowable, which is an expensive kind of convenience.",
  "webgpu-graphics-and-computation-in-the-browser":
    "One closing observation: specifications such as this change the meaning of a web page. A page that can dispatch computation to a graphics processor is no longer only a document with scripts; it is an application host. That enlargement of capability will be experienced by users mostly as silence, which is how infrastructure always arrives.",
  "two-thirds-online":
    "One refinement: the report's link between internet use and development level is the part with analytical teeth. It means the divide is not a temporary lag between a technology and its adoption but a reflection of existing differences in income and infrastructure. That framing suggests connection projects are economic policy rather than charity, and it makes the phrase distant prospect more pointed.",
  "the-offline-third-itu-numbers":
    "One closing note: the phrase still offline carries an implication of waiting. A reader may reasonably ask whether the third are absent or simply not served, and the report's connection to development levels suggests the second. That distinction changes what a policy could do, and it is visible in the wording of the chapter itself.",
  "from-source-to-module":
    "One practical observation: the module's memory and its boundaries are managed by the host, so a developer's decisions about what to expose are also decisions about risk. Nothing in the standard makes that judgement; it only makes the interface explicit, which is what reliable composition requires. The standard's contribution is exactness about the boundary, and exactness is what makes composition safe.",
  "specifications-age-better-than-products":
    "One consequence is worth stating: a specification with a version history is a place where a mistake can be corrected in public. Products usually correct mistakes by shipping a new version and a new name. The difference matters to anyone whose own work depends on the artefact, because a correction to a document can be read, dated and cited.",
  "reading-a-technical-claim-in-four-moves":
    "There is a final practical benefit. The moves are fast enough to use while reading a headline, and they produce a small, concrete outcome: the name of the document, its status, whether the number is measured and what would test it. That is enough to turn an opinion into a reference, which is what makes later disagreement productive.",
  "novelty-is-not-progress":
    "One refinement worth keeping: ask who is not invited. Every capability has a boundary defined by requirement — electricity, bandwidth, a device, a language, a fee. Naming that boundary is not a criticism of the technology. It is a description of the technology's actual size.",
  "quantum-and-encryption-two-clocks":
    "One closing note concerns language. Saying that standards are being prepared for a possible future capability is accurate and useful; saying that encryption will break on a particular date is neither. The first statement invites planning. The second invites a purchase, which is a useful clue about the interests behind each framing.",
  "the-long-middle":
    "One last addition: the middle is also where a person can contribute most cheaply. Documenting a system, dating a claim, keeping a specification current or helping a neighbour get connected are all acts of maintenance, and each one reduces the distance between what technology promises and what it delivers. That work is not small. It is simply slow.",
};
