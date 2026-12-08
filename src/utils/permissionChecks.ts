export function parsePermissionLine(line: string) {
  const [userId, ...parts] = line.trim().split(':').map(value => value.trim())
  if (!/^[1-9]\d*$/.test(userId) || !parts.length || parts.some(p => !p)) throw new Error('无效的用户 ID 或权限码')
  let resourceType: string | undefined
  let resourceId: string | undefined
  if (parts.length >= 3 && /^\d+$/.test(parts[parts.length-1])) {
    resourceId = parts.pop()
    resourceType = parts.pop()
  }
  return {userId, action: parts.join(':'), resourceType, resourceId}
}
