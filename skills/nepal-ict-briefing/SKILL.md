---
name: nepal-ict-briefing
description: Research, verify, translate and refresh the Nepal ICT biweekly briefing, its official and social sources, opportunities and legal analysis. Use for Nepal news monitoring or daily editorial updates in this repository.
---

# Nepal ICT briefing

## National affairs and federal coverage

The user's scope includes major Nepal national policies, Cabinet decisions, senior appointments and diplomatic appointments even without a direct ICT implication. Give these stories a distinct national-affairs section; do not invent a procurement opportunity. Track New Business Age as well as NepalKhabar and national media. Read `../../config/government-directory.json` and verify every federal portfolio against the official cabinet roster when ministries are reorganized. Preserve legacy-domain caveats; source registration and collection success are different states. "All ministries" means federal portfolios, not every provincial or local agency.

For ambassadors, distinguish Nepal's outbound envoys from foreign envoys accredited to Nepal, and nomination/recommendation, parliamentary hearing, receiving-state consent, presidential appointment and presentation of credentials. A proposed ambassador is not an incumbent. For policies distinguish Cabinet endorsement, gazette publication and legal commencement. Use exact event dates, link source reporting and avoid counting several decisions from the same Cabinet story as multiple independent events without editorial justification.

Read `../../NEPAL-WORKFLOW.md` and `../../config/monitoring-focus.json` before research. Paths are relative to this skill directory. Run commands from the repository root. Only Nepal is in scope.

## Daily editorial cycle

### DeepSeek analysis after Codex research

After verifying public news, use `scripts/analyze_nepal_deepseek.py` with backend-only `DEEPSEEK_API_KEY`. It calls official DeepSeek V4.1 Flash (`deepseek-flash`) with high thinking effort. Use `--dry-run` to check the packet without cost. Never send private messages, credentials or unpublished customer materials. The script sends only allowlisted public report facts and links, not fetched full articles; read primary sources yourself first.

If the key is held only in GitHub Secrets, commit the reviewed report to main, dispatch `deepseek-analysis.yml`, wait for that exact run, and download its `deepseek-analysis-draft` artifact. This is an explicit post-research step, not a replacement for source collection. The workflow has no write permission and cannot publish drafts. Missing keys or API failures mean analysis is unavailable, not completed; do not retry paid requests indefinitely or claim activation.

For a daily update, pass only the newly verified or materially revised report IDs to `deepseek-analysis.yml` as the comma-separated `item_ids` workflow input. The script rejects unknown, duplicate and empty IDs. Validate the draft and its input hash against `packet(report, parse_item_ids(item_ids))`; the packet retains report order. Leaving the workflow input blank analyzes the entire issue and may exceed the output limit. The workflow checks out the triggering commit SHA.

Review `.analysis/deepseek-draft.json` against the current input hash, source texts and prior context. Reject unsupported claims and distinguish bidders from OEMs. Integrate approved Chinese/English implications into the report's `opportunity` / `opportunityEn` fields without changing source facts or unique event counts, then run normal validation and publish. Model output is a draft, not evidence. Do not publish chain-of-thought or raw API responses. Budget is bounded to one request per invocation, at most 50 articles, 180 KB input and 24,000 output tokens; usage is saved with the draft. Only explicit research completion should trigger a request, not every site build.

