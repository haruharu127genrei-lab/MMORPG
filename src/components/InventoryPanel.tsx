import React, { useMemo, useState } from 'react';
import {
  ALL_EQUIPMENT_SLOTS,
  AUTHENTIC_CRAFTING_MATERIALS,
  AutoSellSettings,
  BUYBACK_CATALOG,
  BuybackItemConfig,
  COMBAT_ITEMS,
  CombatItemDefinition,
  DEFAULT_AUTO_SELL_SETTINGS,
  EQUIPMENT_RARITIES,
  EquipmentItem,
  EquipmentRarityId,
  EquipmentSlot,
  FISH_SPECIES,
  MONSTER_DROP_ITEMS,
  PlayerState,
  SKILL_BOOK_BY_ID,
  SKILL_BOOK_ELEMENT_META,
  computeEquipmentBonuses,
  getEquipmentRarityBorderClass,
  getEquipmentRarityFrameClass,
  getEquipmentRarityInfo,
  getEquipmentSlotIcon,
  getEquipmentSlotLabel,
  getEquippedItemForSlot,
  getGearEnhanceLv,
  isEquipmentLocked,
  isSkillUnlocked,
  normalizeEquipmentSlot,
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
  onEquipBestGear: () => void;
  onLearnSkillBook?: (skillId: string) => void;
}

type InventoryTab = 'equipment' | 'materials' | 'tools';
type MaterialCategoryFilter = 'all' | 'craft_relic' | 'monster_drop' | 'gathering' | 'fish';
type EquipSlotFilter = 'all' | EquipmentSlot;
type EquipSortBy = 'rarity_desc' | 'atk_desc' | 'hp_desc';

interface UnifiedMaterialRow {
  id: string;
  name: string;
  icon: string;
  category: Exclude<MaterialCategoryFilter, 'all'>;
  categoryLabel: string;
  sourceLabel: string;
  count: number;
  unitPrice: number;
  buybackItem: BuybackItemConfig | null;
}

