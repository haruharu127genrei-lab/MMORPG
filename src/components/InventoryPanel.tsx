import React, { useMemo, useState, useEffect } from 'react';
import {
  PlayerState,
  EquipmentItem,
  EquipmentSlot,
  EquipmentRarityId,
  AutoSellSettings,
  DEFAULT_AUTO_SELL_SETTINGS,
  EQUIPMENT_RARITIES,
  MONSTER_DROP_ITEMS,
  COMBAT_ITEMS,
  CombatItemDefinition,
  FISH_SPECIES,
  RECIPES,
  BuybackItemConfig,
  ALL_EQUIPMENT_SLOTS,
  getEquipmentRarityInfo,
  getEquipmentSlotLabel,
  getEquipmentSlotIcon,
  getEquippedItemForSlot,
  getAlchemyProgress,
  summarizeOwnedEquipment,
  computeEquipmentDiffAgainstEquipped,
  isEquipmentLocked,
} from '../game/rules';
import { AdventureJournalState } from '../game/journal';

export interface PresetSwitchToast {
  presetName: string;
  atkDiff: number;
  critDiff: number;
  hpDiff: number;
  mpDiff: number;
}

interface InventoryPanelProps {
  player: PlayerState;
  materials: Record<string, number>;
  fishCounts: Record<string, number>;
  journal: AdventureJournalState;
  onCloseModal: () => void;
  onEquipBagItem: (item: EquipmentItem) => void;
  onDismantleItem: (item: EquipmentItem) => void;
  onDismantleAllLow: () => void;
  onSellBagItem: (item: EquipmentItem) => void;
  onUseCombatItem: (item: CombatItemDefinition) => void;
  onBuybackItem: (item: BuybackItemConfig, sellAll: boolean) => void;
  onSaveEquipmentPreset: (slotIndex: 1 | 2 | 3) => void;
  onApplyEquipmentPreset: (slotIndex: 1 | 2 | 3) => PresetSwitchToast | null;
  onUpdateAutoSellSettings: (settings: AutoSellSettings) => void;
  onExecuteAutoSell: () => void;
  onToggleLockEquipment: (itemId: string) => void;
  onEquipBestGear: () => PresetSwitchToast | null;
}

type SortMode = 'rarity_desc' | 'rarity_asc' | 'slot' | 'atk_desc';
type SlotFilter = 'all' | EquipmentSlot;
type MaterialSubFilter = 'all' | 'drops' | 'gather' | 'consumables';

const SLOT_ORDER: Record<EquipmentSlot, number> = {
  weapon: 0,
  head: 1,
  chest: 2,
  legs: 3,
  boots: 4,
  accessory: 5,
};