1. Inspect the worktree and safely synchronize main without overwriting unrelated work. Read the current report, sources and topic routing. Maintain the current biweekly issue; daily refresh does not mean a new issue each day.
2. Run `python3 scripts/collect_nepal_sources.py`. Review `config/nepal-source-candidates.json` in priority order. Candidates are not verified news. Failed sources need an alternative public search, not invented content.
3. Search all twelve focus areas in English and Nepali. Read actual articles and original notices, not snippets alone. Prioritize TechPana, NepalKhabar and TechnologyKhabar for discovery, but use official documents for regulatory facts. Retain all existing official, operator, ISP and vendor sources.
4. Check event date, publication date, Bikram Sambat conversion, attribution, numbers and permanent links. Cross-check media-only claims and distinguish syndicated copies from independent evidence. Keyword matches and attachment sharing counts never establish truth.
5. Route by subject into the existing eleven sections. Social posts contribute to every subject and the unified important-social-updates panel. Deduplicate events across platforms and languages. Follow ownership, access and Telegram limitations in the workflow.
6. Write complete Chinese and English fields. Separate fact, source claim and analysis. Opportunities identify customer, need, stage, disclosed scale, next action and known competitors. Unknowns remain unknown. Corporate donations do not establish equipment procurement.
7. Do not restore the removed Compliance & Law page, navigation or independent section. Relevant verified policies and regulatory events belong in the existing national-affairs or regulatory topics; preserve draft/effective/enforcement distinctions. Retained Nepal research data is not a reason to republish the removed page.
8. Build, validate, test bilingual/mobile routes and inspect the publication diff for secrets and unrelated/private files. Publish only to `Adam123wu/nepal-ict-briefing` under the user's authorization. Verify Pages after deployment. Preserve previous verified content if research fails.
9. On every successful daily review, even when no new event qualifies, update `config/editorial-status.json` with the Asia/Baghdad review date, UTC review timestamp, reviewed commit and candidate timestamp. Clear `config/deepseek-fallback-digest.json` after reviewing any fallback candidates. A site build or candidate collection is not a completion marker.

## Focus and source references

- `../../config/monitoring-focus.json`: twelve focus areas and bilingual search terms. The user selected public-procurement law and digital energy as persistent hot topics on 27 September 2026; retain their English and Nepali search terms until explicitly removed.
- `references/source-import.json`: mapping of the seventeen attachment domains to active sources, including the legacy `moic.gov.np` to current `mocit.gov.np` correction. OnlineKhabar's Nepali and English editions are separate search endpoints.
- `references/attachment-skill.md`: original attachment, retained as reference only. Its selectors, sharing counts and example news are unverified planning material. Do not execute its incomplete sample pipeline or publish its example event.
- `../../public/resources/Nepal_Media_Monitoring_with_News_Sources.xlsx`: original planning workbook, not event evidence.

## Competitor coverage

Prioritize the standalone 竞争对手情报 / Competitor intelligence panel: ZTE (中兴), Cisco (思科), Whale Cloud (浩鲸), AsiaInfo Technologies (亚信科技), plus Chinese vendors H3C (新华三) and FiberHome (烽火). Search Chinese and English names alongside Nepal customers. Cover network equipment AND BSS/OSS, billing, CRM, cloud and digital platforms; track tenders, awards, partners and replacements. Other vendors stay secondary. Empty operator-group, foreign-relations and Huawei topics are hidden in the current briefing UI, not deleted from historical data. Never fill this panel with unrelated overseas projects. New watch entries without Nepal evidence are not news or confirmed local competitors.

Read `../../config/competitor-monitoring.json` on every refresh. Search Nokia, ZTE, Ericsson, Cisco, Juniper, Extreme Networks and Eutelsat in English and Nepali, pairing each with Nepal, Ncell, Nepal Telecom, WorldLink and other actual local customers. Check vendor pressrooms, customer announcements, NTA notices, procurement records and verified public social posts. Maintain source IDs and bilingual evidence, implications and next checks. Distinguish direct equipment competition from adjacent alternatives such as satellite backhaul.

Keep current dated events, historical/undated customer footprints, and unresolved watchlist entries separate. A newly reviewed old customer page is not a new win. Link an existing report event by ID rather than duplicating its news count. Do not infer current installed base from an outdated profile, contracts from office presence, or Nepal awards from regional/global launches. Record an honest evidence gap where current-period Nepal news is not established.

For frontend changes, inspect actual computed heading/body/source-link sizes, spacing and readability in both languages and on mobile. Preserve readable source caveats without turning headlines into internal verification notes.

