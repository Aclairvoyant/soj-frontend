// Old unscoped drafts have no reliable owner. Never restore them into a signed-in account.
export function accountDraft(name: string, owner: number | string | undefined) {
  const key = owner ? `${name}:${owner}` : undefined;
  return {
    read: () => key ? localStorage.getItem(key) : null,
    write: (value: unknown) => { if (key) localStorage.setItem(key, JSON.stringify(value)); },
    clear: () => { if (key) localStorage.removeItem(key); },
  };
}
