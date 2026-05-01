import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const homes = pgTable("homes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title"),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code"),
  yearBuilt: integer("year_built"),
  homeType: text("home_type"),
  squareFootage: integer("square_footage"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  imageUrl: text("image_url"),
  imageSource: text("image_source"),
  description: text("description"),
  builderName: text("builder_name"),
  architecturalStyle: text("architectural_style"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const homesRelations = relations(homes, ({ many }) => ({
  stories: many(stories),
}));

export const stories = pgTable("stories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  homeId: varchar("home_id").notNull(),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  imageSource: text("image_source"),
  year: integer("year"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const storiesRelations = relations(stories, ({ one }) => ({
  home: one(homes, { fields: [stories.homeId], references: [homes.id] }),
}));

export const flags = pgTable("flags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storyId: varchar("story_id").notNull(),
  homeId: varchar("home_id").notNull(),
  userId: varchar("user_id"),
  flagType: text("flag_type").notNull(),
  description: text("description"),
  homeAddress: text("home_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const flagsRelations = relations(flags, ({ one }) => ({
  story: one(stories, { fields: [flags.storyId], references: [stories.id] }),
  home: one(homes, { fields: [flags.homeId], references: [homes.id] }),
}));

export const homeStyles = pgTable("home_styles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  characteristics: text("characteristics"),
  era: text("era"),
  imageUrl: text("image_url"),
});

export const contactMessages = pgTable("contact_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertHomeSchema = createInsertSchema(homes).omit({
  id: true,
  createdAt: true,
  isFeatured: true,
});

export const insertStorySchema = createInsertSchema(stories).omit({
  id: true,
  createdAt: true,
});

export const insertFlagSchema = createInsertSchema(flags).omit({
  id: true,
  createdAt: true,
});

export const insertHomeStyleSchema = createInsertSchema(homeStyles).omit({
  id: true,
});

export const insertContactSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertHome = z.infer<typeof insertHomeSchema>;
export type Home = typeof homes.$inferSelect;
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof stories.$inferSelect;
export type InsertFlag = z.infer<typeof insertFlagSchema>;
export type Flag = typeof flags.$inferSelect;
export type InsertHomeStyle = z.infer<typeof insertHomeStyleSchema>;
export type HomeStyle = typeof homeStyles.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;
