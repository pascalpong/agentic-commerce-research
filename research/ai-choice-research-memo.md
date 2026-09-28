# AI Choice, Consumer Control, and Decision Satisfaction in Agentic Commerce

## Recommended research direction

The strongest starting point is a study of **how much choice an AI shopping assistant should present**, followed by a separate study of **how much purchasing authority consumers will delegate**. The central question is: **When does AI narrowing reduce decision effort while preserving confidence that a suitable product has not been overlooked?** This connects consumer psychology directly to the design of an e-commerce platform and its product catalogue.

For a manageable thesis, prioritize a randomized experiment comparing **one, four, and twelve AI-presented options**. Keep the purchase under the consumer’s control, measure maximizing tendencies before exposure, and use decision-process satisfaction as the primary outcome. Four and twelve are proposed pilot conditions, not literature-established optimal numbers. An additional experiment can compare approval before every purchase with execution under an advance spending mandate.

Retain the existing four-level agency dial as a useful product framework. Do not treat it as a universally validated four-stage model, or assume that consumers must progress through its levels. The existing prototype and proposal concern used electronics in Taiwan; that is the working domain here. One narrow category, such as used wireless headphones, is a cleaner first experiment than mixing cables, mice, phones, and laptops.

**Proposed title:** AI Choice and Consumer Control: Recommendation Set Size, Maximizing Tendencies, and Decision Satisfaction in Online Shopping.

**Proposed contribution:** Identify the conditions under which AI curation enables consumers to evaluate a small set without feeling that desirable alternatives or decision rights have been removed. Separately establish whether willingness to accept a recommendation carries over to willingness to authorize a purchase. This is a proposed contribution, not a claim that the exact combination has never been studied.

## 1. What existing research supports

### Choice overload is conditional

Iyengar and Lepper’s experiments show that larger assortments can attract interest while smaller assortments can facilitate choosing. Their work establishes the possibility of overload; it does not establish a universal ideal catalogue size or prove that small retailers outperform large retailers.[^1]

The critical counterweight is Scheibehenne, Greifeneder, and Todd’s meta-analysis: 63 conditions from 50 experiments, with 5,036 participants, produced a mean effect close to zero and substantial between-study variation. Chernev, Böckenholt, and Goodman’s later synthesis of 99 observations, involving 7,202 participants, identifies choice-set complexity, task difficulty, preference uncertainty, and decision goals as important moderators.[^2][^3]

Consequently, “more options decrease satisfaction” is too broad as the main hypothesis. A defensible claim specifies the task: unfamiliar products, meaningful trade-offs, uncertain preferences, and a requirement to select one item. Large sets may instead help shoppers who know exactly what they need or enjoy exploration.

### One recommendation can also be insufficient

Mochon documents **single-option aversion**: encountering one option can increase the desire to search and postpone choosing. This supplies an independent rationale for comparing one option with a shortlist, rather than assuming that removing choices must keep improving the experience.[^4]

The AI context makes the boundary interesting. One option might feel reassuring if the assistant has credibly searched a broad catalogue. It might feel restrictive if the shopper believes the assistant has hidden alternatives. Whether evidence of the search resolves that concern remains a hypothesis for this research.

### Recommendation assistance already has a substantial literature

Häubl and Trifts experimentally studied online recommendation and comparison tools, finding improvements in decision efficiency and aspects of decision quality. Knijnenburg and colleagues subsequently linked objective recommender-system features to perceived quality, variety, effort, and satisfaction, including experiments involving recommendation-set size and quality.[^5][^6]

These are essential antecedents. A claim that research only compares “AI versus no AI,” or has not examined smaller recommendation sets, would be inaccurate. The opportunity is to distinguish the set shown to the consumer from the search conducted by the agent and from the agent’s authority to commit to a transaction.

### Recent AI shopping evidence is particularly relevant

Mari, Mandelli, and Algesheimer’s voice-shopping study used a custom Alexa app with 484 participants. For low-involvement utilitarian products, fewer alternatives evaluated were associated with higher decision satisfaction and stronger delegation intentions. The paper appeared online in 2025 and in a 2026 journal issue.[^7]

This is a close conceptual predecessor. However, the reported number of alternatives evaluated is not equivalent to a randomly assigned number of options displayed. A satisfied shopper may stop searching early. The proposed experiment improves identification by assigning display size independently of the shopper’s stopping decision. Results from voice shopping also need not transfer to visual comparison of used electronics.

### Maximizers do not simply prefer more options in every situation

