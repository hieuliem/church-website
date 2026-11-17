import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Bulletins } from './collections/Bulletins'
import { CalendarHymnSets } from './collections/CalendarHymnSets'
import { Livestreams } from './collections/Livestreams'
import { EventSplashes } from './collections/EventSplashes'
import { HymnAuthors } from './collections/HymnAuthors'
import { Hymns } from './collections/Hymns'
import { LiturgicalDays } from './collections/LiturgicalDays'
import { LiturgicalSeasons } from './collections/LiturgicalSeasons'
import { MassMoments } from './collections/MassMoments'
import { Media } from './collections/Media'
import { Ministries } from './collections/Ministries'
import { Pages } from './collections/Pages'
import { ParishEvents } from './collections/ParishEvents'
import { ReadingReferences } from './collections/ReadingReferences'
import { Posts } from './collections/Posts'
import { SchoolEnrollments } from './collections/SchoolEnrollments'
import { SchoolClasses } from './collections/SchoolClasses'
import { SchoolDataAuditEvents } from './collections/SchoolDataAuditEvents'
import { SchoolFamilies } from './collections/SchoolFamilies'
import { SchoolFamilyAccessTokens } from './collections/SchoolFamilyAccessTokens'
import { SchoolFamilySessions } from './collections/SchoolFamilySessions'
import { SchoolPortalAttempts } from './collections/SchoolPortalAttempts'
import { SchoolRegistrationDrafts } from './collections/SchoolRegistrationDrafts'
import { SchoolStudents } from './collections/SchoolStudents'
import { SchoolStaff } from './collections/SchoolStaff'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { blurAutosavePlugin } from './plugins/blurAutosave'
import { publicContentCachePlugin } from './plugins/publicContentCache'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { getVSLPublicURL } from './features/school-registration/publicURL'

import { Homepage } from './globals/Homepage'
import { ContactPage } from './globals/ContactPage'
import { PostsPage } from './globals/PostsPage'
import { VSLSchoolPage } from './globals/VSLSchoolPage'
import { contactEndpoint } from './endpoints/contact'
import { calendarReportEndpoint } from './endpoints/calendarReport'
import { calendarReportImportEndpoint } from './endpoints/calendarReportImport'
import { vslSchoolExportEndpoint, vslSchoolImportEndpoint } from './endpoints/vslSchoolData'
import { hasRole } from './access/roles'
import { redeemVSLRegistrationEndpoint, vslRegistrationEndpoint } from './endpoints/vslRegistration'
import {
  getVSLFamilyProfileEndpoint,
  logoutVSLFamilyEndpoint,
  redeemVSLFamilyAccessEndpoint,
  requestVSLFamilyAccessEndpoint,
  updateVSLFamilyProfileEndpoint,
} from './endpoints/vslFamilyPortal'
import { vslAssistedRegistrationEndpoint } from './endpoints/vslAssistedRegistration'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const smtpHost = process.env.SMTP_HOST
const smtpPort = Number(process.env.SMTP_PORT || 587)
const smtpUser = process.env.SMTP_USER
const smtpPassword = process.env.SMTP_PASSWORD

const emailAdapter = smtpHost
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM_ADDRESS || smtpUser || 'website@chungnhan.org',
      defaultFromName: process.env.SMTP_FROM_NAME || 'CHỨNG NHÂN Website',
      transportOptions: {
        host: smtpHost,
        port: smtpPort,
        secure: process.env.SMTP_SECURE === 'true',
        ...(smtpUser && smtpPassword
          ? {
              auth: {
                user: smtpUser,
                pass: smtpPassword,
              },
            }
          : {}),
      },
    })
  : undefined

const trustedOrigins = [
  ...new Set([
    getServerSideURL(),
    getVSLPublicURL().origin,
    ...(process.env.NODE_ENV === 'development'
      ? ['http://localhost:3001', 'http://127.0.0.1:3001']
      : []),
  ]),
]

