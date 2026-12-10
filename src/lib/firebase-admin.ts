import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function getAdminFirestore() {
  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!rawServiceAccount) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY ontbreekt.");
  }

  let serviceAccount: {
    project_id?: string;
    client_email?: string;
    private_key?: string;
  };

  try {
    serviceAccount = JSON.parse(rawServiceAccount);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY bevat geen geldige JSON.");
  }

  if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error("De Firebase service-accountgegevens zijn onvolledig.");
  }

  const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId: serviceAccount.project_id,
          clientEmail: serviceAccount.client_email,
          privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
        }),
      });

  return getFirestore(app);
}

const applicationFormRef = () =>
  getAdminFirestore().collection("siteSettings").doc("applicationForm");

export async function isApplicationFormOpen() {
  const snapshot = await applicationFormRef().get();
  return snapshot.exists ? snapshot.data()?.isOpen !== false : true;
}

export async function setApplicationFormOpen(isOpen: boolean) {
  await applicationFormRef().set(
    {
      isOpen,
      updatedAt: new Date(),
      updatedBy: "telegram",
    },
    { merge: true },
  );
}
