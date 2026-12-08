import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BILLING_CATALOG,
  KAROPAY_DEFAULT_API_BASE,
  applyBillingRewardsToPlayer,
  applyVipRewardBonus,
  getBillingProductById,
  isSafeKaroPayCheckoutUrl,
  resolveSafeKaroPayBaseUrl,
  verifyKaroPaySessionAgainstOrder,
} from './billing';
import { createInitialPlayerState } from './rules';

test('resolveSafeKaroPayBaseUrl strictly enforces HTTPS and KaroPay host allowlist', () => {
  assert.equal(resolveSafeKaroPayBaseUrl(undefined), KAROPAY_DEFAULT_API_BASE);
  assert.equal(resolveSafeKaroPayBaseUrl('https://karopay.karon.jp/'), 'https://karopay.karon.jp');
  // Block SSRF / non-HTTPS / spoofing hosts
  assert.equal(resolveSafeKaroPayBaseUrl('http://karopay.karon.jp'), KAROPAY_DEFAULT_API_BASE);
  assert.equal(resolveSafeKaroPayBaseUrl('https://evil.example.com'), KAROPAY_DEFAULT_API_BASE);
  assert.equal(resolveSafeKaroPayBaseUrl('http://127.0.0.1:8080'), KAROPAY_DEFAULT_API_BASE);
  assert.equal(resolveSafeKaroPayBaseUrl('https://karopay.karon.jp.evil.com'), KAROPAY_DEFAULT_API_BASE);
});

test('isSafeKaroPayCheckoutUrl allows only HTTPS KaroPay checkout/pay paths', () => {
  assert.equal(isSafeKaroPayCheckoutUrl('https://karopay.karon.jp/checkout/kcs_abc123'), true);
  assert.equal(isSafeKaroPayCheckoutUrl('https://karopay.karon.jp/pay/12345'), true);
  assert.equal(isSafeKaroPayCheckoutUrl('http://karopay.karon.jp/checkout/kcs_abc123'), false);
  assert.equal(isSafeKaroPayCheckoutUrl('javascript:alert(1)'), false);
  assert.equal(isSafeKaroPayCheckoutUrl('https://evil.example.com/checkout/kcs_abc123'), false);
  assert.equal(isSafeKaroPayCheckoutUrl('https://karopay.karon.jp/admin'), false);
});

test('verifyKaroPaySessionAgainstOrder enforces paid status, exact amount, reference, and sessionId', () => {
  const order = {
    orderId: 'aeth_1234567890abcdef',
    amount: 300,
    sessionId: 'kcs_valid_session_1',
  };

  assert.deepEqual(
    verifyKaroPaySessionAgainstOrder(order, {
      id: 'kcs_valid_session_1',
      status: 'paid',
      amount: 300,
      clientReferenceId: 'aeth_1234567890abcdef',
    }),
    { validPaid: true, reason: 'OK' }
  );

  // Unpaid status rejected
  assert.equal(
    verifyKaroPaySessionAgainstOrder(order, {
      id: 'kcs_valid_session_1',
      status: 'open',
      amount: 300,
      clientReferenceId: 'aeth_1234567890abcdef',
    }).validPaid,
    false
  );

  // Tampered amount rejected
  assert.deepEqual(
    verifyKaroPaySessionAgainstOrder(order, {
      id: 'kcs_valid_session_1',
      status: 'paid',
      amount: 1,
      clientReferenceId: 'aeth_1234567890abcdef',
    }),
    { validPaid: false, reason: 'AMOUNT_MISMATCH' }
  );

  // Reference mismatch rejected
  assert.deepEqual(
    verifyKaroPaySessionAgainstOrder(order, {
      id: 'kcs_valid_session_1',
      status: 'paid',
      amount: 300,
      clientReferenceId: 'aeth_other_order_id',
    }),
    { validPaid: false, reason: 'REFERENCE_MISMATCH' }
  );

  // Session ID mismatch rejected
  assert.deepEqual(
    verifyKaroPaySessionAgainstOrder(order, {
      id: 'kcs_different_session',
      status: 'paid',
      amount: 300,
      clientReferenceId: 'aeth_1234567890abcdef',
    }),
    { validPaid: false, reason: 'SESSION_ID_MISMATCH' }
  );
});

