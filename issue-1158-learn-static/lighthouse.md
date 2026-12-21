| Page | LCP main | LCP branch | FCP main | FCP branch | Perf main | Perf branch | A11y main | A11y branch |
|---|---|---|---|---|---|---|---|---|
| /learn/korean | 4.17 s (3.2-4.2) | 4.02 s (2.1-5.0) | 1.82 s | 1.90 s | 85 | 84 | 96 | 96 |
| /learn/korean/wordbies | 4.26 s (4.2-5.0) | 4.20 s (3.5-5.0) | 1.82 s | 1.81 s | 84 | 85 | 100 | 100 |
| /learn/spanish/dance-off | 4.20 s (2.9-4.3) | 4.20 s (4.1-4.2) | 1.66 s | 1.82 s | 86 | 85 | 100 | 100 |

Lighthouse 12.8.2 mobile, local next build + next start, origin/main vs this branch side by side, median of 6 runs each (min-max). LCP element: the lead text on /learn/korean, the hero art (a CSS background) on the game pages; median render delay after the HTML: /learn/korean 3.71 s main vs 3.57 s branch.

## curl: where the h1 sits in the first HTML (byte offset) vs the first streamed hidden segment
- main /learn/korean: <h1>한국어</h1> at byte 5492; inside streamed segment S:2 (revealed by script)
- main /learn/korean/wordbies: <h1>WORDBIES</h1> at byte 5237; inline in the page body
- main /learn/spanish/dance-off: <h1>DANCE-OFF</h1> at byte 4815; inline in the page body
- branch /learn/korean: <h1>한국어</h1> at byte 5130; inline in the page body
- branch /learn/korean/wordbies: <h1>WORDBIES</h1> at byte 5229; inline in the page body
- branch /learn/spanish/dance-off: <h1>DANCE-OFF</h1> at byte 4807; inline in the page body
