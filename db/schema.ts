import { pgTable, serial, text, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";

export const rides = pgTable("rides", {
  id: serial("id").primaryKey(),
  host: text("host").notNull(),
  hostId: text("host_id"),
  landmarkId: text("landmark_id"),
  destination: text("destination").notNull(),
  pickupPoint: text("pickup_point").notNull(),
  departFrom: timestamp("depart_from").notNull(),
  departUntil: timestamp("depart_until").notNull(),
  seats: integer("seats").notNull(),
  totalFare: integer("total_fare").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const landmarks = pgTable("landmarks", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
});

export const landmarkAliases = pgTable("landmark_aliases", {
  id: serial("id").primaryKey(),
  landmarkId: text("landmark_id").notNull(),
  alias: text("alias").notNull().unique(),
});
export const pickupPoints = pgTable("pickup_points", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
});
export const rideRequests = pgTable("ride_requests", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").notNull(),
  userId: text("user_id").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").notNull(),
  userId: text("user_id").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});