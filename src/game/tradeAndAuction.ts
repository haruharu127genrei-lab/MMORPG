import {
  createEquipmentItem,
  ENCHANT_POOL,
  type EquipmentItem,
  type PlayerState,
  type PlayerTradeOffer,
} from './rules';

export const AUCTION_FEE_RATE = 0.05; // 5% auction house commission on successful sales
export const AUCTION_MIN_PRICE_GOLD = 100;
export const AUCTION_MAX_PRICE_GOLD = 9_999_999;
export const AUCTION_DURATION_OPTIONS_MIN = [10, 30, 60, 180] as const;

export type AuctionListingKind = 'equipment' | 'material';
export type AuctionListingStatus = 'active' | 'sold' | 'expired' | 'cancelled';

export interface AuctionBidEntry {
  bidderName: string;
  bidderKey: string;
  amount: number;
  at: number;
}

export interface AuctionListing {
  id: string;
  kind: AuctionListingKind;
  sellerName: string;
  sellerKey: string;
  item?: EquipmentItem;
  materialName?: string;
  materialQuantity?: number;
  startPriceGold: number;
  currentBidGold: number;
  minBidIncrement: number;
  buyoutPriceGold: number;
  bidCount: number;
  highestBidderName: string | null;
  highestBidderKey: string | null;
  bidHistory: AuctionBidEntry[];
  createdAt: number;
  endsAt: number;
  status: AuctionListingStatus;
  settledByWinner?: boolean;
  settledBySeller?: boolean;
  isNpcListing?: boolean;
  desc: string;
}

export function computeMinBidIncrement(priceGold: number): number {
  const safe = Math.max(AUCTION_MIN_PRICE_GOLD, Math.floor(priceGold));
  if (safe < 1000) return 50;
  if (safe < 5000) return 150;
  if (safe < 20000) return 500;
  return 1000;
}

export function getMinimumNextBid(listing: AuctionListing): number {
  if (listing.bidCount <= 0) {
    return Math.max(AUCTION_MIN_PRICE_GOLD, Math.floor(listing.startPriceGold));
  }
  const inc = Math.max(50, listing.minBidIncrement || computeMinBidIncrement(listing.currentBidGold));
  return Math.min(listing.buyoutPriceGold, listing.currentBidGold + inc);
}

export function formatAuctionRemaining(endsAt: number, nowMs: number = Date.now()): string {
  const diffSec = Math.floor((endsAt - nowMs) / 1000);
  if (diffSec <= 0) return '終了';
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) return `${hrs}時間${String(mins).padStart(2, '0')}分`;
  return `${mins}分${String(secs).padStart(2, '0')}秒`;
}

