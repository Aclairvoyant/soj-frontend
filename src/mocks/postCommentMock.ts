import type { PostCommentVO, PostVO } from "../../generated";
import type { LoginUserState } from "@/stores/user";
import {
  collectCommentSubtreeIds,
  normalizeCommentId,
  normalizeParentId,
} from "@/utils/commentTree";

/** 19 位雪花 ID（大于 Number.MAX_SAFE_INTEGER，用于验证前端全程保持 string 精度） */
export const MOCK_POST_ID = "1843928174928371713";

export const MOCK_LOGIN_USER: LoginUserState = {
  id: "1000000000000000002",
  userName: "ShenJD",
  userRole: "user",
  userProfile: "算法竞赛爱好者 / SOJ 核心贡献者",
};

const POST_AUTHOR_ID = "1000000000000000001";

export function createMockPostDetail(postId: string = MOCK_POST_ID): PostVO {
  return {
    id: postId as unknown as number,
    title: "二分答案 + 单调队列优化 DP 避坑指南（含多级评论区测试场景）",
    content: [
      "在很多区间划分和最值最小化题目中，**二分答案** 结合 **单调队列优化 DP** 可以把 $O(N^2)$ 优化到 $O(N \\log V)$。",
      "",
      "### 核心注意点",
      "1. **队列单调性维护**：在队尾弹出时，注意比较的是 `dp[q.back()]` 还是带偏置项 `dp[q.back()] - prefix[q.back()]`。",
      "2. **窗口左边界合法性**：`while (!q.empty() && q.front() < i - k) q.pop_front();` 必须在读取队首之前执行。",
      "3. **初始状态入队**：别忘了将 `dp[0]` 对应的下标 `0` 预先放进队列。",
      "",
      "```cpp",
      "deque<int> q;",
      "q.push_back(0);",
      "for (int i = 1; i <= n; ++i) {",
      "    while (!q.empty() && i - q.front() > k) q.pop_front();",
      "    dp[i] = dp[q.front()] + cost(i);",
      "    while (!q.empty() && dp[q.back()] >= dp[i]) q.pop_back();",
      "    q.push_back(i);",
      "}",
      "```",
    ].join("\n"),
    tagList: ["动态规划", "单调队列", "题解讨论"],
    thumbNum: 42,
    favourNum: 19,
    createTime: "2026-11-30 14:20:00",
    userId: POST_AUTHOR_ID as unknown as number,
    user: {
      id: POST_AUTHOR_ID as unknown as number,
      userName: "AlgMaster",
      userRole: "admin",
      userProfile: "ICPC 金牌选手，专注图论与 DP 优化分享",
      createTime: "2024-03-10 10:00:00",
    },
  };
}

function buildInitialMockComments(postId: string): PostCommentVO[] {
  return [
    {
      id: "1900000000000000101",
      postId,
      userId: "1000000000000000002",
      parentId: null,
      userName: "ShenJD",
      content: "写得很透彻！之前写滑动窗口 DP 时老是忘记把 `0` 号状态先入队，导致前 `k` 个位置全部 WA。",
      createTime: "2026-11-30 14:35:00",
    },
    {
      id: "1900000000000000102",
      postId,
      userId: POST_AUTHOR_ID,
      parentId: "1900000000000000101",
      userName: "AlgMaster",
      replyToUserId: "1000000000000000002",
      replyToUserName: "ShenJD",
      content: "确实，哨兵状态 `dp[0] = 0` 是最容易漏掉的细节，尤其是当题目下标从 `1` 开始且允许区间长度恰好为 `k` 时。",
      createTime: "2026-11-30 14:42:00",
    },
    {
      id: "1900000000000000103",
      postId,
      userId: "1000000000000000002",
      parentId: "1900000000000000102",
      userName: "ShenJD",
      replyToUserId: POST_AUTHOR_ID,
      replyToUserName: "AlgMaster",
      content: "追问一下：如果转移方程里带上了 `a[i]` 的非负权值，但窗口下界也有最小长度限制 `L`，是不是应该在 `i >= L` 时再把 `i - L` 入队？",
      createTime: "2026-11-30 14:50:00",
    },
    {
      id: "1900000000000000104",
      postId,
      userId: "1000000000000000003",
      parentId: "1900000000000000103",
      userName: "Kira_AC",
      replyToUserId: "1000000000000000002",
      replyToUserName: "ShenJD",
      content: "是的！区间长度在 `[L, R]` 时，合法前驱是 `[i - R, i - L]`，所以每轮循环先把 `i - L` 压入队尾，再弹出 `< i - R` 的队首即可。",
      createTime: "2026-11-30 15:02:00",
    },
    {
      id: "1900000000000000105",
      postId,
      userId: POST_AUTHOR_ID,
      parentId: "1900000000000000104",
      userName: "AlgMaster",
      replyToUserId: "1000000000000000003",
      replyToUserName: "Kira_AC",
      content: "补充得非常准确，而且要注意当 `i < L` 时不能直接取队首，需要先判断 `!q.empty()` 并给非法状态赋 `INF`。",
      createTime: "2026-11-30 15:10:00",
    },
    {
      id: "1900000000000000106",
      postId,
      userId: "1000000000000000004",
      parentId: "1900000000000000101",
      userName: "DP_Novice",
      replyToUserId: "1000000000000000002",
      replyToUserName: "ShenJD",
      content: "同踩过这个坑，收藏了这条讨论。",
      createTime: "2026-11-30 15:25:00",
    },
    {
      // 故意使用 parentId: "0" 测试前端对历史 "0" 顶级评论数据的兼容归一化
      id: "1900000000000000201",
      postId,
      userId: "1000000000000000003",
      parentId: "0",
      userName: "Kira_AC",
      content: "顺便分享一个 Java 版的 `ArrayDeque` 写法，实测比 `LinkedList` 快不少，也不会触发 GC 抖动。",
      createTime: "2026-11-30 16:00:00",
    },
    {
      id: "1900000000000000202",
      postId,
      userId: "1000000000000000002",
      parentId: "1900000000000000201",
      userName: "ShenJD",
      replyToUserId: "1000000000000000003",
      replyToUserName: "Kira_AC",
      content: [
        "附议！在 Java 里手写数组双端队列更稳，还能避免装箱：",
        "```java",
        "int[] q = new int[n + 1];",
        "int head = 0, tail = 0;",
        "q[tail++] = 0;",
        "```",
      ].join("\n"),
      createTime: "2026-11-30 16:12:00",
    },
  ];
}