const GATHERING_DEFINITIONS: Array<{
  name: string;
  icon: string;
  source: string;
  unitPrice: number;
}> = [
  { name: '生命の薬草', icon: '🌿', source: 'フィールド採取', unitPrice: 8 },
  { name: '青銅の鉱脈', icon: '⛏️', source: 'フィールド採掘', unitPrice: 12 },
  { name: '星辰の魔晶石', icon: '💎', source: '希少鉱脈・討伐', unitPrice: 30 },
  { name: 'ドラゴンの霜降り肉', icon: '🥩', source: '強敵・竜種ドロップ', unitPrice: 45 },
];

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  player,
  materials,
  fishCounts,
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
  onLearnSkillBook,
}) => {
  const [activeTab, setActiveTab] = useState<InventoryTab>('equipment');
  const [slotFilter, setSlotFilter] = useState<EquipSlotFilter>('all');
  const [equipSort, setEquipSort] = useState<EquipSortBy>('rarity_desc');
  const [equipSearch, setEquipSearch] = useState('');

  const [materialCategory, setMaterialCategory] = useState<MaterialCategoryFilter>('all');
  const [materialSearch, setMaterialSearch] = useState('');
  const [ownedOnly, setOwnedOnly] = useState(true);
  const [presetToast, setPresetToast] = useState<PresetSwitchToast | null>(null);

  const bagItems = player.equipmentBag || [];
  const eqBonuses = computeEquipmentBonuses(player);
  const autoSell = player.autoSellSettings || DEFAULT_AUTO_SELL_SETTINGS;
  const presets = player.equipmentPresets || [null, null, null];

  const ownedSkillBooks = useMemo(() => {
    const entries = Object.entries(player.skillBooks || {})
      .filter(([, count]) => count > 0)
      .map(([skillId, count]) => ({
        skillId,
        count,
        book: SKILL_BOOK_BY_ID[skillId] || null,
        unlocked: isSkillUnlocked(player, skillId),
      }))
      .filter((entry) => entry.book !== null);
    return entries.sort((a, b) => Number(a.unlocked) - Number(b.unlocked) || b.count - a.count);
  }, [player]);

  const totalSkillBookCount = useMemo(
    () => ownedSkillBooks.reduce((sum, entry) => sum + entry.count, 0),
    [ownedSkillBooks]
  );

  // Build unified, cleanly categorized material rows
  const allMaterialRows = useMemo<UnifiedMaterialRow[]>(() => {
    const rows: UnifiedMaterialRow[] = [];
    const seenNames = new Set<string>();

    // 1. Authentic crafting relics
    for (const mat of AUTHENTIC_CRAFTING_MATERIALS) {
      seenNames.add(mat.name);
      rows.push({
        id: `craft_${mat.id}`,
        name: mat.name,
        icon: mat.icon,
        category: 'craft_relic',
        categoryLabel: '鍛造遺品',
        sourceLabel: mat.sourceHint,
        count: materials[mat.name] || 0,
        unitPrice: mat.sellPrice,
        buybackItem: BUYBACK_CATALOG.find((b) => b.name === mat.name) || null,
      });
    }

    // 2. Gathering materials
    for (const g of GATHERING_DEFINITIONS) {
      seenNames.add(g.name);
      rows.push({
        id: `gather_${g.name}`,
        name: g.name,
        icon: g.icon,
        category: 'gathering',
        categoryLabel: '採取素材',
        sourceLabel: g.source,
        count: materials[g.name] || 0,
        unitPrice: g.unitPrice,
        buybackItem: BUYBACK_CATALOG.find((b) => b.name === g.name) || null,
      });
    }

    // 3. Monster drop items
    for (const drop of MONSTER_DROP_ITEMS) {
      if (seenNames.has(drop.name)) continue;
      seenNames.add(drop.name);
      rows.push({
        id: `drop_${drop.id}`,
        name: drop.name,
        icon: '📦',
        category: 'monster_drop',
        categoryLabel: '討伐ドロップ',
        sourceLabel: drop.sourceMonster,
        count: materials[drop.name] || 0,
        unitPrice: drop.unitPrice,
        buybackItem: BUYBACK_CATALOG.find((b) => b.name === drop.name) || null,
      });
    }

    // 4. Fish catches
    for (const fish of FISH_SPECIES) {
      rows.push({
        id: `fish_${fish.id}`,
        name: fish.name,
        icon: '🐟',
        category: 'fish',
        categoryLabel: '釣り釣果',
        sourceLabel: `${fish.rarity} 釣り堀`,
        count: fishCounts[fish.id] || 0,
        unitPrice: Math.min(300, fish.goldValue),
        buybackItem: null,
      });
    }

    // 5. Any extra custom materials in state
    for (const [name, count] of Object.entries(materials)) {
      if (seenNames.has(name) || count <= 0) continue;
      seenNames.add(name);
      const buy = BUYBACK_CATALOG.find((b) => b.name === name) || null;
      rows.push({
        id: `extra_${name}`,
        name,
        icon: '🧺',
        category: 'gathering',
        categoryLabel: 'その他素材',
        sourceLabel: '冒険の入手品',
        count,
        unitPrice: buy?.unitPrice || 10,
        buybackItem: buy,
      });
    }

    return rows;
  }, [materials, fishCounts]);

  const materialCategoryCounts = useMemo(() => {
    const counts = {
      all: 0,
      craft_relic: 0,
      monster_drop: 0,
      gathering: 0,
      fish: 0,
    };
    for (const r of allMaterialRows) {
      counts.all += r.count;
      counts[r.category] += r.count;
    }
    return counts;
  }, [allMaterialRows]);

  const filteredMaterials = useMemo(() => {
    const q = materialSearch.trim().toLowerCase();
    return allMaterialRows
      .filter((row) => {
        if (ownedOnly && row.count <= 0) return false;
        if (materialCategory !== 'all' && row.category !== materialCategory) return false;
        if (q && !row.name.toLowerCase().includes(q) && !row.sourceLabel.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.count - a.count || b.unitPrice - a.unitPrice);
  }, [allMaterialRows, ownedOnly, materialCategory, materialSearch]);

  const filteredBagItems = useMemo(() => {
    const q = equipSearch.trim().toLowerCase();
    return bagItems
      .filter((item) => {
        if (slotFilter !== 'all' && normalizeEquipmentSlot(item.slot) !== slotFilter) return false;
        if (q && !item.baseName.toLowerCase().includes(q) && !item.rarity.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (equipSort === 'atk_desc') return b.atkBonus - a.atkBonus;
        if (equipSort === 'hp_desc') return b.maxHpBonus - a.maxHpBonus;
        const ra = getEquipmentRarityInfo(a.rarity).rankIndex;
        const rb = getEquipmentRarityInfo(b.rarity).rankIndex;
        return rb - ra || b.atkBonus - a.atkBonus;
      });
  }, [bagItems, slotFilter, equipSort, equipSearch]);

  const handleApplyPreset = (slotIndex: 1 | 2 | 3) => {
    const res = onApplyEquipmentPreset(slotIndex);
    if (res) {
      setPresetToast(res);
      window.setTimeout(() => {
        setPresetToast((prev) => (prev === res ? null : prev));
      }, 3200);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="インベントリ・装備袋＆全素材カウント"
      data-testid="inventory-panel-modal"
      className="bg-slate-950/96 border border-slate-700 rounded-2xl p-4 sm:p-5 w-[820px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl text-slate-100"
    >
      {/* Clean Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3 mb-3 shrink-0">
        <div>
          <h3 className="font-extrabold text-base sm:text-lg text-amber-300 tracking-tight">
            🎒 インベントリ・装備袋 ＆ 全素材一覧
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 font-mono-num mt-1">
            <span>
              所持金 <strong className="text-amber-300">{player.gold.toLocaleString()} G</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              精錬魔石 <strong className="text-purple-300">{player.stones.toLocaleString()}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              装備結晶 <strong className="text-cyan-300">{(player.equipShards || 0).toLocaleString()}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              装備袋 <strong className="text-white">{bagItems.length}/24</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              全素材 <strong className="text-emerald-300">{materialCategoryCounts.all.toLocaleString()}個</strong>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseModal}
          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
        >
          閉じる [Esc]
        </button>
      </div>

      {/* Top 3 Primary Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 mb-3 shrink-0">
        <button
          type="button"
          data-testid="inventory-tab-equipment"
          onClick={() => setActiveTab('equipment')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'equipment'
              ? 'bg-amber-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          ⚔️ 装備中・装備袋 ({bagItems.length})
        </button>
        <button
          type="button"
          data-testid="inventory-tab-materials"
          onClick={() => setActiveTab('materials')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'materials'
              ? 'bg-emerald-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          📦 全素材・ドロップ ({materialCategoryCounts.all.toLocaleString()})
        </button>
        <button
          type="button"
          data-testid="inventory-tab-tools"
          onClick={() => setActiveTab('tools')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'tools'
              ? 'bg-sky-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          📖 スキルブック・道具・設定 ({totalSkillBookCount})
        </button>
      </div>

      {presetToast && (
        <div className="mb-2.5 rounded-lg border border-emerald-500/50 bg-emerald-950/50 px-3 py-2 text-xs text-emerald-200 font-mono-num shrink-0">
          『{presetToast.presetName}』へ切替完了 · ATK{' '}
          {presetToast.atkDiff >= 0 ? `+${presetToast.atkDiff}` : presetToast.atkDiff} / 会心{' '}
          {presetToast.critDiff >= 0 ? `+${presetToast.critDiff}` : presetToast.critDiff}% / HP{' '}
          {presetToast.hpDiff >= 0 ? `+${presetToast.hpDiff}` : presetToast.hpDiff} / MP{' '}
          {presetToast.mpDiff >= 0 ? `+${presetToast.mpDiff}` : presetToast.mpDiff}
        </div>
      )}

      {/* TAB 1: Equipment & Bag */}
      {activeTab === 'equipment' && (
        <div className="overflow-y-auto space-y-3 pr-1 flex-1">
          {/* Equipped 6-Slot Overview */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800">
              <div className="text-xs font-bold text-amber-300">
                装着中の装備（6部位）
              </div>
              <div className="text-xs font-mono-num text-emerald-300">
                合計補正 ATK+{eqBonuses.atkBonus} · 会心+{eqBonuses.critBonus}% · HP+{eqBonuses.maxHpBonus} · MP+{eqBonuses.maxMpBonus}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_EQUIPMENT_SLOTS.map((slot) => {
                const eq = getEquippedItemForSlot(player, slot);
                const rInfo = getEquipmentRarityInfo(eq?.rarity);
                const enhLv = getGearEnhanceLv(player, slot);
                const itemName = slot === 'weapon' ? player.weaponName : eq?.baseName || '未装備';
                const locked = eq ? isEquipmentLocked(player, eq.id) : false;
                return (
                  <div
                    key={slot}
                    className={`rounded-lg border px-2.5 py-2 bg-slate-950/90 ${getEquipmentRarityBorderClass(eq?.rarity)}`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="text-slate-400 font-semibold">
                        {getEquipmentSlotIcon(slot)} {getEquipmentSlotLabel(slot)}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className={`font-extrabold ${rInfo.textClass}`}>{rInfo.id}</span>
                        {eq && (
                          <button
                            type="button"
                            onClick={() => onToggleLockEquipment(eq.id)}
                            title={locked ? 'ロック解除' : '誤分解防止ロック'}
                            className="text-[11px] cursor-pointer opacity-80 hover:opacity-100"
                          >
                            {locked ? '🔒' : '🔓'}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-white truncate mt-0.5">
                      {itemName} <span className="text-amber-300 font-mono-num">+{enhLv}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono-num mt-0.5 truncate">
                      ATK+{eq?.atkBonus || 0} · HP+{eq?.maxHpBonus || 0} · 会心+{eq?.critBonus || 0}%
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bag Toolbar */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-white">
                装備袋一覧 ({filteredBagItems.length} / {bagItems.length}件)
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onEquipBestGear}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  ⚡ 最強装備を一括装着
                </button>
                <button
                  type="button"
                  onClick={onDismantleAllLow}
                  disabled={bagItems.length === 0}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer"
                >
                  💎 低ランク一括分解
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={equipSearch}
                onChange={(e) => setEquipSearch(e.target.value)}
                placeholder="装備名・レア度で検索..."
                className="flex-1 min-w-[160px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value as EquipSlotFilter)}
                aria-label="部位で絞り込み"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="all">全部位</option>
                {ALL_EQUIPMENT_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {getEquipmentSlotLabel(s)}
                  </option>
                ))}
              </select>
              <select
                value={equipSort}
                onChange={(e) => setEquipSort(e.target.value as EquipSortBy)}
                aria-label="並び替え"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="rarity_desc">レア度高い順</option>
                <option value="atk_desc">ATK高い順</option>
                <option value="hp_desc">HP高い順</option>
              </select>
            </div>

            {filteredBagItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                該当する装備はありません。モンスター討伐・クラフト・装備ガチャで入手できます。
              </div>
            ) : (
              <div className="divide-y divide-slate-800/90 rounded-lg border border-slate-800 bg-slate-950/90 overflow-hidden">
                {filteredBagItems.map((item) => {
                  const rInfo = getEquipmentRarityInfo(item.rarity);
                  const locked = isEquipmentLocked(player, item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3 py-2.5 border-l-4 ${getEquipmentRarityFrameClass(item.rarity)}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-extrabold ${rInfo.textClass}`}>
                            [{rInfo.label}]
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {getEquipmentSlotIcon(item.slot)} {item.baseName}
                            {(item.enhanceLv || 0) > 0 ? ` +${item.enhanceLv}` : ''}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {getEquipmentSlotLabel(item.slot)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                          ATK+{item.atkBonus} · 会心+{item.critBonus}% · HP+{item.maxHpBonus} · MP+{item.maxMpBonus}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLockEquipment(item.id)}
                          className="min-h-[30px] px-2 rounded bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer"
                          title={locked ? 'ロック解除' : 'ロック'}
                        >
                          {locked ? '🔒' : '🔓'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onEquipBagItem(item)}
                          className="min-h-[30px] px-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          装着
                        </button>
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => onDismantleItem(item)}
                          className="min-h-[30px] px-2.5 rounded bg-cyan-700 hover:bg-cyan-600 disabled:opacity-35 text-white text-[11px] font-bold cursor-pointer"
                        >
                          分解
                        </button>
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => onSellBagItem(item)}
                          className="min-h-[30px] px-2.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-amber-300 text-[11px] font-bold font-mono-num cursor-pointer"
                        >
                          +{item.sellValue.toLocaleString()}G
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Clean Categorized Materials & Drops Table */}
      {activeTab === 'materials' && (
        <div className="flex flex-col flex-1 min-h-0 space-y-2.5">
          {/* Category Filter Strip + Search */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: `すべて (${materialCategoryCounts.all})` },
                { id: 'craft_relic', label: `鍛造遺品 (${materialCategoryCounts.craft_relic})` },
                { id: 'monster_drop', label: `討伐ドロップ (${materialCategoryCounts.monster_drop})` },
                { id: 'gathering', label: `採取素材 (${materialCategoryCounts.gathering})` },
                { id: 'fish', label: `釣り (${materialCategoryCounts.fish})` },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMaterialCategory(cat.id)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  materialCategory === cat.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              type="search"
              value={materialSearch}
              onChange={(e) => setMaterialSearch(e.target.value)}
              placeholder="素材名・ドロップ元モンスターで検索..."
              className="flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none px-2">
              <input
                type="checkbox"
                checked={ownedOnly}
                onChange={(e) => setOwnedOnly(e.target.checked)}
                className="accent-emerald-500"
              />
              所持中のみ表示
            </label>
          </div>

          {/* Clean Tabular List */}
          <div className="overflow-y-auto flex-1 rounded-xl border border-slate-800 bg-slate-900/75">
            <div className="grid grid-cols-12 gap-2 px-3 py-2 border-b border-slate-800 bg-slate-900 text-[11px] font-bold text-slate-400 sticky top-0 z-10">
              <div className="col-span-5 sm:col-span-5">素材名 / 入手先</div>
              <div className="col-span-2 text-center hidden sm:block">分類</div>
              <div className="col-span-2 sm:col-span-1 text-right">所持</div>
              <div className="col-span-2 text-right">買取単価</div>
              <div className="col-span-3 sm:col-span-2 text-right">即売却</div>
            </div>

            {filteredMaterials.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                該当する素材がありません。「所持中のみ表示」を外すと全カタログを確認できます。
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {filteredMaterials.map((row) => (
                  <div
                    key={row.id}
                    className={`grid grid-cols-12 gap-2 items-center px-3 py-2.5 text-xs ${
                      row.count > 0 ? 'bg-slate-950/60' : 'bg-slate-950/20 opacity-60'
                    }`}
                  >
                    <div className="col-span-5 sm:col-span-5 min-w-0">
                      <div className="font-bold text-white truncate">
                        {row.icon} {row.name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{row.sourceLabel}</div>
                    </div>

                    <div className="col-span-2 text-center hidden sm:block text-[11px] text-slate-400">
                      {row.categoryLabel}
                    </div>

                    <div className="col-span-2 sm:col-span-1 text-right font-mono-num font-extrabold text-emerald-300">
                      ×{row.count.toLocaleString()}
                    </div>

                    <div className="col-span-2 text-right font-mono-num text-amber-300">
                      {row.unitPrice.toLocaleString()} G
                    </div>

                    <div className="col-span-3 sm:col-span-2 flex justify-end gap-1">
                      {row.buybackItem && row.count > 0 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onBuybackItem(row.buybackItem!, false)}
                            className="min-h-[28px] px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer"
                          >
                            1個
                          </button>
                          <button
                            type="button"
                            onClick={() => onBuybackItem(row.buybackItem!, true)}
                            className="min-h-[28px] px-2 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-[10px] font-bold cursor-pointer"
                          >
                            全部
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] text-slate-500">—</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Owned Skill Books, Combat Items, Presets & Auto-Sell */}
      {activeTab === 'tools' && (
        <div className="overflow-y-auto space-y-3 pr-1 flex-1">
          {/* Owned Skill Books */}
          <section className="rounded-xl border border-indigo-500/40 bg-slate-900/80 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-indigo-300">
                📖 所持スキルブック（合計 {totalSkillBookCount} 冊）
              </div>
              <span className="text-[11px] text-slate-400">
                通常1% · BOSS 5% · レイド 7% · ボスラッシュ 0%
              </span>
            </div>
            {ownedSkillBooks.length === 0 ? (
              <div className="text-xs text-slate-400 py-2">
                所持中のスキルブックはありません。モンスターやボスを討伐して新しい技を習得しましょう。
              </div>
            ) : (
              <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/90">
                {ownedSkillBooks.map(({ skillId, count, book, unlocked }) => {
                  if (!book) return null;
                  const elMeta = SKILL_BOOK_ELEMENT_META[book.element];
                  return (
                    <div
                      key={skillId}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white">
                          {elMeta.icon} {book.bookName}{' '}
                          <span className="font-mono-num text-amber-300">×{count}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {book.rarity} · {book.skill.roleClue} · 威力 {book.skill.baseDmg}
                        </div>
                      </div>
                      {onLearnSkillBook && (
                        <button
                          type="button"
                          onClick={() => onLearnSkillBook(skillId)}
                          className={`min-h-[32px] px-3 rounded-lg text-[11px] font-bold cursor-pointer ${
                            unlocked
                              ? 'bg-slate-800 hover:bg-slate-700 text-amber-200'
                              : 'bg-indigo-500 hover:bg-indigo-400 text-white'
                          }`}
                        >
                          {unlocked ? '研究分解 (+魔石2 / +300G)' : '📖 習得する'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Combat Consumable Items */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
            <div className="text-xs font-bold text-sky-300">🧪 戦闘アイテム</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COMBAT_ITEMS.map((item) => {
                const qty = player.combatItems?.[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {item.icon} {item.name}{' '}
                        <span className="font-mono-num text-emerald-300">×{qty}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={qty <= 0}
                      onClick={() => onUseCombatItem(item)}
                      className="min-h-[30px] px-2.5 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      使用
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Equipment Presets */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
            <div className="text-xs font-bold text-amber-300">🧭 装備プリセット（3枠）</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((slotIndex) => {
                const preset = presets[slotIndex - 1];
                return (
                  <div
                    key={slotIndex}
                    className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5 space-y-2 text-xs"
                  >
                    <div className="font-bold text-white truncate">
                      {preset ? preset.name : `プリセット ${slotIndex}（未登録）`}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {preset ? `${preset.weaponItem.baseName} 他` : '現在の6部位を保存できます'}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSaveEquipmentPreset(slotIndex)}
                        className="flex-1 min-h-[30px] rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        保存
                      </button>
                      <button
                        type="button"
                        disabled={!preset}
                        onClick={() => handleApplyPreset(slotIndex)}
                        className="flex-1 min-h-[30px] rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-35 text-slate-950 text-[11px] font-bold cursor-pointer"
                      >
                        呼出
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Auto-Sell Settings */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-slate-200">⚙️ 低ランク自動売却設定</div>
              <button
                type="button"
                onClick={onExecuteAutoSell}
                className="min-h-[30px] px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
              >
                今すぐ一括自動売却を実行
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSell.enabled}
                  onChange={(e) =>
                    onUpdateAutoSellSettings({ ...autoSell, enabled: e.target.checked })
                  }
                  className="accent-amber-500"
                />
                ドロップ時自動売却を有効化
              </label>
              <label className="inline-flex items-center gap-1.5">
                <span className="text-slate-400">対象上限ランク:</span>
                <select
                  value={autoSell.maxRarity}
                  onChange={(e) =>
                    onUpdateAutoSellSettings({
                      ...autoSell,
                      maxRarity: e.target.value as EquipmentRarityId,
                    })
                  }
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                >
                  {EQUIPMENT_RARITIES.slice(0, 6).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id}ランク以下
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
