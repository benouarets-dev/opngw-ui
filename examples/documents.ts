// Sample documents of the document editor examples and the document workspace block.

const CHART = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 640 260">
<rect width="640" height="260" fill="#f8fafc"/>
<g font-family="Arial, sans-serif" font-size="12" fill="#475569">
<text x="24" y="30" font-size="14" font-weight="bold" fill="#0f172a">Requests per second, weekly peak</text>
<line x1="56" y1="220" x2="616" y2="220" stroke="#cbd5e1"/>
<line x1="56" y1="170" x2="616" y2="170" stroke="#e2e8f0"/>
<line x1="56" y1="120" x2="616" y2="120" stroke="#e2e8f0"/>
<line x1="56" y1="70" x2="616" y2="70" stroke="#e2e8f0"/>
<text x="20" y="224">0</text><text x="14" y="174">20k</text><text x="14" y="124">40k</text><text x="14" y="74">60k</text>
</g>
<g fill="#2563eb">
<rect x="76" y="160" width="40" height="60" rx="3"/><rect x="146" y="148" width="40" height="72" rx="3"/>
<rect x="216" y="140" width="40" height="80" rx="3"/><rect x="286" y="122" width="40" height="98" rx="3"/>
<rect x="356" y="116" width="40" height="104" rx="3"/><rect x="426" y="98" width="40" height="122" rx="3"/>
<rect x="496" y="84" width="40" height="136" rx="3"/><rect x="566" y="66" width="40" height="154" rx="3"/>
</g>
<g font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
<text x="96" y="240">W1</text><text x="166" y="240">W2</text><text x="236" y="240">W3</text><text x="306" y="240">W4</text>
<text x="376" y="240">W5</text><text x="446" y="240">W6</text><text x="516" y="240">W7</text><text x="586" y="240">W8</text>
</g>
</svg>`

const CHART_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(CHART)}`

