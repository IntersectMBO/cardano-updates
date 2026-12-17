---
title: Consensus Team Update
slug: 2026-12-15-consensus
authors: dnadales
tags: [consensus]
hide_table_of_contents: false
---

## High level summary

- Leios implementation on `main` (Treasury Funding Initiative 4: Ouroboros Leios Implementation):
    - The node now runs the full life of an endorser block, from forging to voting:
        - Block producers now vote. A block producer validates the endorser block that its tip announces, and then signs a vote with its BLS keys. A pool can hold several keys, so it can rotate a key without a gap in its votes ([#2529](https://github.com/IntersectMBO/ouroboros-consensus/pull/2529)).
        - The node now prepares its next block before its leader slot begins, and forges it when the slot starts. A block that certifies an endorser block carries no transactions of its own ([#2558](https://github.com/IntersectMBO/ouroboros-consensus/pull/2558)). We updated the Leios design document to match ([ouroboros-leios#1171](https://github.com/input-output-hk/ouroboros-leios/pull/1171)).
        - The node now emits the same Leios traces as the prototype. Operators and testers can follow one endorser block from forging, through relays and votes, to its certificate ([#2559](https://github.com/IntersectMBO/ouroboros-consensus/pull/2559)).
        - We added a ThreadNet test suite for Leios. ThreadNet runs several simulated nodes in one process and checks that they agree on the chain ([#2402](https://github.com/IntersectMBO/ouroboros-consensus/pull/2402)).
    - Performance:
        - Relays now store a fetched endorser block much faster. Inserting a block into the transaction cache took time that grew with the square of its number of transactions. On a test network, the median insert time on a relay dropped from 412 ms to 30 ms ([#2557](https://github.com/IntersectMBO/ouroboros-consensus/pull/2557)).
    - Robustness:
        - A formal model of LeiosFetch in Agda found a race condition, and we fixed it. If a thread was cancelled at the wrong time, the node could announce one endorser block twice, and peers then disconnect. A new test reproduces the race ([#2574](https://github.com/IntersectMBO/ouroboros-consensus/pull/2574)).
        - The node now rejects a vote at once if it claims a committee seat that does not exist ([#2584](https://github.com/IntersectMBO/ouroboros-consensus/pull/2584)).
        - The node no longer fetches an endorser block that references a transaction larger than the maximum transaction size. The ledger will reject such a transaction, so fetching it only costs bandwidth ([#2581](https://github.com/IntersectMBO/ouroboros-consensus/pull/2581)).
        - The mempool now counts the reference scripts of sub-transactions, as the Dijkstra ledger rules do. Before this fix, a forged block could exceed the reference script limits ([#2580](https://github.com/IntersectMBO/ouroboros-consensus/pull/2580)).
    - Protocols and keys:
        - LeiosFetch now uses a sparse bitmap to say which transactions a node requests. This changes the wire format of the mini-protocol ([#2541](https://github.com/IntersectMBO/ouroboros-consensus/pull/2541)).
        - Clients that connect with node-to-client version 24 can use two new queries, `GetStakePoolState` and `GetLeiosCommittee` ([#2572](https://github.com/IntersectMBO/ouroboros-consensus/pull/2572)).
        - We moved to the latest `cardano-base` and ledger. They decode BLS keys in uncompressed form and slightly change the proof of possession API ([#2588](https://github.com/IntersectMBO/ouroboros-consensus/pull/2588)).
- Maintenance and support (Treasury Funding Initiative 17: Maintenance and Support):
    - Reads of the mempool state no longer take a lock ([#2582](https://github.com/IntersectMBO/ouroboros-consensus/pull/2582)).
