import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

import { config } from './config.js'

let client

function objectStorageConfigured() {
  const storage = config.objectStorage
  return Boolean(
    storage.accessKeyId
    && storage.secretAccessKey
    && storage.endpoint
    && storage.bucket
  )
}

function getClient() {
  if (!client) {
    const storage = config.objectStorage
    client = new S3Client({
      region: storage.region,
      endpoint: storage.endpoint,
      forcePathStyle: false,
      credentials: {
        accessKeyId: storage.accessKeyId,
        secretAccessKey: storage.secretAccessKey,
      },
    })
  }
  return client
}

export function getUploadProxyPath(imageUrl) {
  const storage = config.objectStorage
  if (!imageUrl || !objectStorageConfigured()) return null

  let url
  try {
    url = new URL(imageUrl)
  } catch {
    return null
  }

  let keyPath = url.pathname.slice(1)
  if (storage.publicUrl) {
    const publicUrl = new URL(storage.publicUrl)
    if (url.host !== publicUrl.host) return null
    const basePath = publicUrl.pathname.replace(/^\/|\/$/g, '')
    if (basePath) {
      if (!keyPath.startsWith(`${basePath}/`)) return null
      keyPath = keyPath.slice(basePath.length + 1)
    }
  } else {
    const endpoint = new URL(storage.endpoint)
    if (url.host !== `${storage.bucket}.${endpoint.host}`) return null
  }

  let key
  try {
    key = decodeURIComponent(keyPath)
  } catch {
    return null
  }
  if (!key.startsWith(`${storage.folder}/`)) return null

  return `/uploads/${key.split('/').map(encodeURIComponent).join('/')}`
}

export async function getStoredUpload(key) {
  if (!objectStorageConfigured()) return null
  return getClient().send(new GetObjectCommand({
    Bucket: config.objectStorage.bucket,
    Key: key,
  }))
}

export async function storeUpload(filename, body, contentType) {
  if (!objectStorageConfigured()) {
    return null
  }

  const storage = config.objectStorage
  const key = `${storage.folder}/${filename}`
  await getClient().send(new PutObjectCommand({
    Bucket: storage.bucket,
    Key: key,
    Body: body,
    ContentType: contentType,
  }))

  return `/uploads/${key.split('/').map(encodeURIComponent).join('/')}`
}
