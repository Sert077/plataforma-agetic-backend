export const crons = [
  {
    jobName: `${process.env.CRON_REFRESH_TOKEN_NAME}`,
    tiempo: `${process.env.CRON_REFRESH_TOKEN_TIME}`,
    priority: 1,
  },
  {
    jobName: `${process.env.CRON_IOP_UNAVAILABLE_NAME}`,
    tiempo: `${process.env.CRON_IOP_UNAVAILABLE_TIME}`,
    priority: 1,
  },
  {
    jobName: `${process.env.CRON_IOP_EXPIRED_NAME}`,
    tiempo: `${process.env.CRON_IOP_EXPIRED_TIME}`,
    priority: 1,
  },
  {
    jobName: `${process.env.CRON_REFRESH_VIEW_NAME}`,
    tiempo: `${process.env.CRON_REFRESH_VIEW_TIME}`,
    priority: 1,
  },
]
