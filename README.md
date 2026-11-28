# Deal Radar — Black Friday 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Destro82d/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Destro82d/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder with 34 real deals, each
price-checked on 28 November 2026 at its store. Every deal shows its product,
store, store link, sale price, usual price, discount, when its price was
checked and where it was read — plus an honest verdict (new low, strong
price, or routine cut) with the evidence, and the same product compared
across stores wherever it is sold at two or more.

Search and filter by category, store and discount; sort by best discount,
biggest saving or lowest price. A detail page for each deal shows the full
evidence, the cross-store comparison and the price-check source. The layout
works on a desktop and on a phone. The site is plain static files under
`app/` with no build step and no network loads: `node serve.ts` serves it at
http://localhost:8080.

Built for the [black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01)
competition on make.fun. Referral code: `zg3mv6w3`.

## How the deals were checked

Each deal was found and checked by the builder on 28 November 2026, reading
the price at the named store or in the named deals source. The check time and
the source are shown on every deal card and detail page. A deal whose price
is an earlier sale's price is not listed.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
