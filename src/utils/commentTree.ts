import type { PostCommentVO } from "../../generated";

export type CommentSortOrder = "asc" | "desc";

export interface NormalizedPostComment {
  id: string;
  postId: string;
  userId?: string;
  parentId: string | null;
  content: string;
  createTime: string;
  updateTime?: string;
  userName: string;
  userAvatar?: string;
  replyToUserId?: string;
  replyToUserName?: string;
  /** 所属顶级评论 ID（子评论有值，顶级评论等于自身 id） */
  rootId: string;
  /** 逻辑嵌套深度：0 为顶级评论，1 为直接回复顶级评论，>=2 为多级回复 */
  depth: number;
  /** 是否直接回复顶级评论 */
  isDirectReplyToRoot: boolean;
  /** 该评论下直接或间接的子孙回复数（用于删除提示） */
  descendantCount: number;
}

export interface CommentThread extends NormalizedPostComment {
  /** 该顶级评论下的全部后代回复（按时间升序排列，保留真实 parentId 和 replyToUserName） */
  replies: NormalizedPostComment[];
  /** 后代总回复数（含任意深度的嵌套回复） */
  totalReplyCount: number;
}

/**
 * 将后端返回的 Long / string ID 统一为精确字符串（防止 19 位雪花 ID 转 Number 丢精度）
 */
export function normalizeCommentId(raw: number | string | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  const str = String(raw).trim();
  return str;
}

/**
 * 归一化父评论 ID：null / undefined / "" / 0 / "0" / 负数 均视为顶级评论 (null)
 */
export function normalizeParentId(raw: number | string | null | undefined): string | null {
  if (raw === null || raw === undefined) return null;
  const str = String(raw).trim();
  if (!str || str === "0" || str.startsWith("-")) {
    return null;
  }
  return str;
}

function compareTimeAsc(a: NormalizedPostComment, b: NormalizedPostComment): number {
  const ta = a.createTime ? Date.parse(a.createTime.replace(" ", "T")) : 0;
  const tb = b.createTime ? Date.parse(b.createTime.replace(" ", "T")) : 0;
  const safeTa = Number.isNaN(ta) ? 0 : ta;
  const safeTb = Number.isNaN(tb) ? 0 : tb;
  if (safeTa !== safeTb) {
    return safeTa - safeTb;
  }
  // 同一秒内的评论按雪花 ID 升序稳定排序（支持超长数字字符串）
  if (a.id.length !== b.id.length) {
    return a.id.length - b.id.length;
  }
  return a.id.localeCompare(b.id);
}

/**
 * 将扁平的评论数组组装为稳定的 2 层视觉线程结构：
 * - 顶级评论（depth = 0）作为线程根，按 sortOrder 排序；
 * - 任意深度的子孙回复全部归集到所属根线程的 replies 列表中按时间升序展示，
 *   并补全 replyToUserName / depth / isDirectReplyToRoot，避免深层缩进挤压页面，
 *   同时保留每条评论真实的 parentId 供精确回复与级联删除。
 */