Cheek and Schwartz distinguish the **goal of choosing the best** from the **strategy of searching alternatives**. Decision difficulty and regret should not automatically be embedded in the predictor when those experiences are also outcomes. Satisficing means accepting an option that meets a threshold; it does not mean indifference to quality.[^8]

Kim’s 2023 research connects maximizing tendencies with reactance to algorithm-recommended choices and examines whether choosing is intrinsically meaningful or merely instrumental. Study 1 is a survey with 151 participants; its associations should not be described as a randomized effect of personality.[^9]

This suggests two competing expectations. Some maximizers may welcome an AI that performs an extensive search for them. Others may resist giving up their own comparison process. Measure the best-choice goal and alternative-search strategy separately, and test their relationships with actual search behavior. Do not assume that a desire for more information produces greater satisfaction after receiving it.

### Automation theory supports a multidimensional framework

Parasuraman, Sheridan, and Wickens distinguish information acquisition, information analysis, decision/action selection, and action implementation. Each function can have different automation levels. Their four functional classes are not four mandatory shopping stages.[^10]

Control also needs to be distinguished from manual effort. Dietvorst, Simmons, and Massey found that allowing modifications increased use of imperfect algorithms in forecasting tasks. This supports investigating intervention rights, although forecasting evidence is indirect evidence for shopping.[^11] A shopper can voluntarily delegate execution and still feel that the overall decision expresses their wishes.

## 2. Clarifying the four agency levels

Use the following as an explicit **study-specific operationalization**. The labels describe the distribution of work and authority, not improvements in intelligence or guaranteed increases in satisfaction.

| Mode | AI responsibility | Consumer responsibility | Transaction authority |
|---|---|---|---|
| L1: Retrieve | Find matching listings; no personalized ranking or top-pick endorsement | Compare, select, and purchase | Consumer executes |
| L2: Advise | Evaluate listings; explain recommendations and an optional top pick | Select the item and carry out checkout | Consumer executes |
| L3: Prepare for approval | Select a proposed item and prepare a specific order | Review, change, approve, or reject the order | AI executes only after approval of that order |
| L4: Execute within a mandate | Select and place an order within previously authorized constraints | Set the mandate and review the result | No new approval for each qualifying order; exceptions return to the consumer |

The meaningful distinctions are L1–L2, introducing evaluative assistance; L2–L3, introducing order preparation and approval-based execution; and L3–L4, moving authorization from the specific order to an advance mandate. “AI picks something” versus “AI picks the best thing” is not sufficient: both can describe recommendation, and “best” simultaneously changes perceived quality and confidence.

L1 is still AI assistance. Add a separate conventional search/filter condition only if an AI-versus-no-AI question is important. This would be a fifth condition, not a relabeling of L1. In research prose, call the framework **modes or levels** to avoid implying an inevitable adoption sequence.

### Separate four quantities

| Quantity | Example | What it means |
|---|---|---|
| Retailer assortment | 120 products stocked | The shop’s actual commercial range |
| Agent search pool | 40 eligible listings evaluated | The options the system considers under the shopper’s constraints |
| Displayed recommendation set | 1, 4, or 12 listings shown | The information initially presented for evaluation |
| Transaction authority | Approval required or advance mandate | Who authorizes the purchase and when |

Numbers in this table are illustrative. A shop can maintain a large catalogue while showing a small personalized set. An assistant can show twelve candidates and still buy autonomously. A single recommendation does not itself imply autonomous purchasing.

### Avoid a mechanically confounded experiment

Do not compare “human browses twelve,” “AI recommends four,” “AI chooses one,” and “AI buys one” and conclude that any difference is caused by autonomy alone. That comparison changes display size, recommendation presence, action authority, effort, and possibly recommendation quality together. It is valid as a comparison of complete product experiences, but its causal interpretation is limited to those bundled experiences.

## 3. The small-shop question

There is direct retail evidence that assortment reduction can help under some conditions. Boatwright and Nunes studied a natural experiment at an online grocer: sales rose an average of 11% across 42 examined categories after substantial SKU reductions. Their analysis emphasizes retention of important attributes and removal of redundant products. The design does not justify promising the same lift for another shop.[^12]

The useful commercial question is: **Can a curated offer improve conversion or contribution per visitor while still covering customers’ needs?** That differs from asking whether a shop with fewer products has higher total revenue. Total revenue depends on traffic, conversion, order value, and repeat purchase, while profitability also depends on acquisition, fulfillment, inventory, support, and returns.