export function createInitialAuctionListings(nowMs: number = Date.now()): AuctionListing[] {
  const beeSword: EquipmentItem = {
    ...createEquipmentItem('weapon', 'SSS', '蜂王の黄金スティンガー・極', 'オークション出品'),
    atkBonus: 195,
    critBonus: 18,
    enchants: [ENCHANT_POOL[7], ENCHANT_POOL[4]],
  };
  const polarArmor: EquipmentItem = {
    ...createEquipmentItem('chest', 'SS', '極氷熊の純白剛革アーマー', 'オークション出品'),
    maxHpBonus: 720,
    atkBonus: 58,
    enchants: [ENCHANT_POOL[6], ENCHANT_POOL[2]],
  };
  const stagRing: EquipmentItem = {
    ...createEquipmentItem('accessory', 'S', '雷鹿の白銀リング', 'オークション出品'),
    atkBonus: 72,
    critBonus: 12,
    maxMpBonus: 180,
    enchants: [ENCHANT_POOL[3]],
  };

  return [
    {
      id: 'auc_npc_bee_sword',
      kind: 'equipment',
      sellerName: '名匠鍛冶師バルド',
      sellerKey: 'npc_baldo',
      item: beeSword,
      startPriceGold: 7500,
      currentBidGold: 8000,
      minBidIncrement: 500,
      buyoutPriceGold: 15500,
      bidCount: 1,
      highestBidderName: '冒険者カイ',
      highestBidderKey: 'npc_kai',
      bidHistory: [{ bidderName: '冒険者カイ', bidderKey: 'npc_kai', amount: 8000, at: nowMs - 240_000 }],
      createdAt: nowMs - 600_000,
      endsAt: nowMs + 45 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: '蜂王の硬質毒針と黄金ローヤルゼリーで鍛え上げたSSS級大剣',
    },
    {
      id: 'auc_npc_polar_armor',
      kind: 'equipment',
      sellerName: '雪原の狩人シルヴィ',
      sellerKey: 'npc_sylvi',
      item: polarArmor,
      startPriceGold: 4800,
      currentBidGold: 4800,
      minBidIncrement: 250,
      buyoutPriceGold: 9800,
      bidCount: 0,
      highestBidderName: null,
      highestBidderKey: null,
      bidHistory: [],
      createdAt: nowMs - 300_000,
      endsAt: nowMs + 60 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: 'ポーラーベアの剛革を贅沢に使った高耐久SS胸防具',
    },
    {
      id: 'auc_npc_royal_jelly',
      kind: 'material',
      sellerName: '養蜂ギルド長ミエル',
      sellerKey: 'npc_miel',
      materialName: '黄金ローヤルゼリー',
      materialQuantity: 4,
      startPriceGold: 1300,
      currentBidGold: 1450,
      minBidIncrement: 150,
      buyoutPriceGold: 2900,
      bidCount: 1,
      highestBidderName: '錬金術師ルナ',
      highestBidderKey: 'npc_luna',
      bidHistory: [{ bidderName: '錬金術師ルナ', bidderKey: 'npc_luna', amount: 1450, at: nowMs - 120_000 }],
      createdAt: nowMs - 400_000,
      endsAt: nowMs + 25 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: '神域・神話クラフトに必須の上位蜂系ドロップ遺品×4個セット',
    },
    {
      id: 'auc_npc_spirit_fang',
      kind: 'material',
      sellerName: '獣狩り団長ガルド',
      sellerKey: 'npc_gald',
      materialName: '霊獣の魔導牙',
      materialQuantity: 5,
      startPriceGold: 1600,
      currentBidGold: 1600,
      minBidIncrement: 150,
      buyoutPriceGold: 3600,
      bidCount: 0,
      highestBidderName: null,
      highestBidderKey: null,
      bidHistory: [],
      createdAt: nowMs - 180_000,
      endsAt: nowMs + 35 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: '精鋭・神域鍛造で重宝される上位動物系ドロップ素材×5個セット',
    },
    {
      id: 'auc_npc_abyss_core',
      kind: 'material',
      sellerName: '第二迷宮調査隊',
      sellerKey: 'npc_lab_corps',
      materialName: '深淵の錬成核',
      materialQuantity: 3,
      startPriceGold: 1900,
      currentBidGold: 2050,
      minBidIncrement: 150,
      buyoutPriceGold: 4200,
      bidCount: 1,
      highestBidderName: '鍛冶見習いレン',
      highestBidderKey: 'npc_ren',
      bidHistory: [{ bidderName: '鍛冶見習いレン', bidderKey: 'npc_ren', amount: 2050, at: nowMs - 90_000 }],
      createdAt: nowMs - 500_000,
      endsAt: nowMs + 20 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: '迷宮精鋭・甲虫・サソリから採れる高密度錬成核×3個セット',
    },
    {
      id: 'auc_npc_dragon_core',
      kind: 'material',
      sellerName: '星辰討伐隊本部',
      sellerKey: 'npc_star_vanguard',
      materialName: '古龍の紅蓮聖核',
      materialQuantity: 2,
      startPriceGold: 4200,
      currentBidGold: 4200,
      minBidIncrement: 250,
      buyoutPriceGold: 8900,
      bidCount: 0,
      highestBidderName: null,
      highestBidderKey: null,
      bidHistory: [],
      createdAt: nowMs - 150_000,
      endsAt: nowMs + 90 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: '最高峰「神話遺品鍛造クラフト」の鍵となるボス遺品×2個セット',
    },
    {
      id: 'auc_npc_stag_ring',
      kind: 'equipment',
      sellerName: '草原の斥候アルト',
      sellerKey: 'npc_alt',
      item: stagRing,
      startPriceGold: 2200,
      currentBidGold: 2200,
      minBidIncrement: 150,
      buyoutPriceGold: 4900,
      bidCount: 0,
      highestBidderName: null,
      highestBidderKey: null,
      bidHistory: [],
      createdAt: nowMs - 210_000,
      endsAt: nowMs + 40 * 60 * 1000,
      status: 'active',
      isNpcListing: true,
      desc: 'サンダースタッグの白銀角から彫り出された会心特化リング',
    },
  ];
}

