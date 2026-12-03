---
title: Mastery Math Progression
description: An interactive knowledge graph of 25 math topics from 3rd-grade arithmetic to AP Calculus BC, with mastery states, active-learning practice, spaced-repetition reviews and exportable Diamond Age lesson plans.
quality_score: 85
image: /sims/mastery-math-progression/mastery-math-progression.png
og:image: /sims/mastery-math-progression/mastery-math-progression.png
twitter:image: /sims/mastery-math-progression/mastery-math-progression.png
social:
   cards: false
---

# Mastery Math Progression

<iframe src="main.html" height="752px" width="100%" scrolling="no"></iframe>

[Run the Mastery Math Progression MicroSim Fullscreen](./main.html){ .md-button .md-button--primary }
<br/>
[Edit in the p5.js Editor](https://editor.p5js.org/)

Place the following line in your website to include this MicroSim in your course.

```html
<iframe src="https://dmccreary.github.io/microsims/sims/mastery-math-progression/main.html" height="752px" width="100%" scrolling="no"></iframe>
```

## About This MicroSim

Math Academy has shared a knowledge graph of about 3,000 math topics, from 4th grade to university
level, and credits it with letting a third-grader finish six years of math in one year and earn a 5
on the AP Calculus exam. A graph that large is hard to read. This MicroSim shrinks the same idea to
25 topics so you can see how it works.

- **Nodes** are topics. **Arrows** point from a prerequisite to the topic that depends on it.
- **Columns** are course bands, from Grades 3-4 through Algebra, Geometry and Precalculus to
  AP Calculus AB and BC. The colored column headers are the legend.
- **Mastery states** use shape, fill, border and an icon, so they never depend on color alone:

| State | How it looks | Meaning |
|-------|--------------|---------|
| Locked | Gray, dashed border, padlock | At least one prerequisite is not mastered |
| Available | Hollow ring in the band color | Every prerequisite is mastered; ready to learn |
| In progress | Partly filled pie | Some practice answers are correct |
| Mastered | Solid fill with a check mark | Three correct answers; dependent topics unlock |
| Review due | Mastered plus a dashed halo and clock badge | Spaced-repetition review is due today |

## How to Use

1. **Click a topic.** The panel below the graph shows its prerequisites and a practice question.
   Click an answer, or press **1** to **4**. Feedback appears at once with a one-sentence explanation.
   Click the topic again (or press **N**) for another question.
2. **Master it.** Three correct practice answers master a topic. Mastery unlocks every topic whose
   prerequisites are now all mastered.
3. **Progress slider.** Builds a demo learner who has mastered the first N topics in prerequisite
   order, one every two days, and has started the next one.
4. **Next Day.** Moves the simulated clock forward. Mastered topics come back for review after 1, 3,
   7, 14 and 30 days. A correct review lengthens the interval; a missed review shortens it.
5. **Export Lesson Plan.** Downloads a Markdown lesson plan for the selected topic, or for the
   learner's current frontier when nothing is selected (review-due topics first, then in-progress,
   then available).
6. **Reset.** Starts a new learner on day 1 with nothing mastered.

## The Diamond Age Connection

In Neal Stephenson's *The Diamond Age*, Nell's Primer shapes each lesson around the one child using
it. The exported lesson plan is a small version of that idea: it is generated from this learner's
own knowledge graph, includes a snapshot of what they have mastered and what is due, warms up with
prerequisites they already own, and schedules reviews from their own spaced-repetition record.
A learning graph plus a record of mastery is what moves an intelligent textbook from Level 2.9 to
Level 3, where content is generated for one learner at one moment. See
[The Diamond Age of Learning](https://thediamondageoflearning.substack.com/).

## The Topic Graph

| Band | Topics |
|------|--------|
| Grades 3-4 | Multi-Digit Addition & Subtraction, Multiplication Facts, Intro to Fractions |
| Grade 5 | Long Division, Fraction Operations, Decimals |
| Prealgebra | Negative Numbers, Order of Operations, Ratios & Percents |
| Algebra 1 | Linear Equations, Slope & Lines, Exponents & Polynomials, Factoring Quadratics |
| Geometry | Pythagorean Theorem, Right-Triangle Trigonometry |
| Algebra 2 | Functions & Graphs, Exponentials & Logarithms |
| Precalculus | Limits, Unit Circle Trigonometry |
| Calculus AB | Derivatives, Chain Rule, Integrals, Fundamental Theorem of Calculus |
| Calculus BC | Parametric & Polar Curves, Taylor Series |

## Learning Objectives

After using this MicroSim, learners will be able to:

- **Explain** how prerequisite edges decide which topics a learner is ready to study
- **Identify** a learner's frontier, the topics whose prerequisites are all mastered
- **Describe** how expanding review intervals work and why a missed review shortens the interval
- **Apply** retrieval practice with immediate feedback to move a topic to mastery

## Lesson Plan

### Audience
Teachers, instructional designers and intelligent-textbook authors; students in grades 6-12 for the math itself.

### Duration
20-30 minutes

### Activities

1. **Predict (5 min).** With the slider at 0, ask: which topics must a 3rd-grader master before
   Derivatives? Trace the arrows backward, then click Derivatives to check the highlighted path.
2. **Practice (10 min).** Set the slider to 9. Practice Linear Equations until it is mastered and
   watch Slope & Lines unlock.
3. **Spaced review (5 min).** Press Next Day several times. Answer a review correctly and a review
   incorrectly, and compare how the next review day changes.
4. **Export and discuss (5-10 min).** Export a lesson plan with and without a topic selected. How
   would an AI tutor use the same learner snapshot to write the next lesson?

### Assessment
- Which topics are on the frontier right now, and why?
- Why does a missed review come back sooner than a passed one?

## References

- Alex Smith (Math Academy), [knowledge graph post on X](https://x.com/i/status/2074178148069949834)
- [The Diamond Age of Learning](https://thediamondageoflearning.substack.com/) by Dan McCreary
- [p5.js reference](https://p5js.org/reference/)