For illustration only, a shop with 1,000 visitors and 5% conversion records 50 orders; a shop with 5,000 visitors and 2% conversion records 100. Better conversion does not imply more total orders. Conversely, higher traffic does not guarantee higher profit. Neither example is a research finding.

Several plausible mechanisms deserve testing: redundant products may increase comparison effort; a focused assortment may make positioning easier to understand; important variants may improve customer fit; a larger range may support discovery and cross-selling. Price, brand strength, traffic source, product quality, and customer intent can explain apparent small-versus-large shop differences without assortment being the cause.

**Recommended business test:** retain the catalogue and randomly show an AI-curated entry point versus the existing catalogue view to comparable eligible visitors. Keep pricing, promotions, inventory, and acquisition channels stable. Measure conversion and contribution per assigned visitor, alongside cancellation, return, and satisfaction outcomes. This tests presentation, not actual inventory reduction. A later assortment experiment must address unavailable preferred variants, repeat customers, stock substitutions, and longer-run demand.

## 4. Main study: one, four, or twelve options

### Research questions

**RQ1:** How does the initial AI-presented set size affect decision-process satisfaction, confidence, effort, and choice deferral?

**RQ2:** Do best-choice goals and alternative-search tendencies explain who feels reassured by narrowing and who wants additional options?

**RQ3:** Does satisfaction with AI assistance predict willingness to use it again, independently of willingness to buy the selected product?

### Design

Use three randomized between-participant conditions: one, four, or twelve initially displayed options. Keep the assistant in L2, with the same kind of explanation and a top pick in every condition. The one-item arm consequently has an accept-or-reject decision; the other arms also allow comparison. This is part of the treatment and should be described explicitly.

Use one category and a controlled catalogue. A proposed Taiwanese shopping task is selecting used wireless headphones within a specified budget and compatibility requirement. Prices, product details, and seller claims should be pretested scenario inputs, not represented as live offers. If the intended business sells another category, substitute that category before the pilot.

Collect constraints and feature priorities before randomization. Match each participant to a predefined preference profile and generate the candidate pool consistently. Ensure the same top recommendation is present across all potential conditions for that profile. Keep its price, description, photo, and explanation identical. Create multiple matched stimulus sets so the result is not driven by one unusually attractive product.

Adding products necessarily changes the set. Simply comparing top-one, top-four, and top-twelve also changes average recommendation quality and diversity. Pretest the additional options, preserve credible attribute coverage, and avoid obvious decoys or clearly unsuitable fillers. State the estimand honestly as the effect of a specified **curation policy**, unless set quality and composition have been independently controlled. Measuring perceived quality afterward does not remove this confound and should not automatically be used as a control variable.

Every condition should allow declining or deferring. For the most practical version, offer the same “See all eligible products” route. Record whether it is opened and the number of additional items viewed. The randomized variable then means **initial display size**, not the total number a participant eventually sees. Analyze everyone by their assigned condition, including people who expand. Actual exposure and expansion are outcomes, not replacements for random assignment.

If instead the goal is to isolate a fixed exposure dose, prevent expansion until after the primary evaluation and describe that limitation. Do not combine the two interpretations after observing the results.

### Hypotheses for the main study

These are proposed predictions; the exact numeric conditions are not established by previous research.

| ID | Preregistered prediction | Rationale and evidence status |
|---|---|---|
| H1 | The four-option condition produces higher mean decision-process satisfaction than the twelve-option condition in the pretested comparison task. | Conditional overload prediction; may fail when additional variety is useful.[^2][^3] |
| H2 | The four-option condition produces higher mean decision-process satisfaction than the one-option condition. | Extension of single-option aversion to AI curation; uncertain when the single recommendation is highly trusted.[^4] |
| H3 | The twelve-option condition produces greater perceived decision effort than the four-option condition. | Proposed mechanism; distinguish self-reported effort from time spent. |
| H4 | The one-option condition produces greater perceived insufficiency of the displayed set than the four-option condition. | Proposed mechanism: concern about missing suitable alternatives. |
| H5 | Higher premeasured alternative-search tendency is associated with a larger one-versus-four increase in desire to see additional options. | New moderation prediction; best-choice goal is analyzed separately.[^8][^9] |

Treat the relationship between maximizing and satisfaction in twelve versus four as an exploratory question unless stronger, task-specific pilot evidence justifies a directional hypothesis. A maximizer could value the broader set yet feel less satisfied after comparing it. Do not make “maximizers always prefer many options” a required result.

