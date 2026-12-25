# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-12-24 · The events (/api/_site/events) and contact route have no D1 database: the owner's Cloudflare account b6896d04 is at the free-plan D1 database limit, so `wrangler d1 create` fails and no DB binding can be declared. The ha — why: Verified this run: `npx wrangler d1 list` shows no database for this site and `wrangler d1 create short-video-script-timer-events` returns "You have reached the maximum number of databases". Do not re-probe; when the owner frees a slot or upgrades, create the  (from run_3c4b3365-27c)
- 2026-12-24 · 首页草稿已写好并保存在 /，但本阶段因站长 Cloudflare 浏览器额度用尽未能渲染；下一次运行先对它 render_draft 并对照 pomofocus、clockify 自查。 — why: 首屏构图（橘场、白卡、目标时长轨道、三框）未经渲染验证，工程师据文档建页前应先看一眼图。 (from run_fb1c6259-cc1-design)

## Lessons
_(none yet)_
