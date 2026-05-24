# AI Analysis Logic & Candidate Evaluation Pipeline (v2.0)

This document outlines the current AI analyzing logic used to evaluate candidates against a Job Description. It is designed to provide complete transparency to the Product team on how labels (e.g., "Strong Hire", "Pass") are generated and what mathematical weights are applied.

## 1. Architectural Philosophy

The pipeline is designed with a **Deterministic Scoring Engine**. The LLM (AI) is used purely for **extraction and synthesis**, but it *never* makes the final hiring decision. All final scoring and labelling decisions are done using pure math and hard-coded rules.

The pipeline runs in three main stages:

* **Stage 1 (Parallel Extraction):** The AI reads the resume and JD, and independently extracts Technical Skills, Behavioral Patterns, and Risk Factors.
* **Stage 2 (Deterministic Engine):** Python code takes the extracted data, applies mathematical weights, deducts penalties, checks "Hard Gates", and generates a final numeric score and hiring label.
* **Stage 3 (Synthesis):** The AI reads the Stage 2 numeric scores and generates an executive summary and interview questions based *strictly* on the deterministic outcome. It cannot override the verdict.

---

## 2. Stage 1: AI Data Extraction

The AI extracts data in three parallel streams:

1. **Stage 1A (Tech & Identity):** Extracts target role, candidate title, evaluated skills (with a proficiency level), and missing critical skills.
2. **Stage 1B (Behavior & Role Fit):** Evaluates authenticity, corporate vs startup fit, execution vs architect leanings, ownership, and transition capability.
3. **Stage 1C (Hiring & Retention Risk):** Evaluates joining risk, attrition risk, instability risk, and cultural risk as `Low`, `Medium`, or `High`.

---

## 3. Stage 2: Deterministic Scoring (The Core Logic)

This is the exact mathematical logic applied to the data extracted in Stage 1.

### A. Skill Score Computation
Only **REQUIRED** skills (as per the JD) are used for the base score.
* **Base points:** `Expert` = 95, `Advanced` = 80, `Intermediate` = 60, `Beginner` = 30, `N/A` = 0.
* **Bonus Points:** +3 points per bonus skill identified (capped at +10 points).
* **Ramp-up Penalty:** Points are deducted based on estimated ramp-up time:
  * 1-4 weeks: -0 pts
  * 2 months: -5 pts
  * 3 months: -15 pts
  * 3-6 months: -25 pts
  * 6+ months: -40 pts

### B. Role Fit Score
* Calculates the average of three behavioral dimensions: **Ownership + Learning + Transition**.
* **Penalty:** Deducts 5 points per *Required* missing skill (capped at -15).

### C. Stability & Authenticity Score
* **Stability:** Averages the Attrition Risk and Instability Risk (`Low risk` = 85, `Medium` = 55, `High` = 20).
* **Authenticity:** Starts at 100. Deducts 8 points for every behavioral "red flag" or suspicious pattern found by the AI.

### D. Seniority Penalty (Level Fit)
If the Job Description is for a senior role (e.g., Senior, Lead, Director) but the candidate's current title lacks seniority indicators, a **15-point penalty** is applied.

---

## 4. Predictive Metrics

These are the final composite metrics shown on the dashboard:

* **Success Probability:** `(65% × Skill Score) + (35% × Role Fit Score)`
* **Retention Probability:** `(75% × Stability Score) + (25% × Transition Score)`
* **Overall Confidence:** Average of the AI's self-reported confidence across the 3 extraction stages. (Capped to 75% for borderline candidates so the system doesn't sound arrogantly certain).

---

## 5. Hard Gate Rules (Auto-Rejections)

Before granting a positive label, the candidate must pass these "Hard Gates". If any gate is triggered, the recommendation is automatically downgraded to **Pass**.

1. **Gate: Skill Gaps** ➔ Target role is Senior AND candidate is missing ≥ 3 required skills.
2. **Gate: Attrition** ➔ Attrition risk is `High` AND there is a Seniority Penalty.
3. **Gate: Role Fit** ➔ Fundamental Role Fit Score is < 45.
4. **Gate: Success Probability** ➔ Success Probability is < 50% AND there are ≥ 2 required gaps.

---

## 6. Final Recommendation Labels

If no hard gates are triggered, the final label is assigned linearly:

| Condition | Label | Meaning |
| :--- | :--- | :--- |
| Success Prob ≥ 75% **AND** Gaps ≤ 2 **AND** Seniority Penalty ≤ 20 | **Strong Hire** | Top tier candidate, fully aligns with JD. |
| Role Fit ≥ 60 **AND** Seniority Penalty > 20 | **Hire (Level Down)** | Can do the work well, but currently lacks the title/seniority requested. |
| Success Prob ≥ 50% | **Borderline / Consider** | Meets minimum thresholds but has notable gaps. |
| *Fails any condition above or hits a Hard Gate* | **Pass** | Not recommended. |

---

## 7. Recommendations for Product Team

If the Product team wants to tune the strictness of the AI, the following variables in `app/services/recruiter_ai/pipeline.py` are the easiest to adjust:
1. **`PROFICIENCY_TO_SCORE`**: Adjust the point values given for `Advanced` vs `Intermediate`.
2. **Success Probability Weights**: Change the `65/35` split between Hard Skills and Soft Skills (Role Fit).
3. **Hard Gates**: Add new strict gates (e.g. *Reject if Stability is < 40*).
4. **Label Thresholds**: Lower the `75%` requirement for "Strong Hire" if the system is rejecting too many good candidates.
