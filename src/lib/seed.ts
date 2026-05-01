import { db } from "./db";
import { homes, homeStyles } from "@shared/schema";
import { sql } from "drizzle-orm";

let hasSeeded = false;

export async function seedDatabase() {
  if (hasSeeded) return;

  const existingHomes = await db.select({ count: sql<number>`count(*)` }).from(homes);
  if (Number(existingHomes[0].count) > 0) {
    hasSeeded = true;
    return;
  }

  console.log("Seeding database with sample homes...");

  const seedHomes = [
    {
      userId: "system",
      title: "The Henderson Victorian",
      address: "1417 Vine Street",
      city: "Lansing",
      state: "MI",
      zipCode: "48912",
      yearBuilt: 1900,
      homeType: "Victorian",
      architecturalStyle: "Queen Anne",
      squareFootage: 3200,
      bedrooms: 5,
      bathrooms: 3,
      imageUrl: "/images/seed-home-1.png",
      description: "A stunning Queen Anne Victorian built at the turn of the century.",
      builderName: "Thomas Henderson",
      latitude: 42.7325,
      longitude: -84.5555,
      isFeatured: true,
    },
    {
      userId: "system",
      title: "Oakwood Craftsman",
      address: "3725 Rochester Road",
      city: "Troy",
      state: "MI",
      zipCode: "48083",
      yearBuilt: 1924,
      homeType: "Craftsman",
      architecturalStyle: "Arts and Crafts",
      squareFootage: 2400,
      bedrooms: 4,
      bathrooms: 2,
      imageUrl: "/images/seed-home-2.png",
      description: "A beautifully preserved Craftsman bungalow.",
      builderName: "William Parker",
      latitude: 42.6064,
      longitude: -83.1498,
      isFeatured: true,
    },
    {
      userId: "system",
      title: "Jefferson Colonial",
      address: "77 Jefferson Avenue",
      city: "Columbus",
      state: "OH",
      zipCode: "43215",
      yearBuilt: 1873,
      homeType: "Colonial",
      architecturalStyle: "Colonial Revival",
      squareFootage: 4100,
      bedrooms: 6,
      bathrooms: 4,
      imageUrl: "/images/seed-home-3.png",
      description: "One of the finest examples of Colonial Revival architecture.",
      builderName: "Architect James R. Mitchell",
      latitude: 39.9612,
      longitude: -82.9988,
      isFeatured: true,
    },
    {
      userId: "system",
      title: "Humboldt Tudor",
      address: "611 Humboldt Street",
      city: "Reno",
      state: "NV",
      zipCode: "89509",
      yearBuilt: 1877,
      homeType: "Tudor",
      architecturalStyle: "Tudor Revival",
      squareFootage: 2900,
      bedrooms: 4,
      bathrooms: 3,
      imageUrl: "/images/seed-home-4.png",
      description: "A remarkable Tudor Revival home with original half-timbering.",
      builderName: "George Humboldt",
      latitude: 39.5296,
      longitude: -119.8138,
      isFeatured: false,
    },
    {
      userId: "system",
      title: "Maple Avenue Bungalow",
      address: "214 Maple Avenue",
      city: "Oak Park",
      state: "IL",
      zipCode: "60302",
      yearBuilt: 1918,
      homeType: "Bungalow",
      architecturalStyle: "Prairie Style",
      squareFootage: 1800,
      bedrooms: 3,
      bathrooms: 2,
      imageUrl: "/images/seed-home-5.png",
      description: "A charming Prairie Style bungalow in historic Oak Park.",
      builderName: "Local Builder",
      latitude: 41.8850,
      longitude: -87.7845,
      isFeatured: false,
    },
  ];

  for (const home of seedHomes) {
    await db.insert(homes).values(home);
  }

  const existingStyles = await db.select({ count: sql<number>`count(*)` }).from(homeStyles);
  if (Number(existingStyles[0].count) === 0) {
    const styles = [
      { name: "Victorian", description: "Ornate architecture from the Victorian era (1837-1901)", characteristics: "Asymmetrical facade, decorative trim, wrap-around porches", era: "1837-1901" },
      { name: "Craftsman", description: "Handcrafted details emphasizing natural materials", characteristics: "Low-pitched roof, exposed rafters, tapered columns, built-ins", era: "1905-1930" },
      { name: "Colonial", description: "Inspired by early American colonial architecture", characteristics: "Symmetrical facade, center entrance, shuttered windows", era: "1600s-present" },
      { name: "Tudor", description: "Inspired by English medieval architecture", characteristics: "Steeply pitched roofs, decorative half-timbering, tall chimneys", era: "1890-1940" },
      { name: "Ranch", description: "Single-story homes emphasizing informal living", characteristics: "Low-pitched roof, open floor plan, attached garage", era: "1930s-1970s" },
      { name: "Cape Cod", description: "Simple, symmetrical design from New England", characteristics: "Steep roof, central chimney, dormer windows", era: "1600s-present" },
      { name: "Farmhouse", description: "Practical design rooted in American agricultural tradition", characteristics: "Large porch, steep gabled roof, simple detailing", era: "1700s-present" },
      { name: "Mid-Century Modern", description: "Post-WWII modernist residential architecture", characteristics: "Flat planes, large glass windows, open plan, integration with nature", era: "1945-1969" },
      { name: "Bungalow", description: "Small, single-story homes emphasizing outdoor living", characteristics: "Low-pitched roof, front porch, open floor plan", era: "1900-1940" },
      { name: "Georgian", description: "Formal symmetrical style from Georgian England", characteristics: "Symmetrical facade, decorative crown over door, multi-pane windows", era: "1700-1800" },
      { name: "Art Deco", description: "Geometric, decorative style of the 1920s-30s", characteristics: "Geometric forms, ornamental details, stepped crown", era: "1920-1940" },
      { name: "Mediterranean", description: "Inspired by Spanish and Italian coastal architecture", characteristics: "Red tile roof, stucco walls, arched openings", era: "1920s-present" },
    ];

    for (const style of styles) {
      await db.insert(homeStyles).values(style).onConflictDoNothing();
    }
  }

  hasSeeded = true;
  console.log("Database seeded successfully.");
}