If both H1 and H2 hold, report that four outperformed the two tested alternatives. Three unequally spaced points do not establish a universal inverted-U curve, an exact optimum, or the superiority of four over two, six, or eight.

### Proposed mechanism model

```mermaid
flowchart LR
  S[Randomized initial set size: 1 / 4 / 12] --> E[Decision effort]
  S --> I[Perceived set insufficiency]
  S --> Y[Decision-process satisfaction]
  E --> Y
  I --> Y
  S --> B[Expand / defer / select]
  M[Premeasured alternative-search tendency] -. moderates set-size effects .-> I
  Y -. proposed association .-> R[Future assistant-use intention]
```

This is a proposed conceptual model, not empirical results. Mediation analysis can estimate patterns consistent with the mechanisms, but measuring effort, insufficiency, and satisfaction in the same session does not establish the causal order of the mediators. A subsequent experiment manipulating search assurance or comparison support would give stronger mechanism evidence.

## 5. Second study: approval and delegated execution

Hold the recommendation set at four and compare L3 with L4. Keep the selected product, price, budget, recommendation explanation, and protections identical. In L3, the consumer approves the specific order. In L4, the consumer authorizes a bounded mandate before the item is selected, and the simulated agent executes a qualifying order without another approval.

Use a clearly simulated transaction. Consent to participate in research is different from permission to execute a real purchase. Provide an opportunity to decline the mandate and record refusal as an outcome. Participants who decline should not be silently excluded, since their refusal is central to delegation acceptance. Separately report assigned-policy effects and experience among those who accepted; the latter comparison is selected.

**D1:** L4 produces lower perceived order-specific control than L3. This is a targeted prediction about approval rights, not a claim that voluntary delegation eliminates self-direction.

**D2:** L4 produces greater perceived transaction risk than L3 under otherwise matched conditions. This is a contextual prediction, particularly relevant to unfamiliar used products; efficient safeguards could weaken or reverse it.

**D3, optional later extension:** Providing meaningful correction or cancellation rights increases willingness to authorize L4 compared with the same L4 policy without those rights. Define the rights precisely and avoid implying that a cancellation window equals approval before purchase.

Trust, satisfaction, and future authorization intention can be outcomes or explanatory variables. Avoid an elaborate chain of control → risk → trust → purchase intention unless the design can distinguish the direction of those relationships. Risk and trust can develop together. Recommender trust research supports their relevance, but does not prove the proposed causal sequence for this experiment.[^13][^14][^15]

If one integrated experiment is essential, use **3 display sizes × 2 authority policies**, six cells. In L4, the items are an information preview, not alternatives that participants must choose among. That semantic difference belongs in the interpretation of the interaction. A simpler first thesis can establish display-size effects and defer the authority experiment.

## 6. Maximizers, satisficers, and involvement

Measure maximizing characteristics continuously before treatment. Avoid median splits into “maximizers” and “satisficers”; those labels can be used for explanation, while analyses retain the information in the scale. Measure a satisficing tendency explicitly if it is a distinct claim in the study, rather than assuming it is exactly the reverse of maximizing.

Select published measures after inspecting their items and scoring. Cheek and Schwartz provide a useful measurement audit and discuss separate goal and strategy measures. Do not insert regret or difficulty into a maximizing composite and then claim to have independently explained regret or difficulty.[^8]

Product involvement should become a measured boundary condition in the first study, rather than a third experimental factor. The revised Personal Involvement Inventory supplies an established starting point, but it uses semantic differential items; changing everything into agreement statements is an adaptation requiring validation.[^16]

The current comparison of low-, medium-, and high-priced electronics also changes category, purpose, familiarity, condition uncertainty, protection, and diagnostic information. Calling everything “electronics” does not hold category constant. A future study could vary the purchase situation within the same category, or deliberately compare categories while describing the treatment as a bundled category/stakes difference. A manipulation check cannot erase that confounding.

Do not tell the low-involvement group that “good enough is fine” if maximizing versus satisficing is a measured trait: that wording also primes a decision strategy. Keep task instructions neutral unless that strategy is intentionally manipulated.

## 7. How the supplied chatbot paper fits

Pang, Wang, Sun, and Wang’s 2026 article concerns AI functionalities, responsive and conversational communication, consumer benefit, and impulse shopping.[^17] The publisher abstract reports a survey of 541 Chinese online shoppers analyzed with structural equation modeling. Perceived contingency, emotional attachment, and perceived individuation were positively associated with responsive communication. Emotional attachment and individuation were positively associated with conversational communication, while contingency was not. Both communication constructs were positively associated with consumer benefit, which was positively associated with impulse shopping. Its topic is relevant background, but communication quality is not the same construct as recommendation-set size or transaction authority.