### Candidate priority

CRITICAL requires a confirmed Nepal ICT/service-continuity disaster impact. A disaster keyword alone is HIGH pending review. Huawei, regulator, government and major national-affairs matches are HIGH candidates. ZTE belongs to equipment vendors, not operators. Major national policy and diplomatic appointments do not require an ICT link; other broad economic stories need a business-environment implication. A low priority never means false; a high priority never means verified.

## Scheduling boundaries

### User-selected topic tracking

News cards expose a `持续跟踪 / Track updates` action. The action creates a constrained GitHub issue containing only a valid current report item ID; `scripts/check_tracked_topics.py` ignores free-form instructions and unknown IDs. Keep the Nepal Telecom billing tender in `config/tracked-topics.json` until the user disables it. The daily `tracked-topic-monitor.yml` run compares the reviewed report and collected candidates with the previous snapshot, then emails both changes and an explicit no-update result. Candidate matches remain unverified until the normal editorial cycle reads the underlying source.

Email credentials belong only in GitHub Actions secrets: `SMTP_USERNAME`, `SMTP_APP_PASSWORD`, and `TRACKING_EMAIL_TO`. Never commit an email password or recipient address. The authorized recipient is configured outside the public repository. A missing secret must produce a visible workflow warning while topic state continues to update.

### Persistent publication choices

Publish Nepal-only current and completed issues inside the single Briefing interface. Completed bilingual history remains immutable structured input, and every issue must be expanded on the Briefing page without requiring an archive page or issue-tab click. Do not restore historical Iraq, Jordan or Lebanon reports, people or feeds in this repository or site. This does not authorize deleting separate legacy repositories or rewriting Git history. Keep Compliance & Law absent from desktop/mobile navigation and direct public routes; test that `/archive/` and `/compliance/` return 404.

For award intelligence distinguish intent to award, final award and signed contract. Record the procuring entity, tender ID, successful bidder or JV, amount/currency/tax basis, notice date and primary-source URL. A successful bidder may be a reseller or integrator: record the equipment manufacturer/brand separately and only with explicit documentary evidence. Otherwise mark manufacturer undisclosed; never infer ZTE, Cisco or another OEM from a partner's name alone.

GitHub Actions collects public candidates daily at 02:45 Nepal time. The existing Codex editorial task runs daily at 00:20 Asia/Baghdad / 03:05 Nepal and performs research, translation, review and publication using this skill. Local-file scheduled work needs the computer and app running with required access. At 02:30 Baghdad / 05:15 Nepal, `editorial-watchdog.yml` checks the dated Codex completion marker. If it is missing, and same-day T1/T2 website candidates exist, `scripts/fallback_nepal_deepseek.py` makes one bounded DeepSeek request for title translation and section classification. Its visible output is explicitly unverified and excluded from formal news/opportunity counts until Codex reads the original sources. Stale collection, missing credentials, invalid model output or API failure must fail closed and leave the formal report unchanged. Report missed/failed research honestly; do not equate collection or fallback triage with an updated briefing. Do not silently add paid APIs or send alerts to new recipients.

## Midnight collection and biweekly sealing

Daily collection is scheduled at 00:00 Asia/Baghdad (02:45 Nepal); editorial review at 00:20 Baghdad (03:05 Nepal); cloud watchdog at 02:30 Baghdad (05:15 Nepal). Inspect workflow records for missed or failed runs. The visible search timestamp and fallback title list are not editorial publication timestamps. Run `python3 scripts/preserve_nepal_history.py` after each completed 14-day window; `config/history-reports.json` must be committed and existing completed issues must never be overwritten. The build must expand every completed issue inside the Briefing page rather than publish a separate Archive route. Advance the next issue by 14 days only after preserving the previous issue; do not relabel old news or invent empty completed issues. Keep the previous reviewed issue visible if new research is incomplete, explicitly noting the lag. The daily cloud collector also preserves completed history independently of local Codex availability.
