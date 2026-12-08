import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('冒険者'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const playerSaves = pgTable('player_saves', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(),
  slotIndex: integer('slot_index').notNull().default(1),
  saveLabel: text('save_label').notNull().default('メインセーブ'),
  playerJson: text('player_json').notNull(),
  materialsJson: text('materials_json').notNull(),
  journalJson: text('journal_json').notNull(),
  extraStateJson: text('extra_state_json').notNull(),
  level: integer('level').notNull().default(18),
  gold: integer('gold').notNull().default(3500),
  weaponLv: integer('weapon_lv').notNull().default(0),
  labyrinthFloor: integer('labyrinth_floor').notNull().default(1),
  infiniteFloor: integer('infinite_floor').notNull().default(1),
  fulfillmentPts: integer('fulfillment_pts').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const playerShops = pgTable('player_shops', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(),
  ownerName: text('owner_name').notNull(),
  plotId: text('plot_id').notNull(),
  shopName: text('shop_name').notNull(),
  specialty: text('specialty').notNull(),
  shopLevel: integer('shop_level').notNull().default(1),
  dailyIncome: integer('daily_income').notNull().default(500),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const tradeListings = pgTable('trade_listings', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull(),
  traderName: text('trader_name').notNull(),
  offeredItemJson: text('offered_item_json').notNull(),
  requestedGold: integer('requested_gold').notNull().default(0),
  requestedShards: integer('requested_shards').notNull().default(0),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  saves: many(playerSaves),
}));