Because the study uses self-report survey data rather than randomized manipulation, these paths should be described as associations rather than causal effects. The publisher abstract supports the sample and directional findings, but the complete article and supplements are still required before adopting questionnaire items, reporting coefficients, or relying on detailed measurement properties. The abstract's theoretical wording should also be checked against the final article before reproducing it.

For the main experiment, keep tone, explanation structure, response latency, degree of personalization, and opportunities to ask questions consistent across conditions. Otherwise, an apparently superior set size may simply receive more helpful communication. Add concise secondary checks for perceived responsiveness and conversational naturalness only after verifying the original measures. A later study could manipulate a responsive explanation to test whether it helps shoppers accept a shortlist by addressing their specific concerns.

Impulse buying should not be the primary outcome of a task that explicitly asks someone to purchase a needed product. Quick selection, accepting a recommendation, and AI-initiated execution are not sufficient evidence of an impulse purchase. A distinct impulse-shopping study needs a way to establish that the purchase was unplanned and accompanied by an impulsive urge, with subsequent regret or benefit measured separately. Increased spending is not automatically increased consumer benefit.

## 8. Measurement plan

The examples below are **new draft items for pilot development**, not verbatim validated scales. Retrieve the original instruments and verify their suitability, permissions, response formats, and scoring before finalizing the survey. Use Traditional Chinese translation, independent language review, and cognitive interviews for a Taiwanese sample.

| Construct | Role | Draft example or behavior | Measurement note |
|---|---|---|---|
| Decision-process satisfaction | Main-study primary outcome | “I am satisfied with how I reached my decision.” | Applicable to choosing and deferring; distinguish product satisfaction.[^18] |
| Decision effort | Proposed mechanism | “Comparing the available options required a lot of mental effort.” | Also record time, but time and difficulty are different. |
| Set insufficiency | Proposed mechanism | “I would need to see more alternatives before deciding.” | New construct adaptation; inspect overlap with desire to search. |
| Choice confidence | Secondary | “I feel confident about the decision I made.” | Include deferral as a decision; keep wording consistent. |
| Product satisfaction | Secondary, among choosers | Satisfaction with the selected product | Selection-dependent outcome; not a replacement for the all-participant primary measure. |
| Trust in assistant | Secondary | “This assistant can identify products that fit my requirements.” | Separate competence, integrity, and consumer-interest beliefs where relevant.[^13][^14] |
| Order-specific control | Study 2 outcome | “I could determine the exact item before an order was placed.” | Distinguish from general voluntary self-direction. |
| Transaction risk | Study 2 outcome | “This purchasing arrangement could result in an unwanted order.” | Separate financial, performance, privacy, and hassle facets as needed.[^15] |
| Product purchase intention | Secondary | Likelihood of purchasing the selected product | Keep distinct from accepting AI authority. |
| Assistant-use intention | Secondary | “I would use this assistant for a similar shopping task.” | Same wording across modes. |
| Delegation intention | Study 2 outcome | “I would authorize this assistant to place a future order within my stated rules.” | A specific future authorization, not current product liking. |
| Maximizing goal / search strategy | Pretreatment moderators | Published goal and alternative-search measures | Continuous scores; analyze separately.[^8] |
| Involvement / expertise | Pretreatment context | Published involvement measure and category familiarity | Avoid using post-treatment reactions as baseline covariates.[^16] |
| Behavior | Secondary outcomes | Expand, inspect, defer, select, authorize, decline, cancel | Log actions and their denominators. Simulated selection is not actual conversion. |

Use multiple items where construct reliability requires them, but do not turn the thesis into a validation study for a dozen overlapping scales. The minimal main-study battery is maximizing characteristics, satisfaction, effort, set insufficiency, and behavioral logs, with concise baseline involvement and expertise measures. Trust and reactance can be secondary if survey length permits.

Manipulation checks should ask how many options were initially shown, whether one was recommended, and who could authorize the order. They should not merely repeat the expected psychological result. Specify in advance how failed checks are reported; retain the randomized primary analysis and use exclusions only under preregistered rules.

## 9. Analysis, recruitment, and feasibility

Recruit adults with relevant online-shopping experience in the intended market. If only students are feasible, describe the population accurately and limit generalization. Pretest task realism, readability on phones, option quality, and whether twelve options is meaningfully more demanding than four. A small usability pilot tests the stimuli; it cannot establish the main effects.

