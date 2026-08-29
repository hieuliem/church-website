import { getYouTubePlaylistID, getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { Field, TextFieldSingleValidation } from 'payload'

const validateYouTubePlaylist = ((value) => {
  if (!value) {
    return true
  }

  return getYouTubePlaylistID(value)
    ? true
    : 'Please enter a valid YouTube playlist URL or playlist ID.'
}) as TextFieldSingleValidation

const playlistField = (
  name: 'moralTheologyYoutubePlaylist' | 'wisdomBooksYoutubePlaylist' | 'johannineYoutubePlaylist',
  label: string,
): Field => ({
  name,
  type: 'text',
  label,
  validate: validateYouTubePlaylist,
  admin: {
    condition: (_, siblingData) => siblingData?.enabled !== false,
    description: 'Permanent playlist source. The newest published video is selected automatically.',
    placeholder: 'https://www.youtube.com/playlist?list=...',
  },
})

const validateYouTubeURL = ((value) => {
  if (!value) {
    return true
  }

  return getYouTubeVideoID(value)
    ? true
    : 'Please enter a valid YouTube watch, share, Shorts, live, or embed URL.'
}) as TextFieldSingleValidation

const youtubeField = (
  name: 'moralTheologyYoutubeURL' | 'wisdomBooksYoutubeURL' | 'johannineYoutubeURL',
  label: string,
  description: string,
): Field => ({
  name,
  type: 'text',
  label,
  validate: validateYouTubeURL,
  admin: {
    condition: (_, siblingData) => siblingData?.enabled !== false,
    description,
    placeholder: 'https://www.youtube.com/watch?v=...',
  },
})

export const formationCarouselField: Field = {
  name: 'formationCarousel',
  type: 'group',
  label: 'Weekly Faith Formation Carousel',
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Faith Formation Carousel',
      defaultValue: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
      defaultValue: 'Học Hỏi Đức Tin',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'Để Lời Chúa thấm sâu vào đời sống.',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Section Description',
      defaultValue:
        'Cùng học hỏi Kinh Thánh và thần học qua những tài liệu được tuyển chọn cho hành trình đức tin mỗi tuần.',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        rows: 3,
      },
    },
    playlistField('moralTheologyYoutubePlaylist', 'Thần Học Luân Lý — YouTube Playlist'),
    youtubeField(
      'moralTheologyYoutubeURL',
      'Thần Học Luân Lý — Manual Video Override',
      'Optional. Leave blank to automatically use the newest video from the playlist.',
    ),

    playlistField('wisdomBooksYoutubePlaylist', 'Các Sách Khôn Ngoan — YouTube Playlist'),
    youtubeField(
      'wisdomBooksYoutubeURL',
      'Các Sách Khôn Ngoan — Manual Video Override',
      'Optional. Leave blank to automatically use the newest video from the playlist.',
    ),

    playlistField('johannineYoutubePlaylist', 'Các Tác Phẩm của Thánh Gio-an — YouTube Playlist'),
    youtubeField(
      'johannineYoutubeURL',
      'Các Tác Phẩm của Thánh Gio-an — Manual Video Override',
      'Optional. Leave blank to automatically use the newest video from the playlist.',
    ),
  ],
}
