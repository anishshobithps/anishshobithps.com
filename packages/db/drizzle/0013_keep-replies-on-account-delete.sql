ALTER TABLE "blog_comments" DROP CONSTRAINT "blog_comments_parent_id_blog_comments_id_fk";
--> statement-breakpoint
ALTER TABLE "blog_comments" ADD CONSTRAINT "blog_comments_parent_id_blog_comments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."blog_comments"("id") ON DELETE set null ON UPDATE no action;