For the main outcome, use a regression with condition indicators and planned four-versus-one and four-versus-twelve contrasts. Specify the multiplicity correction, such as Holm adjustment for the two primary contrasts. Add continuous maximizing measures and prespecified interactions for moderation; report estimated differences, confidence intervals, and behavior alongside significance tests. Logistic models are suitable for binary expansion or deferral; skewed decision time needs a prespecified treatment.

Calculate sample size from the smallest effect worth detecting and the chosen primary contrasts before recruitment. Do not adopt a generic “200 participants is enough” rule. Moderation and a six-cell design require separate power planning. If recruitment is limited, prioritize the three-condition comparison and treat moderation as exploratory. Power simulations should incorporate plausible scale reliability, exclusions, and the two primary tests. No defensible fixed sample size can be supplied without those assumptions.

Keep the primary analysis by randomized assignment. Adjust only for prespecified pretreatment covariates. Do not control for clicks, time spent, trust, or perceived recommendation quality merely because they correlate with the outcome: these can be consequences of the treatment. Mechanism models can be separate, explicitly assumption-dependent analyses.

If participants may choose their own dial level, the resulting level comparison is observational. Randomize an assigned mode for a causal test; use free dial adjustment afterward to measure preference. A within-participant comparison of all levels is possible but requires order balancing and attention to learning and demand effects.

## 10. Audit of the existing proposal and prototype

| Existing material | Issue | Concrete revision |
|---|---|---|
| Slides 3, 13–14 | H4–H6 do not have consistent meanings between the overview and detailed hypotheses | Replace with one canonical hypothesis list; use H1–H5 for the main experiment and D1–D3 for extensions. |
| Slides 4 and 10 | Purchase intention includes both product buying and permission for AI action | Separate purchase, assistant-use, and delegation intentions. |
| Slides 6–9, 13–14 | Some citations are generic placeholders; an approximately 79% statistic lacks a precisely matched source | Remove the statistic and placeholders; use verified article-specific citations and qualified claims. |
| Slides 11–14 | The dial is treated as a monotonic decline in control and increase in risk | Use categorical contrasts and distinguish approval rights from felt self-direction. |
| Slides 15–18 | Different products and protection cues are treated as a clean involvement manipulation | Use one category initially; measure involvement and reserve category comparisons for later work. |
| Slide 19 | Time pressure, stress, scarcity, and low stakes are bundled under broad citations | Remove unsupported generalizations; make each a separate future-study proposition. |
| Slide 20 | All instruments described as adaptable to agreement scales | Preserve original formats or label and validate adaptations. |
| Prototype catalogue | Five listings per condition; multiple product functions mixed together | Create matched one/four/twelve sets within one substitutable product category. |
| Prototype L4 | The current simulated action adds to cart and reserves; it does not represent completed checkout | Either label it autonomous reservation or implement a clearly simulated completed order for a purchase-authority study. |
| Prototype ranking | A fixed score emphasizes seller/risk cues | Define fit using the participant’s declared constraints; do not call a trust score an objectively best product. |
| Prototype task wording | Low-stakes brief says “good enough is fine” | Remove this unintended satisficing prime. |

The slide observations refer to the 20-slide Research_Proposal_Slides deck. Prototype observations refer to the current README, study definitions, and catalogue. These are design observations, not results from an implemented experiment. The replacement slide text accompanies this memo; the original deck and prototype remain unchanged.

## 11. Promising follow-up topics

| Priority | Research question | Candidate test | Commercial relevance |
|---|---|---|---|
| 1 | Can a small visible set feel sufficient when a broad search is documented? | Same four options, with versus without truthful search-coverage information | Explain curation without displaying the whole catalogue. |
| 2 | Is one top pick more acceptable when comparison remains available? | Single pick with versus without access to additional eligible products | Design a compact recommendation view. |
| 3 | Do distinct alternatives matter more than the item count? | Four diverse fits versus four near-duplicates, with comparable quality | Preserve meaningful variety in a small catalogue. |
| 4 | Does the best-choice goal differ from a desire to search personally? | Separate measured moderators of a randomized curation treatment | Offer configurable depth instead of crude personality labels. |
| 5 | Does a retailer-owned agent seem less impartial? | Same recommendation with truthful variation in disclosed objective or sponsorship | Test whether consumer-interest explanations earn trust. |
| 6 | What happens after one imperfect recommendation? | Repeated sessions with a standardized mismatch and correction opportunity | Measure recovery and retention, not just first-use trust. |
| 7 | Do return rights change delegation acceptance? | Matched purchase policy with specified reversibility differences | Design safeguards suited to used-product uncertainty. |
| 8 | Do confidence and commercial conversion diverge? | Immediate decision plus delayed satisfaction/regret follow-up | Avoid optimizing short-term sales at the expense of retention. |
| 9 | Is the freedom to adjust the dial itself valuable? | Assigned mode versus a choice among modes, with careful selection-aware analysis | Evaluate adjustable autonomy as a feature. |
| 10 | Do AI product choices and human reactions respond to the same cues? | Separate agent benchmark and human experiment | Prevent model behavior from being mistaken for consumer evidence. |