const mockStore = new Map<string, PostCommentVO[]>();
let nextMockSeq = 301;

function ensureBucket(postId: string): PostCommentVO[] {
  const key = normalizeCommentId(postId) || MOCK_POST_ID;
  if (!mockStore.has(key)) {
    mockStore.set(key, buildInitialMockComments(key));
  }
  return mockStore.get(key)!;
}

export function getMockComments(postId: string): PostCommentVO[] {
  return ensureBucket(postId).map((item) => ({ ...item }));
}

export function addMockComment(params: {
  postId: string;
  parentId?: string | number | null;
  content: string;
  user?: LoginUserState;
}): { ok: boolean; id?: string; message?: string } {
  const content = params.content.trim();
  if (!content) {
    return { ok: false, message: "评论内容不能为空" };
  }
  if (content.length > 8192) {
    return { ok: false, message: "内容过长" };
  }

  const postId = normalizeCommentId(params.postId) || MOCK_POST_ID;
  const bucket = ensureBucket(postId);
  const parentId = normalizeParentId(params.parentId);

  let replyToUserId: string | undefined;
  let replyToUserName: string | undefined;

  if (parentId !== null) {
    const parent = bucket.find((c) => normalizeCommentId(c.id) === parentId);
    if (!parent) {
      return { ok: false, message: "回复的评论不存在或已被删除" };
    }
    replyToUserId = parent.userId ? normalizeCommentId(parent.userId) : undefined;
    replyToUserName = parent.userName || "匿名用户";
  }

  const actor = params.user?.id ? params.user : MOCK_LOGIN_USER;
  const newId = `1900000000000000${nextMockSeq++}`;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const createTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  bucket.push({
    id: newId,
    postId,
    userId: normalizeCommentId(actor.id),
    parentId,
    content,
    createTime,
    userName: actor.userName || "匿名用户",
    userAvatar: actor.userAvatar,
    replyToUserId,
    replyToUserName,
  });

  return { ok: true, id: newId };
}

export function deleteMockComment(
  postId: string,
  commentId: string | number
): { ok: boolean; deletedCount: number } {
  const key = normalizeCommentId(postId) || MOCK_POST_ID;
  const bucket = ensureBucket(key);
  const targetId = normalizeCommentId(commentId);
  if (!targetId || !bucket.some((c) => normalizeCommentId(c.id) === targetId)) {
    return { ok: false, deletedCount: 0 };
  }

  const idsToDelete = collectCommentSubtreeIds(targetId, bucket);
  const remaining = bucket.filter((c) => !idsToDelete.has(normalizeCommentId(c.id)));
  mockStore.set(key, remaining);
  return { ok: true, deletedCount: idsToDelete.size };
}

export function resetMockComments(postId: string): PostCommentVO[] {
  const key = normalizeCommentId(postId) || MOCK_POST_ID;
  const fresh = buildInitialMockComments(key);
  mockStore.set(key, fresh);
  return fresh.map((item) => ({ ...item }));
}
