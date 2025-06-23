import { relations, sql } from "drizzle-orm";
import { index, pgTableCreator, primaryKey, pgTable, serial, varchar, real, timestamp } from "drizzle-orm/pg-core";
import type { AdapterAccount } from "next-auth/adapters";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `university_rank_2025_${name}`);

export const universitiesScores = createTable("score", (d) => ({
    id: d.serial('id').primaryKey(),
    qid: d.varchar({ length: 25 }),
    title: d.varchar({ length: 255 }),

    reputation_score: d.real(),
    academic_score: d.real(),
    fund_score: d.real(),
    faculty_score: d.real(),
    alumni_score: d.real(),

    global_score: d.real(),
    region_score: d.real(),

    global_rank: d.integer(),
    region_rank: d.integer(),
}));

export const universityRegions = createTable("region", (d) => ({
    id: d.serial('id').primaryKey(),
    qid: d.varchar({ length: 25 }),
    title: d.varchar({ length: 255 }),

    lat: d.real(),
    lon: d.real(),

    countryOfficialNameEn: d.varchar('country_official_name_en', { length: 64 }),
    countryOfficialNameCn: d.varchar('country_official_name_cn', { length: 64 }),
    countryCodeAlpha2: d.varchar('country_code_alpha_2', { length: 2 }),
    countryCodeAlpha3: d.varchar('country_code_alpha_3', { length: 3 }),
    regionName: d.varchar('region_name', { length: 16 }),
    global_score: d.real(),
    region_score: d.real(),
    global_rank: d.integer(),
    region_rank: d.integer(),
}));


export const universityCore = createTable("core", (d) => ({
    id: d.serial('id').primaryKey(),
    qid: d.varchar({ length: 25 }),
    title: d.varchar({ length: 255 }),
    description: d.varchar({ length: 2000 }),
    infobox: d.jsonb(),
    inception: d.integer(),
    endowment_usd: d.bigint({ mode: 'number' }),
    staff_count: d.integer(),
    students_count: d.integer(),
    lat: d.real(),
    lon: d.real(),

}));



// export const universitiesScore = createTable("university", (d) => ({
//     id: d.serial('id').primaryKey(),
//     qid: d.varchar({ length: 255 }),
//     title: d.varchar({ length: 255 }),
//     inception: d.integer(),
//     endowment_usd: d.bigint({ mode: 'number' }),
//     staff_count: d.integer(),
//     students_count: d.integer(),
//     lat: d.real(),
//     lon: d.real(),
// }));

export const posts = createTable(
    "post",
    (d) => ({
        id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
        name: d.varchar({ length: 256 }),
        createdById: d
            .varchar({ length: 255 })
            .notNull()
            .references(() => users.id),
        createdAt: d
            .timestamp({ withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
    }),
    (t) => [
        index("created_by_idx").on(t.createdById),
        index("name_idx").on(t.name),
    ],
);

export const users = createTable("user", (d) => ({
    id: d
        .varchar({ length: 255 })
        .notNull()
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    name: d.varchar({ length: 255 }),
    email: d.varchar({ length: 255 }).notNull(),
    emailVerified: d
        .timestamp({
            mode: "date",
            withTimezone: true,
        })
        .default(sql`CURRENT_TIMESTAMP`),
    image: d.varchar({ length: 255 }),
}));

export const usersRelations = relations(users, ({ many }) => ({
    accounts: many(accounts),
}));

export const accounts = createTable(
    "account",
    (d) => ({
        userId: d
            .varchar({ length: 255 })
            .notNull()
            .references(() => users.id),
        type: d.varchar({ length: 255 }).$type<AdapterAccount["type"]>().notNull(),
        provider: d.varchar({ length: 255 }).notNull(),
        providerAccountId: d.varchar({ length: 255 }).notNull(),
        refresh_token: d.text(),
        access_token: d.text(),
        expires_at: d.integer(),
        token_type: d.varchar({ length: 255 }),
        scope: d.varchar({ length: 255 }),
        id_token: d.text(),
        session_state: d.varchar({ length: 255 }),
    }),
    (t) => [
        primaryKey({ columns: [t.provider, t.providerAccountId] }),
        index("account_user_id_idx").on(t.userId),
    ],
);

export const accountsRelations = relations(accounts, ({ one }) => ({
    user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessions = createTable(
    "session",
    (d) => ({
        sessionToken: d.varchar({ length: 255 }).notNull().primaryKey(),
        userId: d
            .varchar({ length: 255 })
            .notNull()
            .references(() => users.id),
        expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
    }),
    (t) => [index("t_user_id_idx").on(t.userId)],
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const verificationTokens = createTable(
    "verification_token",
    (d) => ({
        identifier: d.varchar({ length: 255 }).notNull(),
        token: d.varchar({ length: 255 }).notNull(),
        expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
    }),
    (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);