/**
 * Cancel player's own P2P trade listing and return the escrowed equipment to bag.
 */
export function cancelPlayerTradeListing(
  player: PlayerState,
  offer: PlayerTradeOffer
): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  if (!offer.isOwnListing) {
    return {
      success: false,
      updatedPlayer: player,
      message: '他プレイヤーのトレード出品は取り消せません。',
    };
  }
  const bag = player.equipmentBag || [];
  if (bag.length >= 24) {
    return {
      success: false,
      updatedPlayer: player,
      message: '装備バッグが満杯（24/24）のため、出品を取り消せません。空きを作ってから再度お試しください。',
    };
  }
  const returnedItem = offer.item || offer.offeredItem;
  return {
    success: true,
    updatedPlayer: {
      ...player,
      equipmentBag: [returnedItem, ...bag].slice(0, 24),
    },
    message: `↩️【トレード出品取消】≪${returnedItem.rarity}≫『${returnedItem.baseName}』の出品を取り消し、バッグへ返却しました。`,
  };
}

/**
 * Create a new Equipment Auction Listing (escrows item from player's bag).
 */
export function createEquipmentAuctionListing(
  player: PlayerState,
  sellerKey: string,
  item: EquipmentItem,
  startPriceGold: number,
  buyoutPriceGold: number,
  durationMinutes: number = 30,
  nowMs: number = Date.now()
): {
  success: boolean;
  listing: AuctionListing | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const bag = player.equipmentBag || [];
  if (!bag.some((b) => b.id === item.id)) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      message: '出品する装備がバッグに見つかりません。',
    };
  }

  const cleanStart = Math.floor(Number(startPriceGold) || 0);
  const cleanBuyout = Math.floor(Number(buyoutPriceGold) || 0);
  if (cleanStart < AUCTION_MIN_PRICE_GOLD || cleanStart > AUCTION_MAX_PRICE_GOLD) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      message: `開始価格は ${AUCTION_MIN_PRICE_GOLD.toLocaleString()} G 〜 ${AUCTION_MAX_PRICE_GOLD.toLocaleString()} G の範囲で設定してください。`,
    };
  }
  const minInc = computeMinBidIncrement(cleanStart);
  if (cleanBuyout < cleanStart + minInc || cleanBuyout > AUCTION_MAX_PRICE_GOLD) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      message: `即決価格は開始価格 +${minInc.toLocaleString()} G 以上（最大 ${AUCTION_MAX_PRICE_GOLD.toLocaleString()} G）に設定してください。`,
    };
  }

  const safeDurMin = Math.max(5, Math.min(240, Math.floor(durationMinutes || 30)));
  const normalizedItem: EquipmentItem = { ...item, enchants: item.enchants || [] };

  const listing: AuctionListing = {
    id: `auc_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    kind: 'equipment',
    sellerName: `${player.name} (Lv.${player.level})`,
    sellerKey,
    item: normalizedItem,
    startPriceGold: cleanStart,
    currentBidGold: cleanStart,
    minBidIncrement: minInc,
    buyoutPriceGold: cleanBuyout,
    bidCount: 0,
    highestBidderName: null,
    highestBidderKey: null,
    bidHistory: [],
    createdAt: nowMs,
    endsAt: nowMs + safeDurMin * 60 * 1000,
    status: 'active',
    isNpcListing: false,
    desc: `${player.name}が出品した≪${item.rarity}≫装備（ATK+${item.atkBonus} / HP+${item.maxHpBonus}）`,
  };

  return {
    success: true,
    listing,
    updatedPlayer: {
      ...player,
      equipmentBag: bag.filter((b) => b.id !== item.id),
      fulfillmentPts: (player.fulfillmentPts || 0) + 10,
    },
    message: `🔨【オークション出品】≪${item.rarity}≫『${item.baseName}』を開始 ${cleanStart.toLocaleString()}G / 即決 ${cleanBuyout.toLocaleString()}G で出品しました！`,
  };
}

/**
 * Create a new Material / Monster Relic Auction Listing (escrows materials from satchel).
 */
export function createMaterialAuctionListing(
  player: PlayerState,
  materials: Record<string, number>,
  sellerKey: string,
  materialName: string,
  quantity: number,
  startPriceGold: number,
  buyoutPriceGold: number,
  durationMinutes: number = 30,
  nowMs: number = Date.now()
): {
  success: boolean;
  listing: AuctionListing | null;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  message: string;
} {
  const cleanQty = Math.floor(Number(quantity) || 0);
  const owned = materials[materialName] || 0;
  if (!materialName || cleanQty < 1 || cleanQty > 99 || owned < cleanQty) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `素材【${materialName}】の所持数が不足しています（所持 ${owned} / 出品 ${cleanQty}）。`,
    };
  }

  const cleanStart = Math.floor(Number(startPriceGold) || 0);
  const cleanBuyout = Math.floor(Number(buyoutPriceGold) || 0);
  if (cleanStart < AUCTION_MIN_PRICE_GOLD || cleanStart > AUCTION_MAX_PRICE_GOLD) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `開始価格は ${AUCTION_MIN_PRICE_GOLD.toLocaleString()} G 〜 ${AUCTION_MAX_PRICE_GOLD.toLocaleString()} G の範囲で設定してください。`,
    };
  }
  const minInc = computeMinBidIncrement(cleanStart);
  if (cleanBuyout < cleanStart + minInc || cleanBuyout > AUCTION_MAX_PRICE_GOLD) {
    return {
      success: false,
      listing: null,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `即決価格は開始価格 +${minInc.toLocaleString()} G 以上に設定してください。`,
    };
  }

  const safeDurMin = Math.max(5, Math.min(240, Math.floor(durationMinutes || 30)));
  const listing: AuctionListing = {
    id: `auc_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    kind: 'material',
    sellerName: `${player.name} (Lv.${player.level})`,
    sellerKey,
    materialName,
    materialQuantity: cleanQty,
    startPriceGold: cleanStart,
    currentBidGold: cleanStart,
    minBidIncrement: minInc,
    buyoutPriceGold: cleanBuyout,
    bidCount: 0,
    highestBidderName: null,
    highestBidderKey: null,
    bidHistory: [],
    createdAt: nowMs,
    endsAt: nowMs + safeDurMin * 60 * 1000,
    status: 'active',
    isNpcListing: false,
    desc: `${player.name}が出品した希少クラフト素材・遺品【${materialName} ×${cleanQty}】`,
  };

  return {
    success: true,
    listing,
    updatedPlayer: {
      ...player,
      fulfillmentPts: (player.fulfillmentPts || 0) + 8,
    },
    updatedMaterials: {
      ...materials,
      [materialName]: Math.max(0, owned - cleanQty),
    },
    message: `🔨【素材オークション出品】『${materialName} ×${cleanQty}』を開始 ${cleanStart.toLocaleString()}G / 即決 ${cleanBuyout.toLocaleString()}G で出品しました！`,
  };
}

