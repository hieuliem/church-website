import type { PostsPageContent } from '../server/getPostsPageContent'

type PostsArchiveHeaderProps = {
  content: PostsPageContent
}

export function PostsArchiveHeader({ content }: PostsArchiveHeaderProps) {
  return (
    <header className="container mb-12 sm:mb-16">
      {content.eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          {content.eyebrow}
        </p>
      ) : null}

      <h1 className="mt-3 max-w-4xl text-balance font-serif text-4xl font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-5xl lg:text-6xl">
        {content.heading}
      </h1>

      {content.description ? (
        <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
          {content.description}
        </p>
      ) : null}
    </header>
  )
}
