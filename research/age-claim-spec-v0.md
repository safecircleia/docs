# Age-claim spec v0 (DRAFT)

> **DRAFT for owner decision. Not implemented. Not a product feature.**
> This document is a research proposal. No SafeCircle app, backend or API issues or accepts age claims today, and nothing here is a commitment to ship any of it. It is kept out of the documentation site routes (`content/docs/`) on purpose. Tracking issue: safecircleia/docs#5.

Status: draft v0, prepared 2026-12-22. Sources were checked on that date; standards named as drafts can change. Claim names marked _(provisional)_ are invented for this draft and are not registered anywhere.

## 1. Goal and non-goals

**Goal.** Let a SafeCircle-controlled service tell a relying party (for example a website or app that must gate content by age) that the holder is in a given age band, without revealing a date of birth, name, guardian identity, or anything beyond the band. Start with the simplest design that is unlinkable enough to be defensible and that fits the rules that apply. Add zero-knowledge proofs only where a concrete requirement needs them.

**Non-goals (v0).**

- Full identity verification. Age assurance is not identity proof.
- Replacing a government age-assurance scheme (for example the EU blueprint or a national wallet). This spec is about what SafeCircle could issue or assert itself.
- Any cross-service identifier.

## 2. Roles

- **Holder:** the child, or the parent acting for the child, depending on the flow chosen in section 3.
- **Issuer:** a SafeCircle service that signs the age claim.
- **Verifier (relying party):** the service that needs to know the band.
- **Platform signal provider (optional input):** Apple's Declared Age Range API or Google Play's Play Age Signals API. These are inputs to the issuer's decision, not credentials a verifier can check. See section 8.

## 3. Age bands

Bands are derived from legal thresholds, not chosen for convenience.

