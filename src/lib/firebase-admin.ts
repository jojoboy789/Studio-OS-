import { createSign } from "node:crypto";

type ServiceAccount = {
  project_id: string;
  client_email: string;
  private_key: string;
  token_uri?: string;
};

let cachedAccessToken: { value: string; expiresAt: number } | null = null;

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function getServiceAccount(): ServiceAccount {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY ontbreekt.");

  let account: Partial<ServiceAccount>;
  try {
    account = JSON.parse(raw);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY bevat geen geldige JSON.");
  }

  if (!account.project_id || !account.client_email || !account.private_key) {
    throw new Error("De Firebase service-accountgegevens zijn onvolledig.");
  }

  return {
    project_id: account.project_id,
    client_email: account.client_email,
    private_key: account.private_key.replace(/\\n/g, "\n"),
    token_uri: account.token_uri || "https://oauth2.googleapis.com/token",
  };
}

async function getAccessToken() {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.value;
  }

  const account = getServiceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = encodeBase64Url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: account.token_uri,
    iat: now,
    exp: now + 3600,
  }));
  const unsignedToken = header + "." + claim;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  signer.end();
  const assertion = unsignedToken + "." + signer.sign(account.private_key, "base64url");

  const response = await fetch(account.token_uri!, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as {
    access_token?: string;
    expires_in?: number;
    error_description?: string;
  } | null;

  if (!response.ok || !result?.access_token) {
    throw new Error(result?.error_description || "Google kon geen Firebase-toegangstoken uitgeven.");
  }

  cachedAccessToken = {
    value: result.access_token,
    expiresAt: Date.now() + (result.expires_in || 3600) * 1000,
  };
  return result.access_token;
}

function documentUrl() {
  const projectId = process.env.FIREBASE_PROJECT_ID || getServiceAccount().project_id;
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/siteSettings/applicationForm`;
}

export async function isApplicationFormOpen() {
  const token = await getAccessToken();
  const response = await fetch(documentUrl(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (response.status === 404) return true;
  const result = await response.json().catch(() => null) as {
    fields?: { isOpen?: { booleanValue?: boolean } };
    error?: { message?: string };
  } | null;

  if (!response.ok) {
    throw new Error(result?.error?.message || "De aanvraagstatus kon niet uit Firestore worden gelezen.");
  }

  return result?.fields?.isOpen?.booleanValue !== false;
}

export async function setApplicationFormOpen(isOpen: boolean) {
  const token = await getAccessToken();
  const url = documentUrl() + "?updateMask.fieldPaths=isOpen&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=updatedBy";
  const response = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        isOpen: { booleanValue: isOpen },
        updatedAt: { timestampValue: new Date().toISOString() },
        updatedBy: { stringValue: "telegram" },
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as { error?: { message?: string } } | null;
  if (!response.ok) {
    throw new Error(result?.error?.message || "De aanvraagstatus kon niet in Firestore worden opgeslagen.");
  }
}


type FirestoreValue =
  | { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; timestampValue?: string; nullValue?: null; arrayValue?: { values?: FirestoreValue[] }; mapValue?: { fields?: Record<string, FirestoreValue> } };

type FirestoreDocument = {
  name?: string;
  fields?: Record<string, FirestoreValue>;
};

function decodeFirestoreValue(value?: FirestoreValue): unknown {
  if (!value) return undefined;
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.doubleValue !== undefined) return value.doubleValue;
  if (value.booleanValue !== undefined) return value.booleanValue;
  if (value.timestampValue !== undefined) return value.timestampValue;
  if (value.arrayValue !== undefined) return (value.arrayValue.values || []).map(decodeFirestoreValue);
  if (value.mapValue !== undefined) return Object.fromEntries(
    Object.entries(value.mapValue.fields || {}).map(([key, child]) => [key, decodeFirestoreValue(child)]),
  );
  return null;
}

function decodeFirestoreDocument(document: FirestoreDocument): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(document.fields || {}).map(([key, value]) => [key, decodeFirestoreValue(value)]),
  );
}

async function listFirestoreCollection(collection: string): Promise<Array<Record<string, unknown>>> {
  const account = getServiceAccount();
  const projectId = process.env.FIREBASE_PROJECT_ID || account.project_id;
  const token = await getAccessToken();
  const documents: FirestoreDocument[] = [];
  let pageToken = "";
  do {
    const url = new URL(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}`);
    url.searchParams.set("pageSize", "100");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json().catch(() => null) as {
      documents?: FirestoreDocument[];
      nextPageToken?: string;
      error?: { message?: string };
    } | null;
    if (!response.ok) {
      throw new Error(result?.error?.message || `Firestore-collectie '${collection}' kon niet worden gelezen.`);
    }
    documents.push(...(result?.documents || []));
    pageToken = result?.nextPageToken || "";
  } while (pageToken);

  return documents.map((document) => {
    const data = decodeFirestoreDocument(document);
    const id = document.name?.split("/").pop() || "";
    return { ...data, id: typeof data.id === "string" && data.id ? data.id : id };
  });
}

export type PublicSubscriptionPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  billingPeriod: string;
  employees: number | string;
  modules: string[];
  sortOrder: number;
};

export type PublicAddon = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  billingPeriod: string;
  sortOrder: number;
};

function asNumber(value: unknown, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return fallback;
}

export async function getPublicSubscriptionCatalog(): Promise<{
  plans: PublicSubscriptionPlan[];
  addons: PublicAddon[];
}> {
  const [rawPlans, rawAddons] = await Promise.all([
    listFirestoreCollection("subscription_plans"),
    listFirestoreCollection("addons"),
  ]);

  const plans = rawPlans
    .filter((item) => item.active !== false)
    .map((item) => ({
      id: String(item.id || ""),
      name: String(item.name || item.id || "Abonnement"),
      description: String(item.description || ""),
      price: asNumber(item.price),
      billingPeriod: String(item.billingPeriod || "monthly"),
      employees: typeof item.employees === "number" || typeof item.employees === "string" ? item.employees : 0,
      modules: Array.isArray(item.modules) ? item.modules.map(String) : [],
      sortOrder: asNumber(item.sortOrder),
    }))
    .filter((item) => item.id && item.name)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "nl"));

  const addons = rawAddons
    .filter((item) => item.active !== false)
    .map((item) => ({
      id: String(item.id || ""),
      name: String(item.name || item.id || "Uitbreiding"),
      description: String(item.description || ""),
      category: String(item.category || ""),
      price: asNumber(item.price),
      billingPeriod: String(item.billingPeriod || "monthly"),
      sortOrder: asNumber(item.sortOrder),
    }))
    .filter((item) => item.id && item.name)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "nl"));

  return { plans, addons };
}
