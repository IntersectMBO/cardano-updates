---
title: Benchmarking -- Node 11.2.4
slug: 2026-12-performance-11.2.4
authors: mgmeier
tags: [benchmarking-reports]
hide_table_of_contents: false
---

## Setup

As part of the release benchmarking cycle, we're comparing benchmarking runs for 3 different versions of `cardano-node`:
* `11.1.1` - the Node 11.1 performance baseline
* `11.2.1` - the Node 11.2 performance baseline - for reference only
* `11.2.4` - the recent 11.2 Mainnet release

For this benchmark, we're gathering various metrics under 2 different workloads:
1. _value-only_: Each txn consumes 2 inputs and creates 2 outputs, updating the UTxO set. Full blocks (> 80kB) exclusively; high submission pressure (TPS > 10).
2. _Plutus_: Each txn contains a Plutus script exhausting the per-tx execution budget. Small blocks (< 3kB) exclusively; low submission pressure (TPS < 1).

Benchmarking is performed on a cluster of 52 block producing nodes spread across 3 different AWS regions, interconnected using a static, restricted topology. All runs
were performed in the Conway era using the in-memory LedgerDB backend; the binaries were built with GHC9.6.7.


## Observations

These benchmarks are about evaluating specific corner cases in a constrained environment that allows for reliable reproduction of results; they're not trying to directly recreate the operational conditions on Mainnet.  

### Resource Usage

1. Process CPU usage diverges by workload for `11.2.4`, unlike the moderate decrease seen in `11.2.1`: under saturation it _increases_ by 8% (Mutator +9%, GC CPU +6%); under Plutus workload it stays practically unchanged (+0.4%). The saturation-workload increase tracks a markedly higher transaction throughput rather than a regression -- see Transaction Processing below.
2. Memory footprint _decreases considerably_, continuing the improvement already measured in `11.2.1`: Kernel RSS by -1.12 GiB or 14% under saturation (-0.59 GiB or 8% under Plutus), and the RTS live GC dataset by -0.98 GiB or 24% (-0.87 GiB or 25% under Plutus).
3. Allocation-side metrics follow the same workload split as Process CPU usage: under saturation, RTS allocation rate _increases_ by 3% and Minor GCs by 5% (both had decreased under `11.2.1`), again tracking the higher transaction volume; under Plutus workload both stay close to `11.2.1`'s small decrease (-2% and -1% respectively).
4. Major GCs _increase slightly_ under both workloads for `11.2.4` (+14% each); `11.2.1` showed a matching +14% under saturation, but no change under Plutus. The absolute count remains a small fraction of a major GC per iteration either way.

Caveat: Individual metrics can't be evaluated in isolate; the resource usage profile as a whole provides insight into the system's performance and responsiveness.

### Forging Loop

1. Under saturation workload, Mempool snapshotting _improves_ further to 2.4ms or 6% (`11.2.1`: 5%), and Ledger ticking returns to baseline (0%, versus `11.2.1`'s +4% regression); net, 'Slot start to announced' _improves_ by 2.2ms or 3% (`11.2.1`: 1%). Every other forge-loop stage moves by under 0.5ms.
2. Under Plutus workload, 'Slot start to announced' _improves_ by 1.1ms or 5% (`11.2.1`: flat), driven mainly by Ledger ticking easing 4% (`11.2.1`: +3%); Mempool snapshotting stays 18% faster, unchanged from `11.2.1`, off a sub-millisecond base.

The metric _'Slot start to announced'_ (see in attachments) is cumulative, and demonstrates how far into a slot the block producing node first announces the new header.

### Peer propagation

1. Block Fetch duration _improves further_ on both workloads: by 22.9ms or 6% under saturation (`11.2.1`: 4%), and by 5.8ms or 4% under Plutus workload (same as `11.2.1`).
2. Every other individual peer-propagation metric only moves by under 2ms in either direction on both workloads.

### End-to-end propagation

This metric encompasses block diffusion and adoption across specific percentages of the benchmarking cluster, with 0.80 adoption meaning adoption on 80% of all cluster nodes.  

1. Under saturation workload, cluster adoption _improves_ by 7% - 9% (~75-91ms) from the 80th centile upward, in line with `11.2.1`.
2. Under Plutus workload, cluster adoption _improves_ by 8% - 9% from the 80th centile upward, growing towards the tail (-9% or -50ms at the 100th centile), matching `11.2.1`.

### Other

1. The `11.1` ledger-snapshot memory issue remains closed in `11.2.4`. 'Live after majGC, during' -- the live-memory peak while a snapshot is being written -- now sits only ~70 MiB above 'Live after majGC, outside' -- the non-snapshot baseline -- under saturation (`11.2.1`: ~28 MiB), and ~34 MiB above under Plutus workload (`11.2.1`: a slightly negative gap); both a small fraction of `11.1.1`'s ~479 MiB and ~424 MiB gaps. Taking a ledger snapshot no longer visibly grows live memory by about the snapshot's own size.
2. Transaction processing diverges sharply by workload. Under saturation workload, `11.2.4` processes noticeably more transactions than `11.1.1` (`11.2.1` had, if anything, processed 2% fewer): Txns processed _increases_ by 18% (+74029) and accepted by 10%, though rejected transactions grow faster still (+44%), pushing the reject ratio from 22% to 28% -- more redundant transaction exchange between mempools across the network, now occurring more promptly. The extra volume comes at a lower cost per transaction, though: Proc CPU ÷ txns _improves_ by 11% (Mut CPU ÷ txns -10%, GC CPU ÷ txns -14%) -- the other side of the Process CPU usage increase noted under Resource Usage. Under Plutus workload, transaction processing metrics show no notable change, as with `11.2.1`.

### Conclusion

1. `11.2.4` carries over the considerable _decrease_ in memory footprint already measured against `11.2.1`: Kernel RSS by 14% under saturation (8% under Plutus) and the RTS live GC dataset by 24% (25% under Plutus) relative to `11.1.1`; the ledger-snapshot memory regression closed since `11.2.1` remains closed in the Mainnet release.
2. Under saturation workload, `11.2.4` handles substantially more transaction volume than `11.1.1`, at a lower CPU cost per transaction (Proc CPU ÷ txns -11%) even though overall Process CPU usage rises (+8%) alongside that extra volume -- a sign of improved efficiency rather than a regression. Under Plutus workload, both CPU usage and per-transaction cost stay essentially unchanged.
3. Block diffusion and adoption performance improves further under both workloads, tracking the gains already seen in `11.2.1`.
4. `11.2.4` does not exhibit any performance regressions over `11.1.1`. As always, it is worth bearing in mind that these benchmarks are designed to amplify trends: at Mainnet's load and connectivity, the observed effects will be less prominent.

## Attachments

Full comparison for _value-only workload_, PDF downloadable [here](../static/pdf/benchmarking/release-11.2.4.value-only.pdf).

Full comparison for _Plutus workload_, PDF downloadable [here](../static/pdf/benchmarking/release-11.2.4.plutus.pdf).  

