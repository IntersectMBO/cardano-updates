---
title: Performance & Tracing Update
slug: 2026-12-22-performance-and-tracing
authors: mgmeier
tags: [performance-tracing]
hide_table_of_contents: false
---

## High level summary

* **Benchmarking**: Node 11.2.4 and 11.3.0 release benchmarks; Reference script cluster benchmarks; Leios Week48 and Week50 benchmarks.
* **Development**: `locli` 3.1 (prepared-forging analysis, Leios vote-outcome interpretation) and matching workbench/profile support for Node 11.3 benchmarking; PR nearly ready to merge.
* **Tracing**: Ledger-metrics clean-shutdown fix merged; Alert manager delivery, history API, docs and full test suite now in, nearing merge.
* **Infrastructure**: `tx-generator` 3.0 and new Dijkstra/reference-script-limit profiles merged; new `workbench` DuckDB/Parquet layer merged; large workbench refactor adds `cardano-config` envelope-format support.
* **Leios**: Leios workload generator `tx-centrifuge` now published as its own repository; being equipped with Plutus workloads.

## Low level overview

### Benchmarking

The Performance & Tracing team has run, analyzed and published benchmarks for the Node 11.2.4 release, comparing against both the `11.1.1` baseline and the intermediate `11.2.1` release. The full comparison, including our observations and conclusions, is available in the [Performance report for 11.2.4]. The 11.3.0 benchmarks are still ongoing; they need a larger batch of runs for cross-comparison, since the whole block production path was reworked to implement prepared block forging ahead of a scheduled slot.  

We've also performed further cluster benchmarks for Leios, on Week48 and Week50 builds. This time, the range of workloads was extended to cover not just value transactions, but Plutus and reference script transactions as well. Those new workloads target measuring the performance effects of different EB (Endorser Block) parameter sets.  

### Development

Looking ahead to Node 11.3, the team has been gearing up to benchmark one of its headline features: prepared forging, which lets a block producer get a head start on assembling its block in the slot before the one it will actually lead, instead of scrambling once that slot begins. `locli` 3.1 is being taught to measure this in detail, down to how it shifts propagation timings, and picks up Leios vote-outcome analysis in the same pass. Matching workbench and profile support is already in place, so we're well positioned to put real numbers behind this on the upcoming Node 12.0 ([cardano-node PR#6816]).  

### Tracing

On `cardano-node`, last month's block-producer clean-shutdown fix has merged: the ledger-metrics tracer now runs in consensus's own resource registry, so it's reliably cancelled before the ChainDB closes instead of continuing to query it after shutdown ([cardano-node PR#6782]).  

The monitoring/alarm system ([cardano-node PR#6664]) has advanced substantially since: the evaluator thread that turns timeseries rules into alarm state is now implemented, and delivery has grown a PagerDuty consumer with retry/backoff alongside the existing log and webhook consumers, backed by a paginated alert-history API. A full operator's guide now covers setup, writing timeseries rules, and troubleshooting delivery, and the rule-evaluation and delivery logic are covered by 62 property-based tests plus a smoke-test suite. The PR itself documents its remaining known gaps - webhook/PagerDuty delivery failures are currently only logged rather than escalated, and PagerDuty incidents aren't auto-resolved - and is still open pending a few final CI/version-bound checks.  

### Infrastructure

`tx-generator` 3.0 has merged ([cardano-node PR#6776]): a generator for nested transactions - transactions that themselves carry sub-transactions - script variants and reference scripts for Plutus workloads (so the ledger's script-decoding cache can't hide their true cost), and support for Plutus V4, all built through `cardano-api`'s new `Compatible` interface rather than the deprecated functions it replaces. New nomadperf profiles for Dijkstra-era value workloads, including a 1 MiB reference-script-limit block size, round out the workbench's support for benchmarking with this generator ([cardano-node PR#6789]).  

The DuckDB/Parquet log layer trialled last month has also merged ([cardano-node PR#6794]): a run's node, generator and explorer logs are converted once into compact Parquet files, queryable directly with SQL via DuckDB instead of being re-parsed from raw text for every analysis - including a remote run's logs over SSH, without copying them off the benchmark host first.  

A large workbench refactor also landed ([cardano-node PR#6802]): profile, backend, data, runner and shell derivations now build from a single, linear chain sharing one package list, and the workbench gained full support for the enveloped `cardano-config` format - the node now reads a `config.json` plus a separate `hermod-tracing.json`, rather than the legacy flat config. The change folds in several accumulated fixes too: `wb stop` no longer kills every supervisord process on a machine, only its own run's; the genesis cache no longer silently corrupts itself when copied across filesystems; and a missing `v12` profile parameter is now set. Separate workbench maintenance hardened the Hydra CI chain-check job - now failing on too few fully-adopted blocks, un-adopted blocks, or process errors - and added a trace-namespace consistency check ([cardano-node PR#6787]).  

### Leios

Our Leios workload generator `tx-centrifuge` has been published as its own open-source repository, [ican-group/tx-centrifuge] - a standalone, protocol-agnostic high-performance load generator built on the team's Pull-Fiction library. It has now been equipped with a Plutus minting builder, catching up to what `tx-generator` already offers for Praos benchmarks, and keeps pace with the latest `leios-prototype` release candidates as they land.  


[References for Benchmarking]: # 
[Performance report for 11.2.4]: https://updates.cardano.intersectmbo.org/reports/2026-12-performance-11.2.4

[References for Development]: # 
[cardano-node PR#6816]: https://github.com/IntersectMBO/cardano-node/pull/6816

[References for Tracing]: # 
[cardano-node PR#6782]: https://github.com/IntersectMBO/cardano-node/pull/6782
[cardano-node PR#6664]: https://github.com/IntersectMBO/cardano-node/pull/6664

[References for Infrastructure]: # 
[cardano-node PR#6776]: https://github.com/IntersectMBO/cardano-node/pull/6776
[cardano-node PR#6789]: https://github.com/IntersectMBO/cardano-node/pull/6789
[cardano-node PR#6794]: https://github.com/IntersectMBO/cardano-node/pull/6794
[cardano-node PR#6802]: https://github.com/IntersectMBO/cardano-node/pull/6802
[cardano-node PR#6787]: https://github.com/IntersectMBO/cardano-node/pull/6787

[References for Leios]: # 
[ican-group/tx-centrifuge]: https://github.com/ican-group/tx-centrifuge

