import { blogComments } from "@repo/db/schema";
import { sql } from "drizzle-orm";

export const liveComment = sql`(${blogComments.isDeleted} = false and not exists (
  with recursive ancestors as (
    select p.id, p.parent_id, p.is_deleted from blog_comments p
    where p.id = ${blogComments.parentId}
    union all
    select p.id, p.parent_id, p.is_deleted from blog_comments p
    join ancestors on p.id = ancestors.parent_id
  )
  select 1 from ancestors where ancestors.is_deleted
))`;
