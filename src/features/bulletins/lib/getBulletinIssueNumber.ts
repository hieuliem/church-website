export function getBulletinIssueNumber(filename: string): number | null {
  const match = filename.match(/(\d+)(?=[^0-9]*\.pdf$)/i)

  if (!match) {
    return null
  }

  const issueNumber = Number.parseInt(match[1], 10)

  return Number.isSafeInteger(issueNumber) ? issueNumber : null
}
