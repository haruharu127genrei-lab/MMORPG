import { db } from './index.ts';
import { users, playerSaves, playerShops, tradeListings } from './schema.ts';
import { eq, and, desc } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, displayName: string = '冒険者') {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Database user sync failed. Please try again later.', { cause: error });
  }
}

export async function getUserSaveSlots(uid: string) {
  try {
    return await db
      .select()
      .from(playerSaves)
      .where(eq(playerSaves.uid, uid))
      .orderBy(playerSaves.slotIndex);
  } catch (error) {
    console.error('Database query failed in getUserSaveSlots:', error);
    throw new Error('Failed to load save slots from database.', { cause: error });
  }
}

export async function upsertPlayerSaveSlot(params: {
  uid: string;
  slotIndex: number;
  saveLabel: string;
  playerJson: string;
  materialsJson: string;
  journalJson: string;
  extraStateJson: string;
  level: number;
  gold: number;
  weaponLv: number;
  labyrinthFloor: number;
  infiniteFloor: number;
  fulfillmentPts: number;
}) {
  try {
    const existing = await db
      .select()
      .from(playerSaves)
      .where(and(eq(playerSaves.uid, params.uid), eq(playerSaves.slotIndex, params.slotIndex)));

    if (existing.length > 0) {
      const updated = await db
        .update(playerSaves)
        .set({
          saveLabel: params.saveLabel,
          playerJson: params.playerJson,
          materialsJson: params.materialsJson,
          journalJson: params.journalJson,
          extraStateJson: params.extraStateJson,
          level: params.level,
          gold: params.gold,
          weaponLv: params.weaponLv,
          labyrinthFloor: params.labyrinthFloor,
          infiniteFloor: params.infiniteFloor,
          fulfillmentPts: params.fulfillmentPts,
          updatedAt: new Date(),
        })
        .where(eq(playerSaves.id, existing[0].id))
        .returning();
      return updated[0];
    } else {
      const inserted = await db
        .insert(playerSaves)
        .values({
          uid: params.uid,
          slotIndex: params.slotIndex,
          saveLabel: params.saveLabel,
          playerJson: params.playerJson,
          materialsJson: params.materialsJson,
          journalJson: params.journalJson,
          extraStateJson: params.extraStateJson,
          level: params.level,
          gold: params.gold,
          weaponLv: params.weaponLv,
          labyrinthFloor: params.labyrinthFloor,
          infiniteFloor: params.infiniteFloor,
          fulfillmentPts: params.fulfillmentPts,
        })
        .returning();
      return inserted[0];
    }
  } catch (error) {
    console.error('Database query failed in upsertPlayerSaveSlot:', error);
    throw new Error('Failed to save player data to database.', { cause: error });
  }
}

export async function deleteSingleSaveSlot(uid: string, slotIndex: number) {
  try {
    await db
      .delete(playerSaves)
      .where(and(eq(playerSaves.uid, uid), eq(playerSaves.slotIndex, slotIndex)));
    return { deletedSlot: slotIndex };
  } catch (error) {
    console.error('Database query failed in deleteSingleSaveSlot:', error);
    throw new Error('Failed to delete save slot from database.', { cause: error });
  }
}

export async function wipeAllUserDatabaseRecords(uid: string) {
  try {
    await db.delete(playerSaves).where(eq(playerSaves.uid, uid));
    await db.delete(playerShops).where(eq(playerShops.uid, uid));
    await db.delete(tradeListings).where(eq(tradeListings.uid, uid));
    return { wiped: true };
  } catch (error) {
    console.error('Database query failed in wipeAllUserDatabaseRecords:', error);
    throw new Error('Failed to wipe database records.', { cause: error });
  }
}

export async function getAllOpenTrades() {
  try {
    return await db
      .select()
      .from(tradeListings)
      .where(eq(tradeListings.status, 'open'))
      .orderBy(desc(tradeListings.id))
      .limit(25);
  } catch (error) {
    console.error('Database query failed in getAllOpenTrades:', error);
    throw new Error('Failed to fetch trade listings.', { cause: error });
  }
}

export async function createTradeListing(params: {
  uid: string;
  traderName: string;
  offeredItemJson: string;
  requestedGold: number;
  requestedShards: number;
}) {
  try {
    const res = await db
      .insert(tradeListings)
      .values({
        uid: params.uid,
        traderName: params.traderName,
        offeredItemJson: params.offeredItemJson,
        requestedGold: params.requestedGold,
        requestedShards: params.requestedShards,
        status: 'open',
      })
      .returning();
    return res[0];
  } catch (error) {
    console.error('Database query failed in createTradeListing:', error);
    throw new Error('Failed to create trade listing.', { cause: error });
  }
}

export async function completeTradeListing(tradeId: number) {
  try {
    const res = await db
      .update(tradeListings)
      .set({ status: 'completed' })
      .where(eq(tradeListings.id, tradeId))
      .returning();
    return res[0];
  } catch (error) {
    console.error('Database query failed in completeTradeListing:', error);
    throw new Error('Failed to complete trade listing.', { cause: error });
  }
}

export async function getUserOwnedShops(uid: string) {
  try {
    return await db.select().from(playerShops).where(eq(playerShops.uid, uid));
  } catch (error) {
    console.error('Database query failed in getUserOwnedShops:', error);
    throw new Error('Failed to fetch player shops.', { cause: error });
  }
}

export async function upsertPlayerShop(params: {
  uid: string;
  ownerName: string;
  plotId: string;
  shopName: string;
  specialty: string;
  shopLevel: number;
  dailyIncome: number;
}) {
  try {
    const existing = await db
      .select()
      .from(playerShops)
      .where(and(eq(playerShops.uid, params.uid), eq(playerShops.plotId, params.plotId)));

    if (existing.length > 0) {
      const updated = await db
        .update(playerShops)
        .set({
          ownerName: params.ownerName,
          shopName: params.shopName,
          specialty: params.specialty,
          shopLevel: params.shopLevel,
          dailyIncome: params.dailyIncome,
          updatedAt: new Date(),
        })
        .where(eq(playerShops.id, existing[0].id))
        .returning();
      return updated[0];
    } else {
      const inserted = await db
        .insert(playerShops)
        .values({
          uid: params.uid,
          ownerName: params.ownerName,
          plotId: params.plotId,
          shopName: params.shopName,
          specialty: params.specialty,
          shopLevel: params.shopLevel,
          dailyIncome: params.dailyIncome,
        })
        .returning();
      return inserted[0];
    }
  } catch (error) {
    console.error('Database query failed in upsertPlayerShop:', error);
    throw new Error('Failed to save player shop to database.', { cause: error });
  }
}