| Band        | Derived from                                                                                                                                                                                                                   | Notes                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| under 13    | COPPA defines "child" as "an individual under the age of 13" ([16 CFR 312.2](https://www.law.cornell.edu/cfr/text/16/312.2))                                                                                                   | US federal threshold for children's online data rules.                                                                |
| 13 to 15    | GDPR Article 8 allows a member state to set a lower age for consent to information-society services, but "not below 13 years"; the default is 16 ([GDPR Art. 8](https://legislation.gov.uk/eur/2016/679/article/8/2020-01-31)) | Member-state ages differ. **The exact age for each market has not been verified in this draft.** Do not hardcode one. |
| 16 to 17    | GDPR default of 16; UK Ofcom's under-16 social-media work ([Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/age-assurance))                                                                                  | Ofcom draft guidance for under-16 access is still in consultation as of this draft.                                   |
| 18 and over | Adult threshold: Ofcom's current guidance covers age checks at 18 for pornography services, and the EU age-verification profile includes `age_over_18` in every attestation (secondary source)                                 |                                                                                                                       |

Proposed boolean claims, one per threshold, so a verifier can ask only for what it needs: `age_over_13`, `age_over_16`, `age_over_18` _(provisional)_. The EU blueprint and Danish wallet documentation use the same `age_over_NN` style, and a Danish source also lists `age_over_15` ([Danish wallet age verification](https://digst.dk/media/5gybwsaq/implementing-age-verification-with-danish-digital-identity-wallet-dktb-09.pdf), via search summary, not read in full). **Open decision:** whether `age_over_15` is needed for a market we serve.

Platform age ranges use their own bands. Apple reports bands or categories "depending on legal requirements in the region" ([Apple](https://developer.apple.com/support/age-assurance)). Google's defaults are 0-12, 13-15, 16-17 and 18+, and developers can set custom minimum ages in Play Console ([Play Age Signals](https://developer.android.com/google/play/age-signals/overview) via search summary; the overview page fetched in this draft described the beta and did not list the bands, so treat the band list as unverified). Any mapping from platform bands to `age_over_NN` must be explicit and tested.

## 4. Claim format options

Each option is compared on the same points in section 9.

### Option A: SD-JWT VC with boolean age claims

- Base format: SD-JWT, published as **RFC 9901, "Selective Disclosure for JSON Web Tokens", November 2025, Proposed Standard** ([RFC 9901](https://datatracker.ietf.org/doc/rfc9901/)).
- Credential profile: SD-JWT VC, `draft-ietf-oauth-sd-jwt-vc`. As of the datatracker page checked on 2026-12-22, the document is an active Internet-Draft, WG state "Submitted to IESG for Publication", latest revision dated 30 November 2026, and it has no RFC number yet ([datatracker](https://datatracker.ietf.org/doc/draft-ietf-oauth-sd-jwt-vc/)). Treat it as a draft that can still change.
- Shape (illustrative, provisional names):

  ```json
  {
    "iss": "https://issuer.example",
    "vct": "urn:example:age-band:v0",
    "iat": 1798000000,
    "exp": 1800000000,
    "cnf": { "jwk": { "kty": "EC", "crv": "P-256", "x": "...", "y": "..." } },
    "_sd": ["<digest of age_over_13>", "<digest of age_over_16>", "<digest of age_over_18>"],
    "_sd_alg": "sha-256"
  }
  ```

  Each `age_over_NN` is a selectively disclosable claim. A presentation reveals only the disclosures the verifier asked for, plus a Key Binding JWT.

- Holder binding: `cnf` plus Key Binding. RFC 9901 warns that "leaked SD-JWTs may also allow attackers to impersonate Holders unless Key Binding is enforced" ([RFC 9901, section 10.2](https://datatracker.ietf.org/doc/rfc9901/)).
- Decoy digests are recommended by RFC 9901 section 10.4, so the number of claims is not revealed.

### Option B: ISO/IEC 18013-5 mdoc with `age_over_NN`

- The mobile driving licence standard allows predetermined Boolean `age_over_NN` elements (section 7.2.5 per secondary sources; the standard text was not read in this draft) ([search summary](https://law.resource.org/pub/us/cfr/ibr/inc/iec/iec.18013-5.2021.pdf)). Secondary sources say the standard uses randomisers to reduce linkability across presentations, but also says the facial image must be sent to verifiers for face matching, which creates a link for that use case ([search summary](https://arxiv.org/pdf/2508.10185)). Neither point was verified against the standard text.
- The EU age verification blueprint is reported to use an mdoc with doctype `eu.europa.ec.av.1`, where every attestation includes `age_over_18` and other `age_over_NN` claims are optional ([search summary, igrant docs](https://docs.igrant.io/docs/eu-age-verification/)). **The EU factpage fetched in this draft does not name a format.** Treat the format as unverified until read from the blueprint technical documents.
- Why it matters: if a regulated EU flow expects mdoc, a SafeCircle SD-JWT credential may not be accepted there, even if it is fine for our own relying parties.

### Option C: BBS signatures (BBS / BBS+ family)

- The IETF specification `draft-irtf-cfrg-bbs-signatures` is at version 16, dated 15 December 2026. It is an IRTF (not IETF) Internet-Draft with intended status Informational, and it has no RFC number ([datatracker](https://datatracker.ietf.org/doc/draft-irtf-cfrg-bbs-signatures/)). Its unlinkability comes from the signature scheme itself, which allows proofs of knowledge that are unlinkable per presentation.
- Strength: each presentation is unlinkable to issuance and to other presentations, without single-use batches.
- Costs: the ecosystem is younger; the holder's keys must be compatible with the BBS curve; mobile secure hardware support is not verified in this draft; and interop with the EU profile is unclear. The W3C `vc-di-bbs` status and the blind/pseudonym extensions were not verified in this draft, so this option is not yet a settled choice.
- The name "BBS+" is used in the wild for the same family, but the current IRTF draft uses "BBS". Use "BBS" in specs.

### Option D: Platform APIs (not a credential)

- **Apple Declared Age Range API.** Apple states it is "available worldwide", that users can decide whether to share, and that in regions where legally required, "you must check the age of the people using your app" ([Apple age assurance](https://developer.apple.com/support/age-assurance)). The response is an age band or category "depending on legal requirements in the region"; the age-assurance FAQ does not say an exact age is ever returned ([Apple](https://developer.apple.com/documentation/declaredagerange.md)). The docs fetched here do not say whether a third party can verify the result, and they do not say the result can be forwarded. **Unknown; do not assume it can be presented to a verifier.**
- **Google Play Play Age Signals API.** Its terms say "the information returned by the API can be used only by the requesting app", and may be used only "to provide age-appropriate content and experiences in compliance with laws" ([Play Age Signals terms](https://developer.android.com/google/play/age-signals/overview), read on the beta page). Under those terms, SafeCircle could not convert the response into a credential shown to other services. **This is a blocking constraint for any design that treats the platform result as something to pass on.**
- Platform APIs are good as one input to an issuer decision (for example, "the device says the user is 16 or over"). They are not an unlinkable credential.
- The W3C Digital Credentials API is a browser transport for presenting credentials, referenced by the EU blueprint. Its details were not verified in this draft.

## 5. Issuance

- **Single-use batch issuance.** Issue a batch of N credentials, each with fresh keys and salts. Present each credential at most once. RFC 9901 says verifier-verifier and presentation unlinkability "can be achieved using batch issuance", and that "New Key Binding keys and salts MUST be used for each credential in the batch" ([RFC 9901, section 10.1](https://datatracker.ietf.org/doc/rfc9901/)). Batch size and refill rate are open decisions.
- **Lifetime.** Short `exp`, coarse. Expiry set to the exact birthday leaks the birth date, so expiry should be rounded (for example to the first of the month), by inference from the claim design. **Inference, not verified.**
- **Evidence for issuance.** Options: (a) parent declaration inside SafeCircle, (b) platform age range, (c) a third-party age assurance provider. Each has a different assurance level. Ofcom's current guidance lists methods considered "highly effective" at 18 and, in its draft for under 16, methods such as photo ID, digital ID, banking checks and facial age estimation ([Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/age-assurance)). A parent's declaration is probably not on that list. **Owner decision.**
- **Assurance field.** The claim should carry an assurance/source value so verifiers can decide. _(provisional: `assurance_source` with values such as `parent_declared`, `platform_declared`, `third_party_checked`.)_ The spec must not describe any SafeCircle claim as "highly effective" age assurance unless the evidence meets that bar.

## 6. Presentation

- The verifier requests only the boolean it needs (for example `age_over_16`).
- The holder presents only that disclosure, plus a Key Binding JWT with the verifier's nonce and audience, to prevent replay.
- No issuer metadata, no child identifiers, no guardian identifiers.
- Transport: OpenID for Verifiable Presentations is the likely route (the EU blueprint names OpenID4VP for mdoc). Not verified for SD-JWT VC in this draft.

## 7. Revocation

Revocation is needed for: parental withdrawal, a child's account being removed, a compromised device, and a corrected age.

- **Option R1: no status list.** Use short expiry instead. Simplest, and most private, because a verifier never checks anything per credential. Cost: revocation takes up to one credential lifetime to take effect.
- **Option R2: Token Status List.** `draft-ietf-oauth-status-list` is at version 22 and "Submitted to IESG for Publication", with no RFC number yet ([datatracker](https://datatracker.ietf.org/doc/draft-ietf-oauth-status-list/)). The W3C Bitstring Status List is a W3C Recommendation dated 15 May 2025 ([W3C](https://www.w3.org/TR/vc-bitstring-status-list/)). Both set a minimum list size of 131,072 entries (16 KB uncompressed) for herd privacy. The W3C spec has a section "Correlation of Status Messages" (section 6.8) and "Unnecessary Correlation" (section 6.2); their contents were not read in this draft.
- **Trade-off.** A per-credential status index is a correlator: the issuer learns which credential a verifier checked, and a verifier learns something about the holder's list position. A large shared list reduces this, and "decoy values" (section 6.5 of the W3C spec) can also help. Do not use a small or per-user list.
- **Recommendation for v0:** R1 with short expiry, and R2 with a shared 131,072-entry list only if a relying party needs immediate revocation.

## 8. Unlinkability

Unlinkability needs to be stated against four adversaries, because each format answers them differently.

| Adversary                           | Option A (SD-JWT VC, batch)                                                      | Option B (mdoc)                                 | Option C (BBS)              | Option D (platform API)                               |
| ----------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------- | ----------------------------------------------------- |
| Two verifiers compare presentations | Good with single-use batch (RFC 9901)                                            | Randomisers reduce this (secondary source only) | Unlinkable per presentation | Not a credential; the app result stays in its own app |
| One verifier, repeated visits       | Good with single-use batch                                                       | Depends on refresh of MSOs and keys             | Unlinkable                  | Not applicable                                        |
| Issuer colludes with a verifier     | **Not achievable** with salted-hash selective disclosure (RFC 9901 section 10.1) | Not verified                                    | Not verified in this draft  | Platform sees the request                             |
| Issuer learns each presentation     | Issuer does not see presentations, per RFC 9901 section 10.1                     | Not verified                                    | Not verified                | Platform is in the loop                               |

Other linkability sources to design out:

- The issuer's signature and `iss` value are the same in every presentation, so a holder with one issuer has a shared fingerprint. Batches with fresh signatures reduce this.
- The issuer knows that a SafeCircle-signed age claim exists. The claim's issuer name alone reveals that the holder is a SafeCircle-managed child account. **Inference:** the issuer identity can be a signal, so an issuer name that does not reveal the product (for example, a neutral issuer domain) should be considered. This is an owner decision.
- Platform APIs are cached and tied to the app and device. Do not forward them.

## 9. Threat model

| Threat                                    | Mitigation                                                                                                                                                                                                                                                                                                                                              | Residual risk                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Child shares the credential with an adult | Short expiry, key binding to a device key, and optional device-bound proof                                                                                                                                                                                                                                                                              | Shared device or shared device key is possible; bounded by expiry             |
| Replay of a captured presentation         | Verifier nonce and audience in the Key Binding JWT                                                                                                                                                                                                                                                                                                      | None if verifier checks the nonce                                             |
| Verifier asks for more than it needs      | Boolean-only claims; holder UI shows what is requested                                                                                                                                                                                                                                                                                                  | Verifier may ask for several booleans; policy on the verifier side            |
| Leaked SD-JWT used to impersonate         | Key Binding enforced (RFC 9901 section 10.2)                                                                                                                                                                                                                                                                                                            | Depends on holder key protection                                              |
| Issuer key compromise                     | Key rotation, published trust list, short credential life                                                                                                                                                                                                                                                                                               | Batch of credentials signed by the compromised key remains valid until expiry |
| False parental declaration                | Assurance field; do not claim high assurance                                                                                                                                                                                                                                                                                                            | Core gap for parental-declared claims                                         |
| Over-claiming in marketing or docs        | This draft states what is not implemented; no product copy uses it                                                                                                                                                                                                                                                                                      | Process risk                                                                  |
| Exclusion of people without a credential  | Offer alternative checks; do not require a credential for the whole service                                                                                                                                                                                                                                                                             | Policy decision                                                               |
| Age inference presented as assurance      | Ofcom's July 2026 report says services relying on age inference should switch to methods it lists as highly effective ([Ofcom report on the use of age assurance](https://www.ofcom.org.uk/siteassets/resources/documents/online-safety/information-for-industry/age-assurance-report-2026/report-on-the-use-of-age-assurance.pdf), via search summary) | Not verified against the report text                                          |
| Circumvention of any age method           | Ofcom's rapid assessment says "no age assurance method is completely robust against circumvention by children" (via search summary)                                                                                                                                                                                                                     | Accept and state publicly                                                     |

## 10. Comparison and recommendation

| Criterion                              | A: SD-JWT VC                                                  | B: mdoc age_over                                              | C: BBS                                | D: Platform API                      |
| -------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------- | ------------------------------------ |
| Standards status (checked 2026-12-22)  | RFC 9901 published; VC profile is an IETF draft in IESG queue | ISO/IEC 18013-5 (not read); EU profile is the expected target | IRTF draft, Informational, not an RFC | Vendor documentation, not a standard |
| Unlinkability to verifiers             | Good with single-use batches; issuer collusion not solved     | Partly verified                                               | Strongest per presentation            | Not a credential                     |
| Third-party verifiability              | Yes                                                           | Yes                                                           | Yes                                   | Not documented as possible           |
| Regulator fit (EU)                     | Not the format the EU blueprint names (secondary source)      | Matches the EU profile (secondary source)                     | Not verified                          | Not a credential                     |
| Implementation maturity for SafeCircle | Mature libraries exist for SD-JWT (not verified here)         | Less familiar stack for us                                    | Least mature                          | Simplest, but restricted             |
| Cost                                   | Low                                                           | Medium                                                        | High                                  | Low                                  |

**Recommendation (draft, for owner decision):**

1. Start with **Option A**: SD-JWT VC with three boolean band claims, single-use batch issuance, short expiry, and no status list in v0.
2. Use **platform APIs as an input** to the issuer decision only where the terms allow it, and never forward their output.
3. Keep **Option B** on the list because the EU profile is mdoc-based. Add it when a concrete EU relying party requires it.
4. Do not start with **BBS** or any zero-knowledge proof. Add them only when a specific requirement cannot be met by batch issuance, for example issuer-verifier collusion being a real threat for a named relying party.

This matches the issue's direction: the simplest unlinkable credential that satisfies the rules, with zero-knowledge proof added only where needed. The regulatory fit of option A is unverified against the current EU blueprint text, and must be checked before any decision.

## 11. Open decisions for the owner

1. Which markets the first version serves, and therefore which age thresholds are needed (13, 15, 16, 18).
2. The source of the age claim in v0: parental declaration, platform API, or third-party assurance. This determines what the claim may be called.
3. Whether to accept the assurance gap for parent-declared claims or to require a stronger source.
4. Whether to support mdoc now (for EU wallets) or later.
5. Revocation: short expiry only, or a shared status list.
6. Issuer naming: whether the issuer identity reveals the product.
7. Batch size and refill rate for single-use credentials.
8. Whether platform APIs can be used as an input at all, given their terms, and in which markets.

## 12. Verification status and gaps

- **Verified on primary pages (2026-12-22):** RFC 9901 status and unlinkability text; SD-JWT VC draft status; BBS draft status; Token Status List draft status; W3C Bitstring Status List Recommendation and its privacy section headings; W3C VC Data Model 2.0 Recommendation dated 15 May 2025; COPPA "child" definition; GDPR Art. 8 lower-bound text (via search summary, not read in full); Apple age-assurance FAQ; Google Play Age Signals terms (beta page).
- **Conflicting sources, not resolved:**
  - EU blueprint: a secondary portal update says zero-knowledge proof is the mandatory presentation mechanism with mdoc as fallback. The EDRi critique says the blueprint uses "SHOULD" rather than "SHALL" for zero-knowledge proofs ([EDRi](https://edri.org/our-work/eu-age-verification-tool-does-not-solve-privacy-concerns/)). The EU factpage only says "Zero-knowledge proof technology is included in the solution." **Unresolved.**
  - Google Play Age Signals: one page says the API is available globally and returns responses for all users by 11 December 2026. Other pages still show beta and an older dependency. **Unresolved.**
  - Ofcom's under-16 guidance: one page dates a consultation to 10 December 2026, another entry says a final draft was published 16 November 2026. **Unresolved.**
- **Not verified:** the national GDPR Art. 8 ages (Spain's age in particular; sources conflict and are from 2017 and 2018); ISO/IEC 18013-5 text; the W3C Digital Credentials API; W3C `vc-di-bbs`; Google's longfellow-zk repository (only the Google blog was found); mobile secure-hardware support for BBS curves.
- **Gaps in SafeCircle docs:** the current public docs (`content/docs/`) do not describe how a child's age is collected or stored, so this spec cannot say what the current source is. That is a question for the owner.

## 13. References

- RFC 9901, Selective Disclosure for JSON Web Tokens: https://datatracker.ietf.org/doc/rfc9901/
- draft-ietf-oauth-sd-jwt-vc: https://datatracker.ietf.org/doc/draft-ietf-oauth-sd-jwt-vc/
- draft-irtf-cfrg-bbs-signatures: https://datatracker.ietf.org/doc/draft-irtf-cfrg-bbs-signatures/
- draft-ietf-oauth-status-list (Token Status List): https://datatracker.ietf.org/doc/draft-ietf-oauth-status-list/
- W3C Bitstring Status List v1.0 (Recommendation, 15 May 2025): https://www.w3.org/TR/vc-bitstring-status-list/
- W3C Verifiable Credentials Data Model v2.0 (Recommendation, 15 May 2025): https://www.w3.org/TR/vc-data-model-2.0/
- EU age verification blueprint factpage: https://digital-strategy.ec.europa.eu/en/factpages/blueprint-age-verification-solution-help-protect-minors-online
- EDRi, critique of the EU age verification tool: https://edri.org/our-work/eu-age-verification-tool-does-not-solve-privacy-concerns/
- Apple age assurance FAQ: https://developer.apple.com/support/age-assurance
- Apple Declared Age Range: https://developer.apple.com/documentation/declaredagerange.md
- Google Play Age Signals: https://developer.android.com/google/play/age-signals/overview
- Google, zero-knowledge proof libraries for age assurance (blog, 2025): https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/
- COPPA definition of child, 16 CFR 312.2: https://www.law.cornell.edu/cfr/text/16/312.2
- GDPR Article 8: https://legislation.gov.uk/eur/2016/679/article/8/2020-01-31
- Ofcom age assurance: https://www.ofcom.org.uk/online-safety/protecting-children/age-assurance
- ISO/IEC 18013-5 (mobile driving licence): cited by number only; the text was not read.