/**
 * Place a bid on an active auction listing.
 * If bid >= buyoutPriceGold, delegates automatically to buyoutAuctionListing.
 */
export function placeAuctionBid(
  player: PlayerState,
  materials: Record<string, number>,
  bidderKey: string,
  listing: AuctionListing,
  bidAmount: number,
  nowMs: number = Date.now()
): {
  success: boolean;
  wasBuyout: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  updatedListing: AuctionListing;
  outbidRefund?: { bidderKey: string; amount: number };
  message: string;
} {
  if (listing.status !== 'active' || nowMs >= listing.endsAt) {
    return {
      success: false,
      wasBuyout: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: 'このオークションは既に終了しています。',
    };
  }
  if (listing.sellerKey === bidderKey) {
    return {
      success: false,
      wasBuyout: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '自分が出品したオークションには入札できません。',
    };
  }

  const cleanBid = Math.floor(Number(bidAmount) || 0);
  const minBid = getMinimumNextBid(listing);
  if (cleanBid < minBid) {
    return {
      success: false,
      wasBuyout: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: `最低入札額は ${minBid.toLocaleString()} G です。`,
    };
  }

  // If bid reaches or exceeds buyout price, execute instant buyout cleanly
  if (cleanBid >= listing.buyoutPriceGold) {
    const buyoutRes = buyoutAuctionListing(player, materials, bidderKey, listing, nowMs);
    return {
      success: buyoutRes.success,
      wasBuyout: buyoutRes.success,
      updatedPlayer: buyoutRes.updatedPlayer,
      updatedMaterials: buyoutRes.updatedMaterials,
      updatedListing: buyoutRes.updatedListing,
      outbidRefund: buyoutRes.outbidRefund,
      message: buyoutRes.message,
    };
  }

  const alreadyEscrowed =
    listing.highestBidderKey === bidderKey && listing.bidCount > 0 ? listing.currentBidGold : 0;
  const deltaCharge = Math.max(0, cleanBid - alreadyEscrowed);
  if (player.gold < deltaCharge) {
    return {
      success: false,
      wasBuyout: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: `ゴールドが不足しています（必要額: ${deltaCharge.toLocaleString()} G）。`,
    };
  }

  const outbidRefund =
    listing.bidCount > 0 &&
    listing.highestBidderKey &&
    listing.highestBidderKey !== bidderKey
      ? { bidderKey: listing.highestBidderKey, amount: listing.currentBidGold }
      : undefined;

  // Anti-snipe protection: extend by 60s if bid arrives within final 60s
  const nextEndsAt = listing.endsAt - nowMs < 60_000 ? nowMs + 60_000 : listing.endsAt;

  const updatedListing: AuctionListing = {
    ...listing,
    currentBidGold: cleanBid,
    minBidIncrement: computeMinBidIncrement(cleanBid),
    bidCount: listing.bidCount + 1,
    highestBidderName: player.name,
    highestBidderKey: bidderKey,
    endsAt: nextEndsAt,
    bidHistory: [
      { bidderName: player.name, bidderKey, amount: cleanBid, at: nowMs },
      ...(listing.bidHistory || []),
    ].slice(0, 12),
  };

  const title =
    listing.kind === 'equipment' && listing.item
      ? `≪${listing.item.rarity}≫『${listing.item.baseName}』`
      : `『${listing.materialName} ×${listing.materialQuantity || 1}』`;

  return {
    success: true,
    wasBuyout: false,
    updatedPlayer: {
      ...player,
      gold: player.gold - deltaCharge,
    },
    updatedMaterials: materials,
    updatedListing,
    outbidRefund,
    message: `🔨【入札完了】${title} に ${cleanBid.toLocaleString()} G で入札しました！（最高額入札中）`,
  };
}

