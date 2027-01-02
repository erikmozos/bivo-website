import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
  type UserCredential,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, appleProvider, googleProvider } from "@/lib/firebase";
import { COLLECTION_MEMBERS } from "@/lib/config";
import { resetRevenueCatSession } from "@/lib/revenuecat";
import { syncMemberFromSession } from "@/lib/syncMemberFromSession";
import {
  ensureCoachInvitesClaimed,
  resetCoachInviteClaim,
} from "@/lib/coachInviteClaim";
import { notifyAppLifecycleEmail } from "@/services/sendpulseAppEmail";
import { persistMetaContextForCurrentUser, trackMetaEvent } from "@/lib/metaPixel";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureMemberDoc(user: User) {
  const ref = doc(db, COLLECTION_MEMBERS, user.uid);
  await setDoc(
    ref,
    {
      uid: user.uid,
      id: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

function flowLangFromPath(): string {
  const seg = window.location.pathname.split("/").filter(Boolean)[0];
  return seg === "en" ? "en" : "es";
}

async function finishNewSession(
  credential: UserCredential,
  options?: { isNewUser?: boolean; registrationMethod?: string }
) {
  const lang = flowLangFromPath();
  const isNewUser =
    options?.isNewUser ?? getAdditionalUserInfo(credential)?.isNewUser === true;

  await ensureMemberDoc(credential.user);

  if (isNewUser) {
    notifyAppLifecycleEmail(credential.user, "welcome", lang);
    void trackMetaEvent({
      eventName: "CompleteRegistration",
      uid: credential.user.uid,
      customData: {
        content_name: "web_signup",
        status: true,
        ...(options?.registrationMethod
          ? { fb_registration_method: options.registrationMethod }
          : {}),
      },
    });
  }

  await persistMetaContextForCurrentUser();
  await syncMemberFromSession(credential.user, lang);
  await claimCoachInvitesBestEffort(credential.user.uid);
}

async function claimCoachInvitesBestEffort(uid: string) {
  try {
    await ensureCoachInvitesClaimed(uid);
  } catch (err) {
    console.warn("[auth] claimPendingCoachInvites failed", err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const claimUidRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);

      if (!nextUser) {
        claimUidRef.current = null;
        resetCoachInviteClaim();
        setLoading(false);
        return;
      }

      if (claimUidRef.current === nextUser.uid) {
        setLoading(false);
        return;
      }

      // Igual que AuthWrapper: no avanzar el flujo hasta reclamar invites pending.
      setLoading(true);
      void (async () => {
        try {
          await ensureMemberDoc(nextUser);
          await persistMetaContextForCurrentUser();
          await claimCoachInvitesBestEffort(nextUser.uid);
          claimUidRef.current = nextUser.uid;
        } finally {
          setLoading(false);
        }
      })();
    });
    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async signUpWithEmail(email, password, displayName) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
          await updateProfile(credential.user, { displayName });
        }
        await finishNewSession(credential, {
          isNewUser: true,
          registrationMethod: "email",
        });
      },
      async signInWithEmail(email, password) {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await finishNewSession(credential, { isNewUser: false });
      },
      async signInWithGoogle() {
        const credential = await signInWithPopup(auth, googleProvider);
        await finishNewSession(credential, { registrationMethod: "google" });
      },
      async signInWithApple() {
        const locale = flowLangFromPath() === "en" ? "en_US" : "es_ES";
        appleProvider.setCustomParameters({ locale });
        const credential = await signInWithPopup(auth, appleProvider);
        await finishNewSession(credential, { registrationMethod: "apple" });
      },
      async logout() {
        resetRevenueCatSession();
        resetCoachInviteClaim();
        await signOut(auth);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
