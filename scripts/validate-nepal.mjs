import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const d=read('data/nepal.json');
assert.deepEqual(Object.keys(d.report.countries),['np']);
assert.equal(d.report.countries.np.sections.length,11);
for(const group of [d.sources,d.people,d.signals,d.telegram.items,d.legal.sources])for(const item of group)assert.equal(item.country,'尼泊尔');
const ids=new Set();
for(const s of d.sources){assert(!ids.has(s.id));ids.add(s.id);assert(s.id.startsWith('np-'));assert.equal(new URL(s.url).protocol,'https:');if(s.platform==='Telegram')assert(s.identityVerified&&s.verificationUrl);}
const imported=read('skills/nepal-ict-briefing/references/source-import.json').sources;
assert.equal(imported.length,17);
for(const s of imported)assert(ids.has(s.sourceId),'Imported source mapping missing: '+s.sourceId);
const focus=read('config/monitoring-focus.json').focusAreas;
assert.equal(focus.length,12);assert.equal(new Set(focus.map(f=>f.id)).size,12);
for(const f of focus)assert(f.label&&f.labelEn&&Array.isArray(f.keywords));
const hotTopics=focus.find(f=>f.id==='hot-topics').keywords;
assert(hotTopics.includes('Public Procurement Act Nepal')&&hotTopics.includes('Battery Energy Storage System Nepal'),'User-selected procurement-law and digital-energy topics must remain monitored');
assert(!JSON.stringify(d.focus).match(/[\u0900-\u097f]/),'Raw research keywords must not leak into public focus labels');
for(const t of read('config/topic-source-routing.json').topics)assert.deepEqual(t.countries,['尼泊尔']);
const hosts=new Set(d.legal.sources.map(s=>new URL(s.url).hostname));
for(const s of d.legal.sources)assert(new URL(s.url).hostname.endsWith('.gov.np')||new URL(s.url).hostname.endsWith('.org.np'));
for(const i of d.legal.items){assert(hosts.has(new URL(i.url).hostname));assert(i.title&&i.titleEn&&i.summary&&i.summaryEn&&i.status&&i.statusEn&&i.businessImpact&&i.businessImpactEn&&i.actions.length>=2&&i.actionsEn.length===i.actions.length);}
for(const c of d.compliance.countries){assert.equal(c.code,'np');const score=c.dimensions.reduce((n,x)=>n+x.score*d.compliance.method.find(m=>m.id===x.id).weight/100,0);assert(Math.abs(c.score-Math.round(score*10)/10)<0.001);}
const count=d.report.countries.np.sections.reduce((n,s)=>n+s.items.length,0);assert.equal(d.report.stats.news,count);
assert(count>0,'Do not publish an empty migration edition');
assert.equal(d.policyTracker.items.length,2);
for(const policy of d.policyTracker.items){
 assert(policy.category&&policy.categoryEn&&policy.status&&policy.statusEn);
 assert(policy.facts.length>=3&&policy.factsEn.length===policy.facts.length);
 assert(policy.nextChecks&&policy.nextChecksEn);
 for(const source of policy.sources)assert.equal(new URL(source.url).protocol,'https:');
}
const events=new Set();
for(const s of d.report.countries.np.sections)for(const i of s.items){assert(!events.has(i.id));events.add(i.id);assert(i.date>=d.report.windowStart&&i.date<=d.report.windowEnd);assert(i.links.length>=1);assert(i.titleEn&&i.textEn);}
const competition=read('config/competitor-monitoring.json');
const government=read('config/government-directory.json');
assert.equal(new Set(government.entries.map(e=>e.id)).size,government.entries.length);
for(const office of government.entries){assert(ids.has(office.id),'Missing federal ministry source '+office.id);assert(office.name&&office.nameEn);assert(new URL(office.url).hostname.endsWith('.gov.np'));}
assert(ids.has('np-newbusinessage'));assert(ids.has('np-president'));
assert.equal(competition.country,'尼泊尔');
assert.equal(new Set(competition.vendors.map(v=>v.id)).size,competition.vendors.length);
for(const v of competition.vendors){
 assert(['current','baseline','watch'].includes(v.kind));
 for(const id of v.sourceIds)assert(ids.has(id),'Missing competitor source '+id);
 for(const id of v.relatedEventIds)assert(events.has(id),'Missing related news '+id);
 if(v.kind==='current')assert(v.relatedEventIds.length>0);
 for(const field of ['status','statusEn','scope','scopeEn','summary','summaryEn','action','actionEn'])assert(v[field]&&!/[\u0900-\u097f\u0600-\u06ff]/.test(v[field]));
 assert.equal(new URL(v.evidenceUrl).protocol,'https:');
}
const history=read('config/history-reports.json');
const visibleHistory=history.filter(issue=>issue.issue!==d.report.issue&&!(issue.windowStart===d.report.windowStart&&issue.windowEnd===d.report.windowEnd));
assert.equal(d.issues.length,visibleHistory.length+1);
assert.equal(new Set(d.issues.map(issue=>issue.issue)).size,d.issues.length,'Duplicate displayed issue');
assert.deepEqual(d.issues.slice(1),visibleHistory,'Visible history must retain sealed content');
assert.deepEqual(read('data/history-reports.json'),history,'All sealed snapshots must remain intact');
assert.equal(d.issues[0].issue,d.report.issue);assert.equal(d.issues[0].current,true);
assert.equal(Object.hasOwn(d,'archive'),false,'Separate archive payload must stay removed');
for(const issue of history){
 assert.equal(issue.current,false);assert(issue.stats.news>0,'Historical issue must retain all reviewed items');
 assert.deepEqual(Object.keys(issue.countries),['np']);
 const historicalIds=new Set();let historicalCount=0;
 for(const section of issue.countries.np.sections)for(const item of section.items){
  historicalCount++;assert(!historicalIds.has(item.id));historicalIds.add(item.id);
  assert(item.date>=issue.windowStart&&item.date<=issue.windowEnd);assert(item.title&&item.titleEn&&item.text&&item.textEn);
  assert(item.links.length>=1);for(const link of item.links)assert.equal(new URL(link.url).protocol,'https:');
 }
 assert.equal(issue.stats.news,historicalCount);
}
const archiveAssets=fs.existsSync('public/archive')?fs.readdirSync('public/archive'):[];
assert.equal(archiveAssets.length,0,'Independent archive assets must not be published');
assert.equal(d.telegram.messageCount,d.telegram.items.length);
assert(d.editorial&&typeof d.editorial.lastCodexReviewDate==='string');
assert(['not-needed','pending_codex_review','no_relevant_candidates'].includes(d.editorial.fallbackStatus));
assert(d.fallback&&Array.isArray(d.fallback.items)&&d.fallback.items.length<=5);
assert(['clear','pending_codex_review','no_relevant_candidates'].includes(d.fallback.status));
const formalUrls=new Set(d.report.countries.np.sections.flatMap(s=>s.items.flatMap(i=>i.links.map(l=>l.url))));
for(const item of d.fallback.items){
 assert(['DeepSeek 标题筛选 · 待 Codex 核验','DeepSeek 正文分析 · 待 Codex 核验'].includes(item.status));
 if(item.status==='DeepSeek 正文分析 · 待 Codex 核验'){
  assert(item.summary&&item.summaryEn&&item.analysis&&item.analysisEn);
  assert(/^[a-f0-9]{64}$/.test(item.sourceSha256));
  assert(item.sourceTextChars>=400);
 }
 assert(['T1','T2'].includes(item.sourceTier));
 // Pending candidates may predate a rollover; keep them visible for review rather than
 // forcing the editor to erase them before the previous issue has been checked.
 assert(d.issues.some(issue=>item.date>=issue.windowStart&&item.date<=issue.windowEnd),'Fallback candidate must belong to a retained issue');
 assert(item.title&&item.titleEn&&!/[\u0600-\u06ff]/.test(item.title+item.titleEn));
 assert.equal(new URL(item.url).protocol,'https:');
 assert(!formalUrls.has(item.url),'Fallback candidate must not duplicate formal reviewed news');
}
console.log('Nepal country, source, legal-domain, routing, score, news-count and fallback-watchdog checks passed.');