/**
 * Instant Buyout of an active auction listing.
 */
export function buyoutAuctionListing(
  player: PlayerState,
  materials: Record<string, number>,
  buyerKey: string,
  listing: AuctionListing,
  nowMs: number = Date.now()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  updatedListing: AuctionListing;
  outbidRefund?: { bidderKey: string; amount: number };
  message: string;
} {
  if (listing.status !== 'active' || nowMs >= listing.endsAt) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: 'このオークションは既に終了しています。',
    };
  }
  if (listing.sellerKey === buyerKey) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '自分の出品は即決購入できません。取り消す場合は「出品取消」を使用してください。',
    };
  }

  const bag = player.equipmentBag || [];
  if (listing.kind === 'equipment' && bag.length >= 24) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '装備バッグが満杯（24/24）です。空きを作ってから即決購入してください。',
    };
  }

  const alreadyEscrowed =
    listing.highestBidderKey === buyerKey && listing.bidCount > 0 ? listing.currentBidGold : 0;
  const chargeGold = Math.max(0, listing.buyoutPriceGold - alreadyEscrowed);
  if (player.gold < chargeGold) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: `即決購入のゴールドが不足しています（必要: ${chargeGold.toLocaleString()} G）。`,
    };
  }

  const outbidRefund =
    listing.bidCount > 0 &&
    listing.highestBidderKey &&
    listing.highestBidderKey !== buyerKey
      ? { bidderKey: listing.highestBidderKey, amount: listing.currentBidGold }
      : undefined;

  let updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - chargeGold,
    tradeCompletedCount: (player.tradeCompletedCount || 0) + 1,
    fulfillmentPts: (player.fulfillmentPts || 0) + 22,
  };
  let updatedMaterials = materials;

  let label = '';
  if (listing.kind === 'equipment' && listing.item) {
    updatedPlayer = {
      ...updatedPlayer,
      equipmentBag: [listing.item, ...bag].slice(0, 24),
    };
    label = `≪${listing.item.rarity}≫『${listing.item.baseName}』`;
  } else if (listing.materialName) {
    const qty = Math.max(1, listing.materialQuantity || 1);
    updatedMaterials = {
      ...materials,
      [listing.materialName]: (materials[listing.materialName] || 0) + qty,
    };
    label = `『${listing.materialName} ×${qty}』`;
  }

  const updatedListing: AuctionListing = {
    ...listing,
    currentBidGold: listing.buyoutPriceGold,
    bidCount: listing.bidCount + 1,
    highestBidderName: player.name,
    highestBidderKey: buyerKey,
    status: 'sold',
    settledByWinner: true,
    endsAt: nowMs,
    bidHistory: [
      { bidderName: `${player.name}（即決）`, bidderKey: buyerKey, amount: listing.buyoutPriceGold, at: nowMs },
      ...(listing.bidHistory || []),
    ].slice(0, 12),
  };

  return {
    success: true,
    updatedPlayer,
    updatedMaterials,
    updatedListing,
    outbidRefund,
    message: `⚡【即決落札】${label} を ${listing.buyoutPriceGold.toLocaleString()} G で落札し受け取りました！ (生活充実度 +22)`,
  };
}

