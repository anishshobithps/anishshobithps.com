import { db } from "@repo/db";
import { projects as projectsTable } from "@repo/db/schema";
import { eq, asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { safeQuery } from "@/lib/safe-query";

export const PROJECTS_CACHE_TAG = "public-projects";

export type Project = {
    id: number;
    title: string;
    description: string;
    highlights: string[];
    live: string | null;
    github: string | null;
    enabled: boolean;
    sortOrder: number;
};

const loadPublicProjects = unstable_cache(
    async (): Promise<Project[]> => {
        return db
            .select({
                id: projectsTable.id,
                title: projectsTable.title,
                description: projectsTable.description,
                highlights: projectsTable.highlights,
                live: projectsTable.live,
                github: projectsTable.github,
                enabled: projectsTable.enabled,
                sortOrder: projectsTable.sortOrder,
            })
            .from(projectsTable)
            .where(eq(projectsTable.enabled, true))
            .orderBy(asc(projectsTable.sortOrder), asc(projectsTable.id));
    },
    ["public-projects"],
    { revalidate: 3600, tags: [PROJECTS_CACHE_TAG] },
);

export function getPublicProjects(): Promise<Project[]> {
    return safeQuery("getPublicProjects", loadPublicProjects, []);
}