These are research opportunities, not claims of first discovery. Recent agent-choice work, including Wharton’s 2026 technical report, studies how software agents choose under different contexts. Such evidence concerns the agent’s behavior and cannot substitute for human satisfaction or trust data.[^19]

## 12. Application to an e-commerce or CMS business

Build the first practical feature around preference capture and comparison. Ask what the product must do, show a small set with meaningful differences, explain trade-offs, and let the shopper expand or revise constraints. “Recommended for your stated priorities” is more defensible than “the best product.” If no stocked product meets the constraints, return no suitable match instead of forcing a recommendation.

The CMS needs structured compatibility, condition, availability, price, warranty, and return information. A good interface cannot compensate for missing product facts. Separate the number of stocked products from the number initially displayed, and separate both from transaction permissions. The first experiment can guide a display default; it cannot establish that inventory should be cut.

For a business trial, predefine an eligible visitor cohort and randomize within it. Evaluate contribution per assigned visitor alongside purchase completion, selection time, expansion, returns, cancellation, support burden, and delayed satisfaction. A curation treatment that produces more purchases but more unsuitable orders may not be beneficial. Any conversion figures from a laboratory simulation should remain labeled simulated behavior.

The immediate research decision is therefore to make **AI choice-set presentation** the main thesis question, keep maximizing characteristics as the key individual difference, and retain purchase authority as a clearly separated second study. This preserves the connection to agentic commerce while producing evidence that can directly inform a small retailer’s shopping experience.

## Sources

Primary studies and author/institution-hosted papers form the main evidence base. Review depth varies: full text was available for several foundational papers; some publisher pages supplied abstracts or excerpts only. Numerical results above are limited to details visible in those sources. The linked Pang paper’s full methods/results require verification. This is a focused research synthesis, not an exhaustive systematic review or a certified novelty search.