/**
 * Cancel own auction listing (only allowed if 0 bids have been placed).
 */
export function cancelAuctionListing(
  player: PlayerState,
  materials: Record<string, number>,
  sellerKey: string,
  listing: AuctionListing
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  updatedListing: AuctionListing;
  message: string;
} {
  if (listing.sellerKey !== sellerKey) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '他プレイヤーのオークション出品は取り消せません。',
    };
  }
  if (listing.status !== 'active') {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '終了済みのオークションは取り消せません。',
    };
  }
  if (listing.bidCount > 0) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '既に入札が入っているオークションは取り消せません。',
    };
  }

  const bag = player.equipmentBag || [];
  if (listing.kind === 'equipment' && bag.length >= 24) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: '装備バッグが満杯（24/24）のため取り消せません。',
    };
  }

  let updatedPlayer = player;
  let updatedMaterials = materials;
  if (listing.kind === 'equipment' && listing.item) {
    updatedPlayer = {
      ...player,
      equipmentBag: [listing.item, ...bag].slice(0, 24),
    };
  } else if (listing.materialName) {
    const qty = Math.max(1, listing.materialQuantity || 1);
    updatedMaterials = {
      ...materials,
      [listing.materialName]: (materials[listing.materialName] || 0) + qty,
    };
  }

  return {
    success: true,
    updatedPlayer,
    updatedMaterials,
    updatedListing: {
      ...listing,
      status: 'cancelled',
      settledBySeller: true,
    },
    message: '↩️【出品取消】オークション出品を取り消し、アイテムを返却しました。',
  };
}

/**
 * Settle an ended or sold auction listing:
 * - Winning bidder claims won equipment/material
 * - Seller collects winning Gold (minus 5% fee) or reclaims unsold item
 */
