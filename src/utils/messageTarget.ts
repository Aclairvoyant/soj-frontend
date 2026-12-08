type Source = { url?: string; sourceId?: number | string; sourceType?: string };

// Older notifications retain the URL originally written into the message row.
export function messageTarget(message: Source): string | undefined {
  const url = message.url;
  if (url) {
    const contest = /^\/contest\/(\d+)\/submit\/(\d+)$/.exec(url);
    if (contest) return `/contest/${contest[1]}/submissions?submissionId=${contest[2]}`;
    const submission = /^\/submit\/(\d+)$/.exec(url);
    if (submission) return `/question_submit?submissionId=${submission[1]}`;
    if (/^\/(notices|messages)(\/|$)/.test(url) || url === "/message/center") return;
    if (url.startsWith("/") && !url.startsWith("//")) return url;
  }
  const id = message.sourceId;
  if (!id) return;
  switch (message.sourceType?.toLowerCase()) {
    case "question": return `/view/question/${id}`;
    case "post": return `/post/${id}`;
    case "contest": return `/contest/${id}`;
  }
}
