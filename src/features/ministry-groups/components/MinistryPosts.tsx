import { Card } from '@/components/Card'
import type { Post } from '@/payload-types'

export function MinistryPosts({ posts }: { posts: Post[] }) {
  if (!posts.length) {
    return (
      <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
        No ministry posts have been published yet.
      </p>
    )
  }

  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {posts.map((post) => (
        <Card doc={post} key={post.id} />
      ))}
    </div>
  )
}
