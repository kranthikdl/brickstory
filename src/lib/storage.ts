import {
  homes, stories, contactMessages, flags, homeStyles,
  type Home, type InsertHome,
  type Story, type InsertStory,
  type ContactMessage, type InsertContact,
  type Flag, type InsertFlag,
  type HomeStyle, type InsertHomeStyle,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, and, or, sql } from "drizzle-orm";

export interface IStorage {
  getHomes(): Promise<Home[]>;
  getFeaturedHomes(): Promise<Home[]>;
  searchHomes(query?: string, state?: string, homeType?: string): Promise<Home[]>;
  getHome(id: string): Promise<Home | undefined>;
  getHomesByUser(userId: string): Promise<Home[]>;
  getHomesByStyle(style: string): Promise<Home[]>;
  createHome(home: InsertHome): Promise<Home>;
  fuzzyMatchAddress(address: string, city: string, state: string): Promise<Home[]>;
  getHomesNearby(lat: number, lng: number, radiusMiles?: number): Promise<(Home & { distanceMiles: number })[]>;
  getStoriesByHome(homeId: string): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  createFlag(flag: InsertFlag): Promise<Flag>;
  getFlagsByStory(storyId: string): Promise<Flag[]>;
  getHomeStyle(name: string): Promise<HomeStyle | undefined>;
  getAllHomeStyles(): Promise<HomeStyle[]>;
  createHomeStyle(style: InsertHomeStyle): Promise<HomeStyle>;
  createContact(contact: InsertContact): Promise<ContactMessage>;
}

export class DatabaseStorage implements IStorage {
  async getHomes(): Promise<Home[]> {
    return db.select().from(homes).orderBy(desc(homes.createdAt)).limit(20);
  }

  async getFeaturedHomes(): Promise<Home[]> {
    return db.select().from(homes).where(eq(homes.isFeatured, true)).orderBy(desc(homes.createdAt)).limit(6);
  }

  async searchHomes(query?: string, state?: string, homeType?: string): Promise<Home[]> {
    const conditions = [];

    if (query) {
      conditions.push(
        or(
          ilike(homes.address, `%${query}%`),
          ilike(homes.city, `%${query}%`),
          ilike(homes.state, `%${query}%`),
          ilike(homes.title, `%${query}%`),
        )
      );
    }

    if (state) {
      conditions.push(eq(homes.state, state));
    }

    if (homeType) {
      conditions.push(eq(homes.homeType, homeType));
    }

    if (conditions.length > 0) {
      return db.select().from(homes).where(and(...conditions)).orderBy(desc(homes.createdAt));
    }

    return db.select().from(homes).orderBy(desc(homes.createdAt));
  }

  async getHome(id: string): Promise<Home | undefined> {
    const [home] = await db.select().from(homes).where(eq(homes.id, id));
    return home;
  }

  async getHomesByUser(userId: string): Promise<Home[]> {
    return db.select().from(homes).where(eq(homes.userId, userId)).orderBy(desc(homes.createdAt));
  }

  async getHomesByStyle(style: string): Promise<Home[]> {
    return db.select().from(homes).where(
      or(
        ilike(homes.homeType, `%${style}%`),
        ilike(homes.architecturalStyle, `%${style}%`),
      )
    ).orderBy(desc(homes.createdAt));
  }

  async createHome(home: InsertHome): Promise<Home> {
    const [created] = await db.insert(homes).values(home).returning();
    return created;
  }

  async fuzzyMatchAddress(address: string, city: string, state: string): Promise<Home[]> {
    const normalizedAddr = address.toLowerCase().trim();
    const normalizedCity = city.toLowerCase().trim();
    const normalizedState = state.toLowerCase().trim();
    try {
      return await db.select().from(homes).where(
        and(
          sql`similarity(LOWER(${homes.address}), ${normalizedAddr}) > 0.3`,
          ilike(homes.city, `%${normalizedCity}%`),
          ilike(homes.state, `%${normalizedState}%`),
        )
      ).orderBy(sql`similarity(LOWER(${homes.address}), ${normalizedAddr}) DESC`).limit(5);
    } catch {
      return db.select().from(homes).where(
        and(
          ilike(homes.address, `%${normalizedAddr}%`),
          ilike(homes.city, `%${normalizedCity}%`),
          ilike(homes.state, `%${normalizedState}%`),
        )
      ).limit(5);
    }
  }

  async getHomesNearby(lat: number, lng: number, radiusMiles: number = 500): Promise<(Home & { distanceMiles: number })[]> {
    const distanceExpr = sql`(
      6371 * acos(
        cos(radians(${lat})) * cos(radians(CAST(${homes.latitude} AS double precision)))
        * cos(radians(CAST(${homes.longitude} AS double precision)) - radians(${lng}))
        + sin(radians(${lat})) * sin(radians(CAST(${homes.latitude} AS double precision)))
      )
    ) / 1.60934`;

    const results = await db.select({
      id: homes.id,
      userId: homes.userId,
      title: homes.title,
      address: homes.address,
      city: homes.city,
      state: homes.state,
      zipCode: homes.zipCode,
      yearBuilt: homes.yearBuilt,
      homeType: homes.homeType,
      squareFootage: homes.squareFootage,
      bedrooms: homes.bedrooms,
      bathrooms: homes.bathrooms,
      imageUrl: homes.imageUrl,
      imageSource: homes.imageSource,
      description: homes.description,
      builderName: homes.builderName,
      architecturalStyle: homes.architecturalStyle,
      latitude: homes.latitude,
      longitude: homes.longitude,
      isFeatured: homes.isFeatured,
      createdAt: homes.createdAt,
      distanceMiles: sql<number>`${distanceExpr}`.as("distance_miles"),
    })
    .from(homes)
    .where(
      and(
        sql`${homes.latitude} IS NOT NULL`,
        sql`${homes.longitude} IS NOT NULL`,
        sql`${distanceExpr} <= ${radiusMiles}`,
      )
    )
    .orderBy(sql`distance_miles ASC`)
    .limit(50);

    return results as (Home & { distanceMiles: number })[];
  }

  async getStoriesByHome(homeId: string): Promise<Story[]> {
    return db.select().from(stories).where(eq(stories.homeId, homeId)).orderBy(desc(stories.year));
  }

  async createStory(story: InsertStory): Promise<Story> {
    const [created] = await db.insert(stories).values(story).returning();
    return created;
  }

  async createFlag(flag: InsertFlag): Promise<Flag> {
    const [created] = await db.insert(flags).values(flag).returning();
    return created;
  }

  async getFlagsByStory(storyId: string): Promise<Flag[]> {
    return db.select().from(flags).where(eq(flags.storyId, storyId)).orderBy(desc(flags.createdAt));
  }

  async getHomeStyle(name: string): Promise<HomeStyle | undefined> {
    const [style] = await db.select().from(homeStyles).where(ilike(homeStyles.name, name));
    return style;
  }

  async getAllHomeStyles(): Promise<HomeStyle[]> {
    return db.select().from(homeStyles);
  }

  async createHomeStyle(style: InsertHomeStyle): Promise<HomeStyle> {
    const [created] = await db.insert(homeStyles).values(style).returning();
    return created;
  }

  async createContact(contact: InsertContact): Promise<ContactMessage> {
    const [created] = await db.insert(contactMessages).values(contact).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
