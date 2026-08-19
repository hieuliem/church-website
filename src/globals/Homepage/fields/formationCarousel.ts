import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { Field, TextFieldSingleValidation } from 'payload'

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
    youtubeField(
      'moralTheologyYoutubeURL',
      'Thần Học Luân Lý — Weekly YouTube URL',
      'Video tuần này về thần học luân lý theo Thánh Tô-ma A-qui-nô.',
    ),
    youtubeField(
      'wisdomBooksYoutubeURL',
      'Các Sách Khôn Ngoan — Weekly YouTube URL',
      'Video tuần này về các sách Khôn Ngoan trong Cựu Ước.',
    ),
    youtubeField(
      'johannineYoutubeURL',
      'Các Tác Phẩm của Thánh Gio-an — Weekly YouTube URL',
      'Video tuần này về Phúc Âm, các thư và Sách Khải Huyền của Thánh Gio-an.',
    ),
  ],
}