[^1]: Iyengar, S. S., & Lepper, M. R. (2000). [When choice is demotivating: Can one desire too much of a good thing?](https://pubmed.ncbi.nlm.nih.gov/11138768/) *Journal of Personality and Social Psychology, 79*(6), 995–1006. Publisher-indexed abstract reviewed.
[^2]: Scheibehenne, B., Greifeneder, R., & Todd, P. M. (2010). [Can there ever be too many options? A meta-analytic review of choice overload](https://scheibehenne.de/ScheibehenneGreifenederTodd2010.pdf). *Journal of Consumer Research, 37*(3), 409–425. Author-hosted full text.
[^3]: Chernev, A., Böckenholt, U., & Goodman, J. (2015). [Choice overload: A conceptual review and meta-analysis](https://doi.org/10.1016/j.jcps.2014.08.002). *Journal of Consumer Psychology, 25*(2), 333–358. Publisher abstract and source page reviewed.
[^4]: Mochon, D. (2013). [Single-option aversion](https://academic.oup.com/jcr/article-abstract/40/3/555/2379775). *Journal of Consumer Research, 40*(3), 555–566. Publisher abstract reviewed.
[^5]: Häubl, G., & Trifts, V. (2000). [Consumer decision making in online shopping environments: The effects of interactive decision aids](https://pubsonline.informs.org/doi/abs/10.1287/mksc.19.1.4.15178). *Marketing Science, 19*(1), 4–21. Publisher abstract and paper excerpt reviewed.
[^6]: Knijnenburg, B. P., Willemsen, M. C., Gantner, Z., Soncu, H., & Newell, C. (2012). [Explaining the user experience of recommender systems](https://www.usabart.nl/portfolio/KnijnenburgWillemsen-UMUAI2011_UIRecSy.pdf). Author-hosted manuscript associated with *User Modeling and User-Adapted Interaction*. Framework and recommendation-set experiment material reviewed.
[^7]: Mari, A., Mandelli, A., & Algesheimer, R. (2026; online 2025). [AI-assisted shopping on voice assistants: The efficiency–autonomy consumer decision trade-off](https://journals.sagepub.com/doi/10.1177/10949968251400616). *Journal of Interactive Marketing, 61*(3), 327–344. Publisher abstract and author-hosted manuscript excerpts reviewed.
[^8]: Cheek, N. N., & Schwartz, B. (2016). [On the meaning and measurement of maximization](https://natecheek.com/wp-content/uploads/2017/07/cheek-schwartz-2016-meaning-of-maximizing.pdf). *Judgment and Decision Making, 11*(2), 126–146. Author-hosted full text.
[^9]: Kim, K. (2023). [Maximizers’ reactance to algorithm-recommended options: The moderating role of autotelic vs. instrumental choices](https://pmc.ncbi.nlm.nih.gov/articles/PMC10669481/). *Behavioral Sciences, 13*(11), 938. Full-text indexed sections and article PDF reviewed. DOI: 10.3390/bs13110938.
[^10]: Parasuraman, R., Sheridan, T. B., & Wickens, C. D. (2000). [A model for types and levels of human interaction with automation](https://www.cs.uml.edu/~holly/91.550/papers/sheridan-autonomy.pdf). *IEEE Transactions on Systems, Man, and Cybernetics—Part A, 30*(3), 286–297. DOI: 10.1109/3468.844354. Original paper, university-hosted copy.
[^11]: Dietvorst, B. J., Simmons, J. P., & Massey, C. (2018). [Overcoming algorithm aversion: People will use imperfect algorithms if they can (even slightly) modify them](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/08/Dietvorst-Simmons-Massey-2018.pdf). *Management Science, 64*(3), 1155–1170. Original paper, university-hosted copy.
[^12]: Boatwright, P., & Nunes, J. C. (2001). [Reducing assortment: An attribute-based approach](https://journals.sagepub.com/doi/abs/10.1509/jmkg.65.3.50.18330). *Journal of Marketing, 65*(3), 50–63. Publisher abstract reviewed; natural experiment.
[^13]: McKnight, D. H., Choudhury, V., & Kacmar, C. (2002). [Developing and validating trust measures for e-commerce: An integrative typology](https://doi.org/10.1287/isre.13.3.334.81). *Information Systems Research, 13*(3), 334–359. Publisher record/abstract; retrieve instrument before adoption.
[^14]: Komiak, S. Y. X., & Benbasat, I. (2006). [The effects of personalization and familiarity on trust and adoption of recommendation agents](https://doi.org/10.2307/25148760). *MIS Quarterly, 30*(4), 941–960. Publisher abstract reviewed.
[^15]: Featherman, M. S., & Pavlou, P. A. (2003). [Predicting e-services adoption: A perceived risk facets perspective](https://www.sciencedirect.com/science/article/pii/S1071581903001113). *International Journal of Human-Computer Studies, 59*(4), 451–474. Publisher abstract/introduction reviewed.
[^16]: Zaichkowsky, J. L. (1994). [The personal involvement inventory: Reduction, revision, and application to advertising](https://www.sfu.ca/~zaichkow/JA%2094.pdf). *Journal of Advertising, 23*(4), 59–70. Author-hosted original paper.
[^17]: Pang, H., Wang, Y., Sun, M., & Wang, R. (2026). [How artificial intelligence functionalities boost consumer benefit and impulse shopping? The significant role of responsive communication and conversational communication](https://www.sciencedirect.com/science/article/abs/pii/S0747563226000968). *Computers in Human Behavior, 181*, 108999. DOI: 10.1016/j.chb.2026.108999. Publisher-indexed excerpt and bibliographic record only; full methods/results unavailable.
[^18]: Heitmann, M., Lehmann, D. R., & Herrmann, A. (2007). [Choice goal attainment and decision and consumption satisfaction](https://business.columbia.edu/sites/default/files-efs/pubfiles/2676/jmr_lehmann.pdf). *Journal of Marketing Research, 44*(2), 234–250. Original paper, Columbia-hosted copy.
[^19]: Kumar, A., Meincke, L., Shapiro, D., Mollick, L., Puntoni, S., & Mollick, E. R. (2026). [Prompting Science Report 6: Agentic shopping is complicated and contingent](https://gail.wharton.upenn.edu/research-and-insights/technical-report-agentic-shopping/). Wharton Generative AI Labs, August 27. Technical report, not human-consumer experimental evidence.
