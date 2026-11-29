import data from '@/data/nepal.json';
import {Card} from './ui';
import {RefreshStatus} from './refresh-status';
import collection from '@/data/refresh-status.json';

type FallbackItem={id:string;date:string;title:string;titleEn:string;section:string;sectionEn:string;sourceName:string;sourceTier:string;url:string;summary?:string;summaryEn?:string;analysis?:string;analysisEn?:string};

export function IssueDigest({en}:{en:boolean}) {
 const t=(zh:string,english:string)=>en?english:zh;
 const sections=data.report.countries.np.sections;
 const news=sections.reduce((n,s)=>n+s.items.length,0);
 const facebook=data.sources.filter(s=>s.platform==='Facebook');
 const pending=facebook.filter(s=>!s.lastCollectedAt).length;
 const fallback={...data.fallback,items:data.fallback.items as FallbackItem[]};
 const collectionDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(collection.generatedAt));
 const issueExpired=collectionDay>data.report.windowEnd;
 return <>{issueExpired&&<Card className="card-pad" ><div role="status" data-editorial-lag>
  <h2>{t('新一期仍待正式审校','Next issue awaiting editorial review')}</h2>
  <p>{t(`当前展示的是截至 ${data.report.windowEnd} 的已核验简报，最近正式审校日期为 ${data.editorial.lastCodexReviewDate}。每日采集和下方 AI 待审内容不代表新一期已经发布。已封存历史不会被覆盖。`,`The displayed reviewed briefing covers the period ending ${data.report.windowEnd}. The last completed editorial review was ${data.editorial.lastCodexReviewDate}. Daily collection and the pending AI items below do not mean a new issue has been published. Sealed history will not be overwritten.`)}</p>
 </div></Card>}{fallback.items.length>0&&<div data-fallback-digest><Card className="card-pad fallback-digest">
  <div style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}><h2 style={{margin:0}}>{t('每日 AI 新闻更新（待审校）','Daily AI news update (pending review)')}</h2><span className="badge">{fallback.items.length} {t('条','items')}</span></div>
  <p>{t(fallback.note,fallback.noteEn)}</p>
  {fallback.generatedAt&&<p className="section-sub">{t('AI 生成时间（UTC）：','AI generation time (UTC): ')}<time dateTime={fallback.generatedAt}>{fallback.generatedAt}</time></p>}
  <div className="summary-list">{fallback.items.map(item=><article key={item.id} style={{padding:'12px 0'}}>
   <p style={{margin:'0 0 4px'}}><strong>{t(item.title,item.titleEn)}</strong></p>
   <p className="section-sub" style={{margin:'0 0 6px'}}>{t('链接日期（待核验）','URL date (unverified)')} {item.date} · {t(item.section,item.sectionEn)} · {item.sourceName} · {item.sourceTier}</p>
   {item.summary&&item.summaryEn&&<p style={{lineHeight:1.85}}>{t(item.summary,item.summaryEn)}</p>}
   {item.analysis&&item.analysisEn&&<p style={{lineHeight:1.85}}><strong>{t('AI 条件性分析：','AI conditional analysis: ')}</strong>{t(item.analysis,item.analysisEn)}</p>}
   <a href={item.url} target="_blank" rel="noreferrer">{t('查看原始候选来源','Open original candidate source')}</a>
  </article>)}</div>
  <p className="section-sub">{t('该区域不计入正式新闻、商机或本期统计；Codex 完成原文核验后才会进入正式简报。','This area is excluded from reviewed-news, opportunity and issue counts. An item enters the formal briefing only after Codex verifies the source text.')}</p>
 </Card></div>}<Card className="card-pad issue-digest">
  <h2>{t('本期要点','This issue at a glance')}</h2>
  <p className="section-sub">{t(`${news} 条独立事件 · ${sections.filter(s=>s.items.length).length} 个有新闻的专题 · 社媒转述不重复计数`,`${news} distinct events · ${sections.filter(s=>s.items.length).length} populated topics · social mentions are not counted twice`)}</p>
  <ol className="digest-highlights">{(en?data.report.summaryEn:data.report.summary).slice(0,3).map((summary,i)=><li key={i}><span className="digest-number">0{i+1}</span><p>{summary}</p></li>)}</ol>
  {data.report.summary.length>3&&<details className="digest-more"><summary>{t('展开其余要点','Read the remaining highlights')} · {data.report.summary.length-3}</summary><ol>{(en?data.report.summaryEn:data.report.summary).slice(3).map((summary,i)=><li key={i}>{summary}</li>)}</ol></details>}
  <nav aria-label={t('本期导航','Issue navigation')} style={{display:'flex',gap:16,flexWrap:'wrap'}}>
   <a href={`#issue-news-${data.report.issue.toLowerCase()}`}>{t('专题新闻与影响 ↓','News & implications ↓')}</a>
   <a href="#issue-social">{t('社媒补充','Social context')}</a>
  </nav>
  <details style={{marginTop:16}}><summary>{t('内容覆盖与采集缺口','Coverage & collection gaps')}</summary>
   <RefreshStatus en={en}/>
   <p>{t(`Facebook 已登记 ${facebook.length} 个信源，其中 ${pending} 个尚无帖子扫描完成记录。登记账号不等于读取帖子；当前网站采集器不自动采集 Facebook。`,`${facebook.length} Facebook sources are registered; ${pending} have no completed post-scan record. Registering an account does not mean reading its posts. The website collector does not automatically collect Facebook.`)}</p>
   <p>{t('国家政策与外交人事要闻独立纳入；提名不等于任命，内阁批准不等于法规已生效。没有独立新闻的专题暂不展示，竞争监控名单单独折叠。','National policy and diplomatic appointments are included in their own topic. Nomination is not appointment; Cabinet approval is not proof that a rule is in force. Empty topics are omitted and the competitor watchlist is collapsed separately.')}</p>
  </details>
 </Card></>;
}
