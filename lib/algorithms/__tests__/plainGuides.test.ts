import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAIN_ALGORITHM_GUIDES } from '../plainGuides';
import { ALL_ALGORITHMS, getAlgorithmBySlug } from '../registry';

test('PLAIN_ALGORITHM_GUIDES covers all 56 algorithms cleanly with no missing or orphan slugs', () => {
  const registrySlugs = ALL_ALGORITHMS.map((a) => a.slug);
  const guideSlugs = Object.keys(PLAIN_ALGORITHM_GUIDES);

  assert.equal(registrySlugs.length, 56);
  assert.equal(guideSlugs.length, 56);

  for (const slug of registrySlugs) {
    const guide = PLAIN_ALGORITHM_GUIDES[slug];
    assert.ok(guide, `Missing plain-English guide for algorithm slug: ${slug}`);
    assert.ok(guide.overview.trim().length >= 30, `Overview too short for ${slug}`);
    assert.ok(
      guide.howItWorks.length >= 3 && guide.howItWorks.length <= 6,
      `Expected 3-6 simple steps for ${slug}, got ${guide.howItWorks.length}`
    );
    for (const step of guide.howItWorks) {
      assert.ok(step.trim().length >= 15, `Step text too brief in ${slug}`);
    }
    assert.ok(guide.rules.length >= 2, `Expected >= 2 highlighted rules for ${slug}`);
    for (const rule of guide.rules) {
      assert.ok(rule.title.trim().length >= 4, `Rule title missing in ${slug}`);
      assert.ok(rule.detail.trim().length >= 15, `Rule detail too brief in ${slug}`);
    }
    assert.ok(guide.keyTakeaway.trim().length >= 20, `Key takeaway too brief for ${slug}`);
  }

  for (const slug of guideSlugs) {
    assert.ok(getAlgorithmBySlug(slug), `Orphan guide slug with no matching algorithm: ${slug}`);
  }
});