/** A three-page report: title, headings, paragraphs, lists, a table, an image and a quote. */
export const SAMPLE_REPORT = `
<p data-style="title">Platform review, autumn 2026</p>
<p><span style="color:#5f6368">Infrastructure team · Prepared for the steering group · 14 November 2026</span></p>
<h1>Summary</h1>
<p>This review looks back on the second half of the year: the move of every tenant to the new gateway, the switch from nightly to continuous backups and the first months of the managed database service. It closes with the plan for the first quarter and the budget it needs.</p>
<p>Traffic grew by <strong>38 %</strong> while the median request latency fell from 41 ms to 23 ms. The error budget of the public API was met in every month, and the two incidents of the period were contained within the agreed response times. The gateway migration finished <em>three weeks ahead</em> of plan.</p>
<blockquote><p>“The gateway cut-over was the quietest large change we have made. Most tenants did not notice it at all, which is exactly what we wanted.”</p></blockquote>
<h2>Highlights</h2>
<ul>
<li><p>All 412 tenants run on the new gateway; the old proxies were switched off on 2 October.</p></li>
<li><p>Continuous backups with a recovery point of under one minute replace the nightly dumps.</p></li>
<li><p>Managed databases reached general availability with point-in-time restore and read replicas.</p></li>
<li><p>Certificate renewals are fully automatic, including wildcard certificates over DNS-01.</p></li>
</ul>
<h1>Traffic and performance</h1>
<p>Peak traffic rose steadily over the eight weeks after the migration. The new gateway handles the higher load on fewer machines because connections are reused between the edge and the applications and TLS sessions are resumed far more often than before.</p>
<img src="${CHART_SRC}" alt="Bar chart of weekly peak requests per second rising from about 24,000 to 62,000 over eight weeks">
<p>The weekly peak more than doubled, from roughly 24,000 to 62,000 requests per second. CPU usage at the edge stayed below 45 % even at the highest peak, which leaves room for the growth expected in the first quarter without new hardware.</p>
<h2>Latency by region</h2>
<p>The table compares the median and the 99th percentile of the request latency before and after the migration. All values are in milliseconds and were measured at the edge.</p>
<table>
<tr><th><p>Region</p></th><th><p>Median before</p></th><th><p>Median after</p></th><th><p>p99 before</p></th><th><p>p99 after</p></th></tr>
<tr><td><p>Europe West</p></td><td><p>38</p></td><td><p>19</p></td><td><p>212</p></td><td><p>96</p></td></tr>
<tr><td><p>Europe Central</p></td><td><p>35</p></td><td><p>18</p></td><td><p>198</p></td><td><p>91</p></td></tr>
<tr><td><p>North America East</p></td><td><p>47</p></td><td><p>28</p></td><td><p>260</p></td><td><p>131</p></td></tr>
<tr><td><p>North America West</p></td><td><p>52</p></td><td><p>31</p></td><td><p>284</p></td><td><p>142</p></td></tr>
<tr><td><p>Asia Pacific</p></td><td><p>61</p></td><td><p>36</p></td><td><p>341</p></td><td><p>177</p></td></tr>
</table>
<p>The largest gains come from regions that previously routed through a single proxy cluster. Asia Pacific still trails the other regions; a second point of presence in Singapore is part of the plan below.</p>
<h2>Reliability</h2>
<p>Two incidents affected customers during the period. On 12 September a configuration change to the rate limiter rejected a share of valid requests for eleven minutes. On 3 November a storage node ran out of inodes and delayed backups for one tenant group by forty minutes; no data was lost.</p>
<p>Both incidents were reviewed without blame. The rate limiter now validates its configuration against recorded traffic before it is rolled out, and storage nodes alert well before they run out of inodes or space.</p>
<h3>Follow-up actions</h3>
<ol>
<li><p>Replay recorded traffic against every rate limiter change before rollout.</p></li>
<li><p>Alert on inode usage above 70 % on every storage node.</p></li>
<li><p>Run a restore drill for one random tenant every week and publish the result.</p></li>
</ol>
<h1>Plan for the first quarter</h1>
<p>The first quarter concentrates on three themes: a second point of presence in Asia, self-service database branching for preview environments, and a cleaner path for tenants who bring their own domains. Each theme has a named owner and a clear definition of done.</p>
<ul data-type="taskList">
<li data-type="taskItem" data-checked="true"><p>Sign the colocation contract for Singapore.</p></li>
<li data-type="taskItem" data-checked="false"><p>Ship database branches behind a feature flag to ten design partners.</p></li>
<li data-type="taskItem" data-checked="false"><p>Verify custom domains with a single DNS record instead of two.</p></li>
<li data-type="taskItem" data-checked="false"><p>Publish the updated service level objectives.</p></li>
</ul>
<h2>Budget</h2>
<p>The plan needs no additional headcount. Hardware for the new region is covered by the savings from the retired proxy clusters; the remaining cost is the colocation contract, which is lower than the current spend on cross-region traffic to Asia.</p>
<p>We ask the steering group to approve the plan and the colocation contract so that work can start in the first week of January. The infrastructure team will report on progress at the end of every month.</p>
<h2>Appendix: method</h2>
<p>Latency figures are medians and 99th percentiles over all requests in the stated four-week windows, measured at the edge from the moment the request arrived until the last byte of the response was sent. Requests rejected by the rate limiter are excluded. Traffic figures are the highest one-minute average of each week.</p>
<pre><code>opngw metrics query \\
  --metric gateway.request.duration \\
  --quantiles 0.5,0.99 \\
  --group-by region \\
  --window 2026-09-01..2026-10-01</code></pre>
<p>All raw data is available in the metrics workspace of the infrastructure team.</p>
`

/** A one-page business letter in US Letter format. */
export const SAMPLE_LETTER = `
<p style="text-align:right">Northwind Goods, Inc.<br>1200 Harbor Street, Suite 400<br>Portland, OR 97209</p>
<p style="text-align:right">December 2, 2026</p>
<p>Ms. Jordan Ellis<br>Purchasing Director<br>Acme Example Ltd.<br>88 Market Avenue<br>San Francisco, CA 94105</p>
<p><strong>Re: Supply agreement renewal for 2027</strong></p>
<p>Dear Ms. Ellis,</p>
<p style="text-align:justify">Thank you for another year of working together. Over the past twelve months we delivered 46 shipments of stoneware and textiles to your stores, all of them on schedule, and we are grateful for the trust your team has placed in us.</p>
<p style="text-align:justify">As our current agreement ends on December 31, we would like to propose its renewal for 2027 on the same terms, with two changes that we believe serve both of us: monthly instead of bi-weekly deliveries to lower your freight costs, and payment terms of 45 days instead of 30.</p>
<ul>
<li><p>Prices remain unchanged for the first six months of the year.</p></li>
<li><p>Seasonal collections are reserved for you eight weeks before release.</p></li>
<li><p>Damaged goods are replaced within five business days.</p></li>
</ul>
<p style="text-align:justify">I have enclosed the draft agreement for your review. I would be glad to discuss it in person or by phone at your convenience; you can reach me directly at (503) 555-0142.</p>
<p>Sincerely,</p>
<p><br><br>Morgan Lee<br>Head of Sales, Northwind Goods, Inc.</p>
<p><span style="color:#5f6368">Enclosure: Draft supply agreement 2027</span></p>
`
