import { google } from 'googleapis'
import { Readable } from 'stream'

function getGoogleAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!email || !key) {
    throw new Error(
      'Missing Google credentials. Set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY in .env.local'
    )
  }

  return new google.auth.JWT({
    email,
    key,
    scopes: [
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/spreadsheets',
    ],
  })
}

export async function uploadToDrive(
  file: Buffer,
  filename: string,
  mimeType: string
): Promise<{ id: string; webViewLink: string }> {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID
  if (!folderId) {
    throw new Error('Missing GOOGLE_DRIVE_FOLDER_ID in .env.local')
  }

  const auth = getGoogleAuth()
  const drive = google.drive({ version: 'v3', auth })

  const stream = Readable.from(file)

  const response = await drive.files.create({
    requestBody: {
      name: filename,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: stream,
    },
    fields: 'id, webViewLink',
    supportsAllDrives: true,
  })

  const fileId = response.data.id
  const webViewLink = response.data.webViewLink

  if (!fileId || !webViewLink) {
    throw new Error('Drive upload failed: missing id or webViewLink in response')
  }

  // Make the file publicly viewable so the link works without login
  await drive.permissions.create({
    fileId,
    requestBody: {
      role: 'reader',
      type: 'anyone',
    },
    supportsAllDrives: true,
  })

  return { id: fileId, webViewLink }
}

export async function appendToSheet(row: string[]): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) {
    throw new Error('Missing GOOGLE_SHEET_ID in .env.local')
  }

  const auth = getGoogleAuth()
  const sheets = google.sheets({ version: 'v4', auth })

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'Sheet1!A:G',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [row],
    },
  })
}

export async function getSheetRows(): Promise<string[][]> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) {
    throw new Error('Missing GOOGLE_SHEET_ID in .env.local')
  }

  const auth = getGoogleAuth()
  const sheets = google.sheets({ version: 'v4', auth })

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: 'Sheet1!A:G',
  })

  return (response.data.values as string[][] | null | undefined) ?? []
}