const GATHERING_DEFINITIONS = [
  { name: '生命の薬草', icon: '🌿', desc: '薬草採取で獲得（高純度エリクサー素材）', unitPrice: 180 },
  { name: '青銅の鉱脈', icon: '🪨', desc: '鉱脈採掘で獲得（武具鍛造・売却向け）', unitPrice: 240 },
  { name: '星辰の魔晶石', icon: '🔮', desc: '魔晶石採取で獲得（星辰の覚醒秘薬素材）', unitPrice: 480 },
  { name: 'ドラゴンの霜降り肉', icon: '🥩', desc: '竜系討伐で獲得（強壮ステーキ素材）', unitPrice: 520 },
];

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  player,
  materials,
  fishCounts,
  journal,
  onCloseModal,
  onEquipBagItem,
  onDismantleItem,
  onDismantleAllLow,
  onSellBagItem,
  onUseCombatItem,
  onBuybackItem,
  onSaveEquipmentPreset,
  onApplyEquipmentPreset,
  onUpdateAutoSellSettings,
  onExecuteAutoSell,
  onToggleLockEquipment,
  onEquipBestGear,
}) => {
  const [activeTab, setActiveTab] = useState<'equipment' | 'materials'>('equipment');
  const [slotFilter, setSlotFilter] = useState<SlotFilter>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | EquipmentRarityId>('all');
  const [sortMode, setSortMode] = useState<SortMode>('rarity_desc');
  const [showGroupedSummary, setShowGroupedSummary] = useState(false);
  const [materialFilter, setMaterialFilter] = useState<MaterialSubFilter>('all');
  const [presetToast, setPresetToast] = useState<PresetSwitchToast | null>(null);

  useEffect(() => {
    if (!presetToast) return;
    const timer = window.setTimeout(() => setPresetToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [presetToast]);

  const alchemy = useMemo(() => getAlchemyProgress(player), [player]);
  const presets = player.equipmentPresets || [null, null, null];
  const autoSell = player.autoSellSettings || DEFAULT_AUTO_SELL_SETTINGS;

  const eqSummary = useMemo(() => summarizeOwnedEquipment(player), [player]);
  const bagItems = player.equipmentBag || [];

  const monsterDropsOwnedTotal = useMemo(
    () => MONSTER_DROP_ITEMS.reduce((sum, d) => sum + (materials[d.name] || 0), 0),
    [materials]
  );
  const gatheringOwnedTotal = useMemo(
    () => GATHERING_DEFINITIONS.reduce((sum, g) => sum + (materials[g.name] || 0), 0),
    [materials]
  );
  const combatItemsOwnedTotal = useMemo(
    () => COMBAT_ITEMS.reduce((sum, c) => sum + (player.combatItems?.[c.id] || 0), 0),
    [player.combatItems]
  );
  const fishOwnedTotal = useMemo(
    () => FISH_SPECIES.reduce((sum, f) => sum + (fishCounts[f.id] || 0), 0),
    [fishCounts]
  );

  // Also detect any dynamic material keys in `materials` not covered by static definitions
  const knownMaterialNames = useMemo(() => {
    const s = new Set<string>();
    MONSTER_DROP_ITEMS.forEach((d) => s.add(d.name));
    GATHERING_DEFINITIONS.forEach((g) => s.add(g.name));
    return s;
  }, []);

  const extraMaterialEntries = useMemo(
    () =>
      Object.entries(materials)
        .filter(([name, qty]) => !knownMaterialNames.has(name) && qty > 0)
        .sort((a, b) => b[1] - a[1]),
    [materials, knownMaterialNames]
  );

  const extraMaterialsTotal = useMemo(
    () => extraMaterialEntries.reduce((sum, [, qty]) => sum + qty, 0),
    [extraMaterialEntries]
  );

  const allMaterialsTotalCount =
    monsterDropsOwnedTotal +
    gatheringOwnedTotal +
    combatItemsOwnedTotal +
    fishOwnedTotal +
    extraMaterialsTotal +
    player.stones +
    (player.equipShards || 0) +
    (player.guildMedals || 0);

  const slotLabel = (slot: EquipmentSlot): string => getEquipmentSlotLabel(slot);

  const slotIcon = (slot: EquipmentSlot): string => getEquipmentSlotIcon(slot);

  // Filtered & sorted Equipment Bag items
  const filteredBagItems = useMemo(() => {
    const list = bagItems.filter((item) => {
      if (slotFilter !== 'all' && item.slot !== slotFilter) return false;
      if (rarityFilter !== 'all' && item.rarity !== rarityFilter) return false;
      return true;
    });

    return list.slice().sort((a, b) => {
      const rankA = getEquipmentRarityInfo(a.rarity).rankIndex;
      const rankB = getEquipmentRarityInfo(b.rarity).rankIndex;
      if (sortMode === 'rarity_desc') {
        if (rankB !== rankA) return rankB - rankA;
        if (b.atkBonus !== a.atkBonus) return b.atkBonus - a.atkBonus;
        return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
      }
      if (sortMode === 'rarity_asc') {
        if (rankA !== rankB) return rankA - rankB;
        if (a.atkBonus !== b.atkBonus) return a.atkBonus - b.atkBonus;
        return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
      }
      if (sortMode === 'slot') {
        if (SLOT_ORDER[a.slot] !== SLOT_ORDER[b.slot]) {
          return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
        }
        return rankB - rankA;
      }
      // atk_desc
      if (b.atkBonus !== a.atkBonus) return b.atkBonus - a.atkBonus;
      return rankB - rankA;
    });
  }, [bagItems, slotFilter, rarityFilter, sortMode]);

  // Filtered & sorted Grouped Summary items
  const filteredGroups = useMemo(() => {
    const list = eqSummary.groups.filter((g) => {
      if (slotFilter !== 'all' && g.slot !== slotFilter) return false;
      if (rarityFilter !== 'all' && g.rarity !== rarityFilter) return false;
      return true;
    });

    return list.slice().sort((a, b) => {
      const rankA = getEquipmentRarityInfo(a.rarity).rankIndex;
      const rankB = getEquipmentRarityInfo(b.rarity).rankIndex;
      if (sortMode === 'rarity_desc') {
        if (rankB !== rankA) return rankB - rankA;
        return b.totalCount - a.totalCount;
      }
      if (sortMode === 'rarity_asc') {
        if (rankA !== rankB) return rankA - rankB;
        return b.totalCount - a.totalCount;
      }
      if (sortMode === 'slot') {
        if (SLOT_ORDER[a.slot] !== SLOT_ORDER[b.slot]) {
          return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
        }
        return rankB - rankA;
      }
      if (b.atkBonus !== a.atkBonus) return b.atkBonus - a.atkBonus;
      return rankB - rankA;
    });
  }, [eqSummary.groups, slotFilter, rarityFilter, sortMode]);

  return (
    <div
      role="dialog"
      aria-label="所持装備・全素材インベントリ"
      data-testid="inventory-modal"
      className="bg-slate-950/95 border border-emerald-400/70 rounded-xl p-4 sm:p-5 w-[720px] max-w-[96vw] max-h-[89vh] flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="flex justify-between items-start border-b border-slate-800 pb-2.5 mb-2.5 shrink-0">
        <div>
          <h3 className="font-bold text-base sm:text-lg text-emerald-300">
            🎒 インベントリ・装備袋 ＆ 全素材カウント (持ち物 [I])
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            <span className="text-amber-300 font-bold">Lv.{player.level} {player.job}</span> · 装備計 {eqSummary.totalOwned}個 (装備中{eqSummary.equippedCount} / 装備袋
            {eqSummary.bagCount}/24) · 全素材・消耗品・釣果 計 {allMaterialsTotalCount}個
          </p>
        </div>
        <button
          type="button"
          aria-label="持ち物一覧を閉じる"
          onClick={onCloseModal}
          className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
        >
          閉じる [Esc]
        </button>
      </div>

      {/* Key Totals Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5 shrink-0 text-xs tabular-nums">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
          <div className="text-[10px] text-slate-400">装備袋 / 装備総数</div>
          <div className="font-extrabold text-amber-300 mt-0.5">
            {eqSummary.bagCount}/24袋 (計{eqSummary.totalOwned}個)
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
          <div className="text-[10px] text-slate-400">モンスター討伐ドロップ</div>
          <div className="font-extrabold text-emerald-300 mt-0.5">{monsterDropsOwnedTotal} 個</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
          <div className="text-[10px] text-slate-400">精錬魔石 / 星辰結晶</div>
          <div className="font-extrabold text-purple-300 mt-0.5">
            {player.stones}個 / {player.equipShards || 0}個
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
          <div className="text-[10px] text-slate-400">ギルド勲章 / Gold</div>
          <div className="font-extrabold text-yellow-300 mt-0.5">
            {player.guildMedals || 0}個 · {player.gold.toLocaleString()}G
          </div>
        </div>
      </div>

      {/* Preset Switch Stat-Diff Toast Notification */}
      {presetToast && (
        <div
          role="status"
          data-testid="preset-switch-toast"
          className="mb-2 px-3 py-2 rounded-lg bg-emerald-950 border border-emerald-400/80 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0 shadow-lg"
        >
          <span className="font-bold text-emerald-200">
            ⚡ プリセット切替完了：{presetToast.presetName}
          </span>
          <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11px] font-bold">
            <span className={presetToast.atkDiff >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
              ATK {presetToast.atkDiff >= 0 ? `+${presetToast.atkDiff}` : presetToast.atkDiff}
            </span>
            <span className={presetToast.critDiff >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
              会心 {presetToast.critDiff >= 0 ? `+${presetToast.critDiff}%` : `${presetToast.critDiff}%`}
            </span>
            <span className={presetToast.hpDiff >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
              HP {presetToast.hpDiff >= 0 ? `+${presetToast.hpDiff}` : presetToast.hpDiff}
            </span>
            <span className={presetToast.mpDiff >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
              MP {presetToast.mpDiff >= 0 ? `+${presetToast.mpDiff}` : presetToast.mpDiff}
            </span>
          </div>
        </div>
      )}

      {/* Main Dedicated Views Tabs: Equipment Bag View | All Materials Count View */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-2.5 shrink-0">
        <button
          type="button"
          data-testid="inventory-tab-equipment"
          onClick={() => setActiveTab('equipment')}
          className={`py-2 px-3 rounded-md text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'equipment'
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          ⚔️ 装備袋・プリセット ({eqSummary.totalOwned}個)
        </button>
        <button
          type="button"
          data-testid="inventory-tab-materials"
          onClick={() => setActiveTab('materials')}
          className={`py-2 px-3 rounded-md text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'materials'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          🧪 錬金熟練度・全素材 ({allMaterialsTotalCount}個)
        </button>
      </div>

      <div className="overflow-y-auto flex-1 pr-1 space-y-3 tabular-nums">
        {activeTab === 'equipment' && (
          <>
            {/* Integrated Per-Rarity Equipment Statistics UI (Clickable filter badges) */}
            <div
              data-testid="inventory-rarity-stats"
              className="bg-slate-900/95 border border-slate-800 rounded-xl p-2.5"
            >
              <div className="flex flex-wrap justify-between items-center gap-1.5 mb-2">
                <span className="text-[11px] font-bold text-amber-300">
                  📊 レアリティ別 所持装備数統計（クリックで絞り込み）
                </span>
                <div className="flex items-center gap-1.5">
                  {rarityFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setRarityFilter('all')}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-[10px] font-bold cursor-pointer"
                    >
                      絞り込み解除
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowGroupedSummary((v) => !v)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border ${
                      showGroupedSummary
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {showGroupedSummary ? '種類別まとめ表示中' : '装備袋 個別一覧表示中'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {EQUIPMENT_RARITIES.slice()
                  .reverse()
                  .map((r) => {
                    const cnt = eqSummary.rarityCounts[r.id] || 0;
                    const isSelected = rarityFilter === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        data-testid={`rarity-stat-${r.id}`}
                        onClick={() =>
                          setRarityFilter((cur) => (cur === r.id ? 'all' : r.id))
                        }
                        className={`px-2 py-1 rounded-lg border text-left cursor-pointer transition flex items-center justify-between gap-1 ${
                          isSelected
                            ? 'ring-2 ring-amber-400 bg-slate-800 border-amber-400'
                            : cnt > 0
                            ? `${r.badgeClass}`
                            : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-[10px] font-extrabold truncate">{r.id}</span>
                        <span className="text-[11px] font-mono-num font-extrabold">{cnt}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Slot Filter & Sort Controls */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] text-slate-400 font-bold mr-1">部位:</span>
                {(
                  [
                    { id: 'all' as const, label: 'すべて' },
                    { id: 'weapon' as const, label: '⚔️ 武器' },
                    { id: 'head' as const, label: '🪖 頭' },
                    { id: 'chest' as const, label: '🛡️ 胸' },
                    { id: 'legs' as const, label: '👖 レギンス' },
                    { id: 'boots' as const, label: '🥾 靴' },
                    { id: 'accessory' as const, label: '💍 装飾品' },
                  ]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`slot-filter-${s.id}`}
                    onClick={() => setSlotFilter(s.id)}
                    className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border transition ${
                      slotFilter === s.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] text-slate-400 font-bold mr-1">並び替え:</span>
                {(
                  [
                    { id: 'rarity_desc' as const, label: 'レア高い順' },
                    { id: 'rarity_asc' as const, label: 'レア低い順' },
                    { id: 'slot' as const, label: '部位順' },
                    { id: 'atk_desc' as const, label: 'ATK順' },
                  ]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`sort-mode-${s.id}`}
                    onClick={() => setSortMode(s.id)}
                    className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border transition ${
                      sortMode === s.id
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Currently Equipped 6 Slots Summary */}
            <div className="p-2.5 rounded-xl bg-slate-900 border border-sky-500/40">
              <div className="text-[11px] font-bold text-sky-300 mb-1.5">
                現在装備中の武具 (6部位：武器・頭・胸・レギンス・靴・装飾品)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                {ALL_EQUIPMENT_SLOTS.map((slot) => {
                  const eq = getEquippedItemForSlot(player, slot);
                  const rInfo = getEquipmentRarityInfo(
                    slot === 'weapon' ? player.weaponRarity || eq?.rarity : eq?.rarity
                  );
                  const lv = slot === 'weapon' ? player.weaponLv : eq?.enhanceLv || 0;
                  const name = slot === 'weapon' ? player.weaponName : eq?.baseName || 'なし';
                  const eb = eq?.extraBonus;
                  const hasExtra = Boolean(eb && (eb.atk > 0 || eb.crit > 0 || eb.hp > 0 || eb.mp > 0));
                  return (
                    <div
                      key={slot}
                      className="bg-slate-950/90 border border-slate-800 px-2.5 py-1.5 rounded-lg min-w-0"
                    >
                      <div className="truncate">
                        <span className="text-slate-400 mr-1">{slotIcon(slot)}{slotLabel(slot)}</span>
                        <span className={rInfo.textClass}>[{rInfo.id}]</span>{' '}
                        <span className="text-slate-100">{name}</span> +{lv}
                      </div>
                      {eq && (
                        <div className="text-[9px] font-mono-num text-slate-400 truncate mt-0.5">
                          ATK+{eq.atkBonus} 会心+{eq.critBonus}% HP+{eq.maxHpBonus} MP+{eq.maxMpBonus}
                        </div>
                      )}
                      <div className="text-[9px] font-mono-num truncate mt-0.5">
                        {hasExtra ? (
                          <span className={eb?.isRareStarterBonus ? 'text-amber-300 font-bold' : 'text-emerald-300 font-semibold'}>
                            {eb?.isRareStarterBonus ? '✨初期希少補正' : '✨追加補正'} A+{eb!.atk} 会+{eb!.crit}% H+{eb!.hp} M+{eb!.mp}
                          </span>
                        ) : (
                          <span className="text-slate-500">追加補正なし</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Equipment Presets (Max 3 Slots) */}
            <div
              data-testid="equipment-presets-panel"
              className="p-3 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-300">
                  🎛️ 装備プリセット（6部位一括切替 最大3構成）
                </span>
                <span className="text-[10px] text-slate-400">
                  切替時にステータス増減を表示します
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((slotIdx) => {
                  const preset = presets[slotIdx - 1];
                  return (
                    <div
                      key={slotIdx}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-white">
                          <span>構成 {slotIdx}</span>
                          {preset && (
                            <span className="text-[10px] text-slate-400 font-normal">
                              {preset.savedAt}
                            </span>
                          )}
                        </div>
                        {preset ? (
                          <div className="text-[10px] text-slate-300 mt-1 space-y-0.5 truncate">
                            <div className="truncate">
                              ⚔️ [{preset.weaponItem.rarity}] {preset.weaponItem.baseName} +{preset.weaponItem.enhanceLv || 0}
                            </div>
                            <div className="truncate">
                              🪖 [{preset.headItem?.rarity || 'F'}] · 🛡️ [{(preset.chestItem || preset.armorItem)?.rarity || 'F'}] · 👖 [{preset.legsItem?.rarity || 'F'}] · 🥾 [{preset.bootsItem?.rarity || 'F'}] · 💍 [{preset.accessoryItem?.rarity || 'F'}]
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500 mt-1">未登録</div>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          data-testid={`preset-save-${slotIdx}`}
                          onClick={() => onSaveEquipmentPreset(slotIdx)}
                          className="flex-1 py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          登録
                        </button>
                        <button
                          type="button"
                          data-testid={`preset-apply-${slotIdx}`}
                          disabled={!preset}
                          onClick={() => {
                            const diff = onApplyEquipmentPreset(slotIdx);
                            if (diff) setPresetToast(diff);
                          }}
                          className="flex-1 py-1 px-2 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          呼び出し
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Auto-Sell Configuration Panel */}
            <div
              data-testid="auto-sell-panel"
              className="p-3 rounded-xl bg-slate-900 border border-amber-500/40 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-amber-300">
                  💰 自動売却システム（低ランク装備・遺品）
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="auto-sell-toggle"
                    onClick={() =>
                      onUpdateAutoSellSettings({ ...autoSell, enabled: !autoSell.enabled })
                    }
                    className={`px-2.5 py-1 rounded text-[10px] font-extrabold cursor-pointer border whitespace-nowrap ${
                      autoSell.enabled
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {autoSell.enabled ? '自動売却: ON' : '自動売却: OFF'}
                  </button>
                  <button
                    type="button"
                    data-testid="auto-sell-execute-now"
                    onClick={onExecuteAutoSell}
                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    今すぐ一括売却
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
                  <label className="flex items-center gap-1.5 text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSell.sellEquipment}
                      onChange={(e) =>
                        onUpdateAutoSellSettings({ ...autoSell, sellEquipment: e.target.checked })
                      }
                    />
                    <span>低ランク装備を売却</span>
                  </label>
                  <select
                    aria-label="自動売却装備ランク上限"
                    value={autoSell.maxRarity}
                    onChange={(e) =>
                      onUpdateAutoSellSettings({
                        ...autoSell,
                        maxRarity: e.target.value as EquipmentRarityId,
                      })
                    }
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-amber-300 text-[10px] font-bold"
                  >
                    {EQUIPMENT_RARITIES.slice(0, 8).map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id}ランク以下
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
                  <label className="flex items-center gap-1.5 text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSell.sellMonsterDrops}
                      onChange={(e) =>
                        onUpdateAutoSellSettings({
                          ...autoSell,
                          sellMonsterDrops: e.target.checked,
                        })
                      }
                    />
                    <span>モンスター遺品を売却</span>
                  </label>
                  <select
                    aria-label="自動売却遺品ランク上限"
                    value={autoSell.maxDropTierIndex}
                    onChange={(e) =>
                      onUpdateAutoSellSettings({
                        ...autoSell,
                        maxDropTierIndex: Number(e.target.value),
                      })
                    }
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-emerald-300 text-[10px] font-bold"
                  >
                    {MONSTER_DROP_ITEMS.slice(0, 5).map((d, idx) => (
                      <option key={d.id} value={idx}>
                        ★{idx + 1} ({d.name}まで)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Dedicated Equipment Bag List OR Grouped View */}
            {!showGroupedSummary ? (
              <div className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-xs font-bold text-slate-200">
                    🎒 現在の装備袋内一覧 ({filteredBagItems.length} / {bagItems.length}個表示)
                    {(player.lockedEquipmentIds || []).length > 0 && (
                      <span className="ml-2 text-[10px] text-amber-300 font-mono-num">
                        · 🔒保護中 {(player.lockedEquipmentIds || []).length}件
                      </span>
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {bagItems.length > 0 && (
                      <button
                        type="button"
                        data-testid="equip-best-gear-btn"
                        onClick={() => {
                          const diff = onEquipBestGear();
                          if (diff) setPresetToast(diff);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        ⚡ 最強装備を一括装着
                      </button>
                    )}
                    {bagItems.length > 0 && (
                      <button
                        type="button"
                        onClick={onDismantleAllLow}
                        className="px-2.5 py-1 rounded bg-purple-700/80 hover:bg-purple-600 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        💎 未ロックA以下を一括分解
                      </button>
                    )}
                  </div>
                </div>

                {filteredBagItems.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
                    {bagItems.length === 0
                      ? '装備袋は空です。モンスター討伐や鍛冶ガチャで装備を獲得できます。'
                      : '指定した部位・レアリティ条件に一致する装備が装備袋にありません。'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {filteredBagItems.map((item) => {
                      const rInfo = getEquipmentRarityInfo(item.rarity);
                      const locked = isEquipmentLocked(player, item.id);
                      const diff = computeEquipmentDiffAgainstEquipped(player, item);
                      const fmtDiff = (val: number, suffix = '') =>
                        val > 0 ? `+${val}${suffix}` : `${val}${suffix}`;
                      return (
                        <div
                          key={item.id}
                          data-testid={`bag-item-${item.id}`}
                          className={`p-2.5 rounded-lg border flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 ${
                            locked
                              ? 'bg-amber-950/20 border-amber-500/50'
                              : 'bg-slate-950/90 border-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}
                              >
                                {rInfo.label}
                              </span>
                              <span className="text-[10px] text-slate-300 font-semibold">
                                {slotIcon(item.slot)} {slotLabel(item.slot)}
                              </span>
                              <span className="font-bold text-white truncate">
                                {locked ? '🔒 ' : ''}
                                {item.baseName}
                              </span>
                              {diff.powerDiff > 0 && (
                                <span className="text-[10px] font-extrabold text-emerald-300 font-mono-num">
                                  ▲ 戦力 +{diff.powerDiff}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-300 mt-0.5 font-mono-num tabular-nums">
                              ATK +{item.atkBonus} · 会心 +{item.critBonus}% · HP +{item.maxHpBonus} · MP +{item.maxMpBonus} · {item.obtainedFrom}
                            </div>
                            <div className="text-[10px] font-mono-num tabular-nums mt-0.5">
                              {item.extraBonus &&
                              (item.extraBonus.atk > 0 ||
                                item.extraBonus.crit > 0 ||
                                item.extraBonus.hp > 0 ||
                                item.extraBonus.mp > 0) ? (
                                <span
                                  className={
                                    item.extraBonus.isRareStarterBonus
                                      ? 'text-amber-300 font-bold'
                                      : 'text-emerald-300 font-semibold'
                                  }
                                >
                                  {item.extraBonus.isRareStarterBonus
                                    ? '✨ 初期希少追加補正: '
                                    : '✨ 追加補正 (C以上 1〜100): '}
                                  ATK+{item.extraBonus.atk} / 会心+{item.extraBonus.crit}% / HP+{item.extraBonus.hp} / MP+{item.extraBonus.mp}
                                </span>
                              ) : (
                                <span className="text-slate-500">
                                  追加補正: なし（E・Dランクは基本ランダム初期値のみ）
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono-num tabular-nums mt-0.5">
                              <span className="text-slate-400">現在装備比:</span>
                              <span className={diff.atkDiff > 0 ? 'text-emerald-300 font-bold' : diff.atkDiff < 0 ? 'text-rose-400' : 'text-slate-400'}>
                                ATK {fmtDiff(diff.atkDiff)}
                              </span>
                              <span className="text-slate-600">/</span>
                              <span className={diff.critDiff > 0 ? 'text-emerald-300 font-bold' : diff.critDiff < 0 ? 'text-rose-400' : 'text-slate-400'}>
                                会心 {fmtDiff(diff.critDiff, '%')}
                              </span>
                              <span className="text-slate-600">/</span>
                              <span className={diff.hpDiff > 0 ? 'text-emerald-300 font-bold' : diff.hpDiff < 0 ? 'text-rose-400' : 'text-slate-400'}>
                                HP {fmtDiff(diff.hpDiff)}
                              </span>
                              <span className="text-slate-600">/</span>
                              <span className={diff.mpDiff > 0 ? 'text-emerald-300 font-bold' : diff.mpDiff < 0 ? 'text-rose-400' : 'text-slate-400'}>
                                MP {fmtDiff(diff.mpDiff)}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1 shrink-0">
                            <button
                              type="button"
                              data-testid={`lock-item-${item.id}`}
                              onClick={() => onToggleLockEquipment(item.id)}
                              title={locked ? 'ロック解除（売却・分解を許可）' : 'お気に入りロック（誤売却・分解から保護）'}
                              className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border transition ${
                                locked
                                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              }`}
                            >
                              {locked ? '🔒 保護中' : '🔓 ロック'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onEquipBagItem(item)}
                              className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold cursor-pointer"
                            >
                              装着
                            </button>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => onDismantleItem(item)}
                              className="px-2 py-1 rounded bg-purple-700 hover:bg-purple-600 disabled:opacity-35 disabled:cursor-not-allowed text-white text-[10px] font-bold cursor-pointer"
                            >
                              分解
                            </button>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => onSellBagItem(item)}
                              className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-35 disabled:cursor-not-allowed text-slate-950 text-[10px] font-bold cursor-pointer"
                            >
                              売却 (+{item.sellValue.toLocaleString()}G)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredGroups.map((g) => {
                  const rInfo = getEquipmentRarityInfo(g.rarity);
                  const firstBag = g.bagItems[0];
                  return (
                    <div
                      key={g.key}
                      className="p-3 rounded-xl border bg-slate-900/95 border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}
                          >
                            {rInfo.label}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/70 border border-slate-700 text-slate-200">
                            {slotIcon(g.slot)} {slotLabel(g.slot)}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-white truncate">
                            {g.baseName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1">
                          ATK +{g.atkBonus} · 会心 +{g.critBonus}% · HP +{g.maxHpBonus} · MP +{g.maxMpBonus}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                        <div className="text-right">
                          <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-emerald-400/50 text-emerald-300 font-extrabold text-xs">
                            所持 {g.totalCount}個
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {g.equippedCount > 0 ? `装備中 ${g.equippedCount}` : ''}
                            {g.equippedCount > 0 && g.bagCount > 0 ? ' · ' : ''}
                            {g.bagCount > 0 ? `装備袋 ${g.bagCount}` : ''}
                          </div>
                        </div>
                        {firstBag && (
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => onEquipBagItem(firstBag)}
                              className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold cursor-pointer"
                            >
                              装着
                            </button>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => onDismantleItem(firstBag)}
                                className="px-2 py-0.5 rounded bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-bold cursor-pointer"
                              >
                                分解
                              </button>
                              <button
                                type="button"
                                onClick={() => onSellBagItem(firstBag)}
                                className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 text-[10px] font-bold cursor-pointer"
                              >
                                売却
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Dedicated All-Materials Count View */}
        {activeTab === 'materials' && (
          <div data-testid="inventory-all-materials-view" className="space-y-3">
            {/* Alchemy Proficiency & Recipe Unlock Panel */}
            <div
              data-testid="alchemy-proficiency-panel"
              className="p-3 rounded-xl bg-slate-900 border border-emerald-500/50 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-emerald-300">
                    ⚗️ 錬金術熟練度（ワールド採取 ＆ 調理・調合で上昇）
                  </div>
                  <div className="text-[10px] text-slate-400">
                    採取や調合で熟練度EXPを獲得し、上位の秘薬・極上料理レシピを開放します
                  </div>
                </div>
                <span className="text-xs font-extrabold text-amber-300 font-mono-num">
                  Alchemy Lv.{alchemy.level} {alchemy.isMax ? '(MAX)' : `· ${alchemy.exp} / ${alchemy.nextExp} EXP`}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-300"
                  style={{ width: `${alchemy.progressPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {RECIPES.map((rec) => {
                  const reqLv = rec.unlockAlchemyLv || 1;
                  const unlocked = alchemy.level >= reqLv;
                  return (
                    <div
                      key={rec.id}
                      className={`p-2 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                        unlocked
                          ? 'bg-slate-950 border-emerald-500/40 text-slate-100'
                          : 'bg-slate-950/60 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">
                          {unlocked ? '🔓' : '🔒'} {rec.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {rec.requiredMaterial} ×{rec.requiredCount} · {rec.effectText}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold shrink-0 ${
                          unlocked ? 'text-emerald-300' : 'text-amber-400'
                        }`}
                      >
                        {unlocked ? '開放済み' : `要Lv.${reqLv}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sub-filter controls for All Materials */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-2">
              <span className="text-[10px] text-slate-400 font-bold mr-1">分類:</span>
              {(
                [
                  { id: 'all' as const, label: `すべて (${allMaterialsTotalCount}個)` },
                  { id: 'drops' as const, label: `🐉 モンスタードロップ (${monsterDropsOwnedTotal}個)` },
                  { id: 'gather' as const, label: `🌿 採取・魔石・結晶 (${gatheringOwnedTotal + player.stones + (player.equipShards || 0)}個)` },
                  { id: 'consumables' as const, label: `🧪 消耗品・釣果 (${combatItemsOwnedTotal + fishOwnedTotal}個)` },
                ]
              ).map((mf) => (
                <button
                  key={mf.id}
                  type="button"
                  onClick={() => setMaterialFilter(mf.id)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer border transition ${
                    materialFilter === mf.id
                      ? 'bg-sky-500 text-slate-950 border-sky-400'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {mf.label}
                </button>
              ))}
            </div>

            {/* Special Resources / Currencies */}
            {(materialFilter === 'all' || materialFilter === 'gather') && (
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-purple-500/40">
                  <div className="text-[10px] text-slate-400">💎 精錬魔石</div>
                  <div className="text-sm font-extrabold text-purple-300 mt-0.5">
                    {player.stones} 個
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-sky-500/40">
                  <div className="text-[10px] text-slate-400">✨ 星辰の装備結晶</div>
                  <div className="text-sm font-extrabold text-sky-300 mt-0.5">
                    {player.equipShards || 0} 個
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-amber-500/40">
                  <div className="text-[10px] text-slate-400">🏅 ギルド勲章</div>
                  <div className="text-sm font-extrabold text-amber-300 mt-0.5">
                    {player.guildMedals || 0} 個
                  </div>
                </div>
              </div>
            )}

            {/* Monster Drops Count List */}
            {(materialFilter === 'all' || materialFilter === 'drops') && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-emerald-300">
                  🐉 モンスタードロップ素材 (全{MONSTER_DROP_ITEMS.length}種 / 計{monsterDropsOwnedTotal}個)
                </div>
                {MONSTER_DROP_ITEMS.map((d) => {
                  const owned = materials[d.name] || 0;
                  const lifetimeCount = journal.items[d.id]?.totalCollected || 0;
                  return (
                    <div
                      key={d.id}
                      data-testid={`drop-item-${d.id}`}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        owned > 0
                          ? 'bg-slate-900 border-emerald-500/50'
                          : 'bg-slate-950 border-slate-800 opacity-85'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">
                            {d.rarityLabel}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-white">{d.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">{d.desc}</div>
                        <div className="text-[10px] text-amber-300 mt-0.5">
                          ドロップ元: {d.sourceMonster} · 売価 {d.unitPrice.toLocaleString()} G/個
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        <div className="text-right">
                          <div
                            className={`px-2.5 py-1 rounded-lg border font-extrabold text-xs ${
                              owned > 0
                                ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                                : 'bg-slate-900 border-slate-700 text-slate-400'
                            }`}
                          >
                            所持 {owned}個
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            累計: {lifetimeCount}個
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            disabled={owned <= 0}
                            onClick={() =>
                              onBuybackItem(
                                {
                                  name: d.name,
                                  category: 'material',
                                  unitPrice: d.unitPrice,
                                  desc: d.desc,
                                },
                                false
                              )
                            }
                            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-slate-950 text-[10px] font-bold cursor-pointer"
                          >
                            1個売却
                          </button>
                          <button
                            type="button"
                            disabled={owned <= 0}
                            onClick={() =>
                              onBuybackItem(
                                {
                                  name: d.name,
                                  category: 'material',
                                  unitPrice: d.unitPrice,
                                  desc: d.desc,
                                },
                                true
                              )
                            }
                            className="px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 text-[10px] font-bold cursor-pointer"
                          >
                            全て売る
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Field Gathering & Extra Materials */}
            {(materialFilter === 'all' || materialFilter === 'gather') && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-emerald-300">
                  🌿 フィールド採取・食材素材 (計{gatheringOwnedTotal + extraMaterialsTotal}個)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {GATHERING_DEFINITIONS.map((g) => {
                    const qty = materials[g.name] || 0;
                    return (
                      <div
                        key={g.name}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {g.icon} {g.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{g.desc}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-200 text-xs font-extrabold shrink-0">
                          {qty}個
                        </span>
                      </div>
                    );
                  })}
                  {extraMaterialEntries.map(([name, qty]) => (
                    <div
                      key={name}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div className="text-xs font-bold text-white truncate">📦 {name}</div>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-200 text-xs font-extrabold shrink-0">
                        {qty}個
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Combat Consumables & Fish */}
            {(materialFilter === 'all' || materialFilter === 'consumables') && (
              <>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-sky-300">
                    🧪 携帯戦闘アイテム・消耗品 (計{combatItemsOwnedTotal}個)
                  </div>
                  {COMBAT_ITEMS.map((c) => {
                    const qty = player.combatItems?.[c.id] || 0;
                    return (
                      <div
                        key={c.id}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white">
                            {c.icon} {c.name}{' '}
                            <span className="text-sky-300 font-extrabold">({qty}個)</span>
                          </div>
                          <div className="text-[10px] text-slate-400">{c.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={qty <= 0}
                          onClick={() => onUseCombatItem(c)}
                          className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-[10px] font-bold cursor-pointer shrink-0"
                        >
                          使用
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-cyan-300">
                    🐟 星見の泉 釣果 (計{fishOwnedTotal}匹)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FISH_SPECIES.map((f) => {
                      const qty = fishCounts[f.id] || 0;
                      return (
                        <div
                          key={f.id}
                          className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{f.name}</div>
                            <div className="text-[10px] text-slate-400">{f.rarity}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-200 text-xs font-extrabold shrink-0">
                            {qty}匹
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
