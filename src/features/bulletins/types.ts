import type { BulletinColor } from './lib/getBulletinColor'

export type FolderBulletin = {
  id: number
  issueNumber: number
  filename: string
  title: string
  url: string
  color: BulletinColor
}