export function settleAuctionListing(
  player: PlayerState,
  materials: Record<string, number>,
  actorKey: string,
  listing: AuctionListing,
  nowMs: number = Date.now()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  updatedListing: AuctionListing;
  message: string;
} {
  const isEnded = listing.status === 'sold' || listing.status === 'expired' || nowMs >= listing.endsAt;
  if (!isEnded || listing.status === 'cancelled') {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      updatedListing: listing,
      message: 'まだ開催中のオークションは精算できません。',
    };
  }

  // Case 1: Highest bidder claims won item
  if (
    listing.bidCount > 0 &&
    listing.highestBidderKey === actorKey &&
    !listing.settledByWinner
  ) {
    const bag = player.equipmentBag || [];
    if (listing.kind === 'equipment' && bag.length >= 24) {
      return {
        success: false,
        updatedPlayer: player,
        updatedMaterials: materials,
        updatedListing: listing,
        message: '装備バッグが満杯（24/24）のため落札品を受け取れません。',
      };
    }

    let updatedPlayer: PlayerState = {
      ...player,
      tradeCompletedCount: (player.tradeCompletedCount || 0) + 1,
      fulfillmentPts: (player.fulfillmentPts || 0) + 20,
    };
    let updatedMaterials = materials;
    let label = '';

    if (listing.kind === 'equipment' && listing.item) {
      updatedPlayer = {
        ...updatedPlayer,
        equipmentBag: [listing.item, ...bag].slice(0, 24),
      };
      label = `≪${listing.item.rarity}≫『${listing.item.baseName}』`;
    } else if (listing.materialName) {
      const qty = Math.max(1, listing.materialQuantity || 1);
      updatedMaterials = {
        ...materials,
        [listing.materialName]: (materials[listing.materialName] || 0) + qty,
      };
      label = `『${listing.materialName} ×${qty}』`;
    }

    return {
      success: true,
      updatedPlayer,
      updatedMaterials,
      updatedListing: {
        ...listing,
        status: 'sold',
        settledByWinner: true,
      },
      message: `🏆【落札品受取】${label} を受け取りました！ (生活充実度 +20)`,
    };
  }

  // Case 2: Seller claims payout or reclaims unsold item
  if (listing.sellerKey === actorKey && !listing.settledBySeller) {
    if (listing.bidCount > 0) {
      const gross = listing.currentBidGold;
      const fee = Math.floor(gross * AUCTION_FEE_RATE);
      const netGold = Math.max(1, gross - fee);
      return {
        success: true,
        updatedPlayer: {
          ...player,
          gold: player.gold + netGold,
          tradeCompletedCount: (player.tradeCompletedCount || 0) + 1,
          fulfillmentPts: (player.fulfillmentPts || 0) + 20,
        },
        updatedMaterials: materials,
        updatedListing: {
          ...listing,
          status: 'sold',
          settledBySeller: true,
        },
        message: `💰【オークション売上受取】落札額 ${gross.toLocaleString()} G − 手数料 ${fee.toLocaleString()} G ＝ +${netGold.toLocaleString()} G を受け取りました！`,
      };
    } else {
      const bag = player.equipmentBag || [];
      if (listing.kind === 'equipment' && bag.length >= 24) {
        return {
          success: false,
          updatedPlayer: player,
          updatedMaterials: materials,
          updatedListing: listing,
          message: '装備バッグが満杯（24/24）のため未落札品を回収できません。',
        };
      }
      let updatedPlayer = player;
      let updatedMaterials = materials;
      if (listing.kind === 'equipment' && listing.item) {
        updatedPlayer = {
          ...player,
          equipmentBag: [listing.item, ...bag].slice(0, 24),
        };
      } else if (listing.materialName) {
        const qty = Math.max(1, listing.materialQuantity || 1);
        updatedMaterials = {
          ...materials,
          [listing.materialName]: (materials[listing.materialName] || 0) + qty,
        };
      }
      return {
        success: true,
        updatedPlayer,
        updatedMaterials,
        updatedListing: {
          ...listing,
          status: 'expired',
          settledBySeller: true,
        },
        message: '📦【未落札品回収】入札が付かなかった出品アイテムを回収しました。',
      };
    }
  }

  return {
    success: false,
    updatedPlayer: player,
    updatedMaterials: materials,
    updatedListing: listing,
    message: '受け取り可能な報酬や返却アイテムはありません。',
  };
}
