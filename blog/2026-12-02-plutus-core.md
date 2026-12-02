---
title: Plutus Core Team Update
slug: 2026-12-02-plutus-core
authors: zliu41
tags: [plutus-core]
hide_table_of_contents: false
---

## High level summary

The Plutus team has published release 1.73.0.0, which is ready for integration into node version 12 and includes further evaluator improvements and progress on the Agda metatheory.
We've formalized arrays, bytestrings, `Data` and `Value`, together with properties of their operations.
The new bytestring and `Value` definitions are not yet integrated into the Agda CEK machine; that integration is planned for subsequent milestones.

Conformance testing has also been extended.
A new `generate-conformance-tests` tool produces reproducible test cases from the existing integer, bitwise and BLS12-381 property tests, including expected results and execution budgets.
The Agda runner now also checks the existing `multiIndexArray` and CIP-0168 `Value` conformance cases.

Other than these, the `uplc` tool now has a linter for suggesting optimizations that cannot safely be applied automatically, initially recommending Boolean casing in place of `ifThenElse`.
We've also improved builtin hoisting, recalibrated `unionValue` to charge the same CPU cost in either argument order, and added a user guide for `BuiltinValue`.

Work in progress includes further CEK and deserialization optimizations, symmetric costing for bitwise builtins, and certification of the case-of-case pass.

## Key Pull Requests Merged

- [Metatheory: implement BuiltinArray](https://github.com/IntersectMBO/plutus/pull/8026)
- [An Agda ByteString library and Cardano builtins](https://github.com/IntersectMBO/plutus/pull/8038)
- [Agda formalization of Value](https://github.com/IntersectMBO/plutus/pull/8048)
- [Add Agda CByteString and fix the writeBits input bound](https://github.com/IntersectMBO/plutus/pull/8064)
- [Prototype conformance property test generator](https://github.com/IntersectMBO/plutus/pull/8056)
- [Run the CIP-0168 conformance tests through the Agda CEK machine](https://github.com/IntersectMBO/plutus/pull/8039)
- [Enable multiIndexArray Agda conformance tests](https://github.com/IntersectMBO/plutus/pull/8057)
- [Add a linter to the uplc CLI tool](https://github.com/IntersectMBO/plutus/pull/8047)
- [Hoist a builtin only if it may be called multiple times](https://github.com/IntersectMBO/plutus/pull/8045)
- [Recalibrate unionValue CPU costs symmetrically](https://github.com/IntersectMBO/plutus/pull/8052)
- [Avoid allocating error thunks during CEK variable lookup](https://github.com/IntersectMBO/plutus/pull/7989)
- [Replace Vector with Array for case branches](https://github.com/IntersectMBO/plutus/pull/7994)
- [Apply ByteString bounds across builtin semantics variants](https://github.com/IntersectMBO/plutus/pull/8059)
- [Document the BuiltinValue builtins](https://github.com/IntersectMBO/plutus/pull/8041)

## Pull Requests In Progress

- [Inline restricting in the CEK machine](https://github.com/IntersectMBO/plutus/pull/8078)
- [Inline UPLC term and program decoders](https://github.com/IntersectMBO/plutus/pull/8077)
- [Charge the same for swapped bitwise operands and test cost symmetry](https://github.com/IntersectMBO/plutus/pull/8061)
- [Certifier: case-of-case pass](https://github.com/IntersectMBO/plutus/pull/8023)