export function buildCommentThreads(
  rawList: PostCommentVO[] | null | undefined,
  sortOrder: CommentSortOrder = "asc"
): CommentThread[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return [];
  }

  const nodeMap = new Map<string, NormalizedPostComment>();
  const orderedNodes: NormalizedPostComment[] = [];

  for (const item of rawList) {
    if (!item) continue;
    const id = normalizeCommentId(item.id);
    if (!id || nodeMap.has(id)) continue;

    const normalized: NormalizedPostComment = {
      id,
      postId: normalizeCommentId(item.postId),
      userId: item.userId !== null && item.userId !== undefined ? normalizeCommentId(item.userId) : undefined,
      parentId: normalizeParentId(item.parentId),
      content: item.content ?? "",
      createTime: item.createTime ?? "",
      updateTime: item.updateTime,
      userName: item.userName || "匿名用户",
      userAvatar: item.userAvatar,
      replyToUserId:
        item.replyToUserId !== null && item.replyToUserId !== undefined
          ? normalizeCommentId(item.replyToUserId)
          : undefined,
      replyToUserName: item.replyToUserName || undefined,
      rootId: id,
      depth: 0,
      isDirectReplyToRoot: false,
      descendantCount: 0,
    };

    nodeMap.set(id, normalized);
    orderedNodes.push(normalized);
  }

  // 解析每条评论的祖先链（带环路保护），同时回填缺失的 replyToUserName 并统计后代数
  const childrenByParent = new Map<string, string[]>();
  const rootNodes: NormalizedPostComment[] = [];
  const repliesByRoot = new Map<string, NormalizedPostComment[]>();

  for (const node of orderedNodes) {
    // 防止自指向死循环
    if (node.parentId === node.id) {
      node.parentId = null;
    }

    const immediateParent = node.parentId ? nodeMap.get(node.parentId) : undefined;
    if (!immediateParent) {
      // 顶级评论（或历史脏数据中父评论已缺失的孤儿评论，降级展示为顶级评论避免丢失）
      node.rootId = node.id;
      node.depth = 0;
      node.isDirectReplyToRoot = false;
      rootNodes.push(node);
      continue;
    }

    // 回填被回复人昵称/ID（兼容旧后端未返回 replyToUserName 的情况）
    if (!node.replyToUserName) {
      node.replyToUserName = immediateParent.userName;
    }
    if (!node.replyToUserId && immediateParent.userId) {
      node.replyToUserId = immediateParent.userId;
    }

    // 记录直接父子关系以便统计每个节点的后代数
    const siblings = childrenByParent.get(immediateParent.id) ?? [];
    siblings.push(node.id);
    childrenByParent.set(immediateParent.id, siblings);

    // 向上追踪至顶级根评论（带 visited 集合防环）
    const visited = new Set<string>([node.id]);
    let cursor: NormalizedPostComment = immediateParent;
    let depth = 1;
    let cycleDetected = false;

    while (cursor.parentId) {
      if (visited.has(cursor.id)) {
        cycleDetected = true;
        break;
      }
      visited.add(cursor.id);
      const nextParent = nodeMap.get(cursor.parentId);
      if (!nextParent || visited.has(nextParent.id)) {
        if (nextParent && visited.has(nextParent.id)) {
          cycleDetected = true;
        }
        break;
      }
      cursor = nextParent;
      depth += 1;
    }

    if (cycleDetected) {
      node.parentId = null;
      node.rootId = node.id;
      node.depth = 0;
      node.isDirectReplyToRoot = false;
      rootNodes.push(node);
      continue;
    }

    node.rootId = cursor.id;
    node.depth = depth;
    node.isDirectReplyToRoot = immediateParent.id === cursor.id;

    const bucket = repliesByRoot.get(cursor.id) ?? [];
    bucket.push(node);
    repliesByRoot.set(cursor.id, bucket);
  }

  // 计算每个节点的后代总数（BFS，带环路保护）
  for (const node of orderedNodes) {
    const visited = new Set<string>([node.id]);
    const queue: string[] = [node.id];
    let count = 0;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const directChildren = childrenByParent.get(curr);
      if (!directChildren) continue;
      for (const childId of directChildren) {
        if (!visited.has(childId)) {
          visited.add(childId);
          count += 1;
          queue.push(childId);
        }
      }
    }
    node.descendantCount = count;
  }

  // 组装根线程并排序
  const threads: CommentThread[] = rootNodes.map((root) => {
    const replies = (repliesByRoot.get(root.id) ?? []).slice().sort(compareTimeAsc);
    return {
      ...root,
      replies,
      totalReplyCount: replies.length,
    };
  });

  threads.sort((a, b) => (sortOrder === "asc" ? compareTimeAsc(a, b) : compareTimeAsc(b, a)));
  return threads;
}

/**
 * 以 BFS 收集目标评论及其任意深度的全部后代 ID（用于前端乐观更新与 Mock 级联删除）
 */
export function collectCommentSubtreeIds(
  targetId: number | string,
  comments: PostCommentVO[]
): Set<string> {
  const rootId = normalizeCommentId(targetId);
  if (!rootId) return new Set();

  const childrenByParent = new Map<string, string[]>();
  for (const item of comments) {
    const id = normalizeCommentId(item.id);
    const parentId = normalizeParentId(item.parentId);
    if (!id || !parentId) continue;
    const list = childrenByParent.get(parentId) ?? [];
    list.push(id);
    childrenByParent.set(parentId, list);
  }

  const visited = new Set<string>([rootId]);
  const queue: string[] = [rootId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    const children = childrenByParent.get(curr);
    if (!children) continue;
    for (const childId of children) {
      if (!visited.has(childId)) {
        visited.add(childId);
        queue.push(childId);
      }
    }
  }
  return visited;
}
