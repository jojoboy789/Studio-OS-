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
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || getServiceAccount().project_id;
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
