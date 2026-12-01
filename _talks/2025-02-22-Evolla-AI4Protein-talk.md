---
lang: en
translation_key: talk.evolla
title: "Evolla: Decoding Protein Molecular Language"
collection: talks
type: "Talk"
language: zh
permalink: /talks/Evolla-AI4Protein
venue: "AI4Protein Community Seminar, online"
date: 2025-02-22
location: "Online"
link: "https://www.bilibili.com/video/BV1NAPueqEJr"
excerpt: "Invited talk for the AI4Protein community on Evolla, a protein-to-text multimodal LLM trained on 546M protein Q&A pairs. AI4Protein 社区邀请报告：Evolla 蛋白质多模态大语言模型与功能推理。"
---

Invited by the [AI4Protein](https://mp.weixin.qq.com/s/PgbhpmrcL3cwSElslDSymA) community.

Presented by Xibin Zhou (周禧彬).

[See my Transformers integration case study]({{ '/publication/Evolla' | locale_url: page.lang }}#engineering) · [Contact Xibin Zhou]({{ '/' | locale_url: page.lang }}#contact)

Abstract: Sequence determines structure, and structure determines function. Recent advances in sequencing and structure prediction (e.g., AlphaFold) have made it possible to obtain protein sequences and structures at scale. A natural next question is how to derive textual, functional descriptions directly from protein sequence and structure. Evolla is a protein-to-text multimodal large language model trained on 546 million (protein, question, answer) triplets, comprising over 150 billion word tokens. After pretraining, Evolla is further refined with Direct Preference Optimization (DPO) and Retrieval-Augmented Generation (RAG). We also introduce Instructional Response Space (IRS) for evaluation; on EC number classification, Evolla-10B performs comparably to CLEAN, demonstrating strong functional inference capability.

Related resources: [GitHub](https://github.com/westlake-repl/Evolla) · [Demo](http://www.chat-protein.com/)

Recording: [Bilibili](https://www.bilibili.com/video/BV1NAPueqEJr)
