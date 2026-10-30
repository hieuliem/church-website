import MinistryGroupPage, {
  generateMetadata as generateMinistryMetadata,
} from '../../ministries/[slug]/page'
import { getCachedMinistrySlug } from '@/features/ministry-groups/server/getCachedMinistrySlug'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ month?: string }>
}

async function resolveProps(props: Props): Promise<Props> {
  const { slug } = await props.params
  return { ...props, params: Promise.resolve({ slug: await getCachedMinistrySlug(slug, true) }) }
}

export async function generateMetadata(props: Props) {
  return generateMinistryMetadata(await resolveProps(props))
}

export default async function MinistrySubdomainPage(props: Props) {
  return MinistryGroupPage({ ...(await resolveProps(props)), isSubdomain: true })
}