export default buildConfig({
  // Development and production share the browser's `localhost` cookie scope,
  // so keep the local Payload admin session separate from production.
  cookiePrefix: process.env.NODE_ENV === 'development' ? 'payload-dev' : 'payload',
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: [
        '/admin/operations/OperationsDashboardCard#OperationsDashboardCard',
        '/admin/dashboard/BroadcastCenterCard#BroadcastCenterCard',
        '/admin/dashboard/CalendarReportsCard#CalendarReportsCard',
        '/admin/dashboard/VSLAssistedRegistrationCard#VSLAssistedRegistrationCard',
        '/admin/dashboard/SchoolRostersCard#SchoolRostersCard',
        '/admin/dashboard/SchoolDataExchangeCard#SchoolDataExchangeCard',
      ],
      views: {
        operations: {
          Component: '/admin/operations/OperationsDashboard#OperationsDashboard',
          path: '/operations',
          exact: true,
          meta: {
            title: 'Operations Dashboard',
            description: 'Read-only production, container, workflow, and preview status.',
          },
        },
        broadcastCenter: {
          Component: '/admin/broadcast-center/BroadcastCenter#BroadcastCenter',
          path: '/broadcast-center',
          exact: true,
          meta: {
            title: 'Broadcast Center',
            description: 'Monitor the CHỨNG NHÂN broadcast system.',
          },
        },
        calendarReports: {
          Component: '/admin/calendar-reports/CalendarReports#CalendarReports',
          path: '/calendar-reports',
          exact: true,
          meta: {
            title: 'Calendar Reports',
            description: 'Export parish calendar planning and council reports.',
          },
        },
        schoolDataExchange: {
          Component: '/admin/school-data-exchange/SchoolDataExchange#SchoolDataExchange',
          path: '/school-data-exchange',
          exact: true,
          meta: {
            title: 'School Data Exchange',
            description: 'Prepare protected VSL rosters and controlled spreadsheet exchanges.',
          },
        },
        schoolRosters: {
          Component: '/admin/school-rosters/SchoolRosters#SchoolRosters',
          path: '/school-rosters',
          exact: true,
          meta: {
            title: 'Class Rosters',
            description: 'Manage protected VSL class placement and everyday rosters.',
          },
        },
        vslAssistedRegistration: {
          Component:
            '/admin/vsl-assisted-registration/VSLAssistedRegistration#VSLAssistedRegistration',
          path: '/vsl-assisted-registration',
          exact: true,
          meta: {
            title: 'VSL Assisted Registration',
            description:
              'Help a parent complete VSL registration without bypassing secure Family Portal verification.',
          },
        },
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  email: emailAdapter,
  db: postgresAdapter({
    push: false,
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  collections: [
    Pages,
    Posts,
    Ministries,
    Bulletins,
    Media,
    Categories,
    Users,
    Livestreams,
    EventSplashes,
    Hymns,
    CalendarHymnSets,
    HymnAuthors,
    MassMoments,
    LiturgicalSeasons,
    LiturgicalDays,
    ReadingReferences,
    ParishEvents,
    SchoolFamilies,
    SchoolStudents,
    SchoolStaff,
    SchoolClasses,
    SchoolEnrollments,
    SchoolDataAuditEvents,
    SchoolFamilyAccessTokens,
    SchoolFamilySessions,
    SchoolPortalAttempts,
    SchoolRegistrationDrafts,
  ],
  cors: trustedOrigins,
  csrf: trustedOrigins,
  globals: [Header, Footer, Homepage, ContactPage, PostsPage, VSLSchoolPage],
  endpoints: [
    calendarReportEndpoint,
    calendarReportImportEndpoint,
    vslSchoolExportEndpoint,
    vslSchoolImportEndpoint,
    contactEndpoint,
    requestVSLFamilyAccessEndpoint,
    redeemVSLFamilyAccessEndpoint,
    getVSLFamilyProfileEndpoint,
    updateVSLFamilyProfileEndpoint,
    logoutVSLFamilyEndpoint,
    vslRegistrationEndpoint,
    redeemVSLRegistrationEndpoint,
    vslAssistedRegistrationEndpoint,
  ],
  plugins: [...plugins, blurAutosavePlugin, publicContentCachePlugin],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        if (hasRole(req.user, ['administrator'])) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