test('applyBillingRewardsToPlayer grants rewards idempotently and preserves higher VIP tier', () => {
  const initial = createInitialPlayerState();
  const starter = getBillingProductById('starter_pack')!;
  assert.ok(starter);
  assert.equal(starter.amount, 500);

  const first = applyBillingRewardsToPlayer(initial, starter, 'aeth_order_0001');
  assert.equal(first.applied, true);
  assert.equal(first.updatedPlayer.gold, initial.gold + 45000);
  assert.equal(first.updatedPlayer.stones, initial.stones + 150);
  assert.equal(
    first.updatedPlayer.combatItems?.item_hi_potion,
    (initial.combatItems?.item_hi_potion || 0) + 25
  );

  // Re-applying the same orderId must be a no-op
  const duplicate = applyBillingRewardsToPlayer(first.updatedPlayer, starter, 'aeth_order_0001');
  assert.equal(duplicate.applied, false);
  assert.equal(duplicate.updatedPlayer.gold, first.updatedPlayer.gold);

  // Activate monthly VIP (+25%), then upgrade to Royal VIP (+35%)
  const monthlyVip = getBillingProductById('vip_monthly_pass')!;
  const royalVip = getBillingProductById('vip_royal_permanent')!;
  assert.equal(monthlyVip.amount, 1000);
  assert.equal(royalVip.amount, 15000);

  const afterMonthly = applyBillingRewardsToPlayer(
    first.updatedPlayer,
    monthlyVip,
    'aeth_order_vip_1',
    'ksub_123'
  );
  assert.equal(afterMonthly.updatedPlayer.vipPass?.active, true);
  assert.equal(afterMonthly.updatedPlayer.vipPass?.goldBonusPct, 25);
  assert.equal(afterMonthly.updatedPlayer.vipPass?.subscriptionId, 'ksub_123');
  // VIP passes must NOT auto-unlock the $50,000 Season 1 Royal Pass
  assert.equal(Boolean(afterMonthly.updatedPlayer.royalPass?.unlockedRoyal), false);

  const afterRoyal = applyBillingRewardsToPlayer(
    afterMonthly.updatedPlayer,
    royalVip,
    'aeth_order_vip_2'
  );
  assert.equal(afterRoyal.updatedPlayer.vipPass?.goldBonusPct, 35);
  assert.equal(afterRoyal.updatedPlayer.vipPass?.expBonusPct, 35);
  assert.ok(afterRoyal.updatedPlayer.unlockedTitles?.includes('ロイヤルVIP'));
  assert.equal(Boolean(afterRoyal.updatedPlayer.royalPass?.unlockedRoyal), false);

  // Re-buying monthly VIP must not downgrade Royal VIP bonus
  const afterMonthlyAgain = applyBillingRewardsToPlayer(
    afterRoyal.updatedPlayer,
    monthlyVip,
    'aeth_order_vip_3'
  );
  assert.equal(afterMonthlyAgain.updatedPlayer.vipPass?.goldBonusPct, 35);
});

test('applyVipRewardBonus scales positive rewards and leaves zero/unboosted unchanged', () => {
  assert.equal(applyVipRewardBonus(1000, 0), 1000);
  assert.equal(applyVipRewardBonus(1000, undefined), 1000);
  assert.equal(applyVipRewardBonus(1000, 25), 1250);
  assert.equal(applyVipRewardBonus(1000, 35), 1350);
  assert.equal(applyVipRewardBonus(0, 35), 0);
});

test('BILLING_CATALOG products match updated KaroPay pricing and valid IDs', () => {
  assert.ok(BILLING_CATALOG.length >= 7);
  const expectedAmounts: Record<string, number> = {
    starter_pack: 500,
    refine_stone_pack: 750,
    royal_casino_shard_pack: 1000,
    starlight_legend_pack: 2500,
    vip_monthly_pass: 1000,
    vip_royal_permanent: 15000,
    royal_pass_s1: 50000,
  };
  for (const [id, expected] of Object.entries(expectedAmounts)) {
    const product = getBillingProductById(id);
    assert.ok(product, `missing product ${id}`);
    assert.equal(product!.amount, expected, `price mismatch for ${id}`);
  }
  for (const product of BILLING_CATALOG) {
    assert.ok(Number.isInteger(product.amount) && product.amount > 0);
    assert.equal(getBillingProductById(product.id)?.id, product.id);
  }
});
