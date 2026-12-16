"use client";

import dynamic from "next/dynamic";
import { hasSessionHint } from "@/lib/session-hint";
import { track } from "@/lib/analytics/events";
import { typedToast } from "@/lib/toast";
import { usePathname } from "next/navigation";
import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";

interface AuthUser {
  id: string;
  fullName: string | null;
  username: string | null;
  imageUrl: string;
  email: string | null;
}

export interface SignInOptions {
  forceRedirectUrl?: string;
  signUpForceRedirectUrl?: string;
}

export interface BridgeState {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
  signOut: (options?: { redirectUrl?: string }) => Promise<void>;
  openSignIn: (options?: SignInOptions) => void;
}

interface SiteAuth {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
  signOut: (options?: { redirectUrl?: string }) => Promise<void>;
  openSignIn: (options?: SignInOptions) => void;
  preload: () => void;
}

export interface BridgeProps {
  publish: (state: BridgeState | null) => void;
  onFail: () => void;
}

const LOAD_TIMEOUT_MS = 15_000;
const SIGN_IN_UNAVAILABLE = "Sign-in isn't available right now. Try refreshing the page.";

function BridgeUnavailable({ onFail }: BridgeProps) {
  useEffect(() => onFail(), [onFail]);
  return null;
}

const ClerkBridge = dynamic(
  () =>
    import("@/components/shared/clerk-bridge").catch(() => ({
      default: BridgeUnavailable,
    })),
  { ssr: false },
);

function readSessionHint(): boolean {
  return hasSessionHint(document.cookie);
}

function subscribeNever(): () => void {
  return () => {};
}

function readNoSession(): boolean {
  return false;
}

function needsAuthUi(pathname: string): boolean {
  return pathname.startsWith("/guestbook") || pathname.startsWith("/blog/");
}

async function signOutUnavailable(): Promise<void> {
  window.location.reload();
}

const AuthContext = createContext<SiteAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sessionHint = useSyncExternalStore(
    subscribeNever,
    readSessionHint,
    readNoSession,
  );
  const [requested, setRequested] = useState(false);
  const [bridge, setBridge] = useState<BridgeState | null>(null);
  const [failed, setFailed] = useState(false);
  const bridgeRef = useRef<BridgeState | null>(null);
  const failedRef = useRef(false);
  const pendingSignIn = useRef<SignInOptions | null>(null);

  const active = requested || (sessionHint && needsAuthUi(pathname));
  const live = active && bridge?.isLoaded ? bridge : null;
  const loading = active && !bridge?.isLoaded && !failed;

  const preload = useCallback(() => setRequested(true), []);

  const fail = useCallback(() => {
    failedRef.current = true;
    setFailed(true);
    if (pendingSignIn.current) {
      pendingSignIn.current = null;
      typedToast("warning", SIGN_IN_UNAVAILABLE);
    }
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(fail, LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [loading, fail]);

  const publish = useCallback((next: BridgeState | null) => {
    bridgeRef.current = next;
    setBridge(next);
    if (!next?.isLoaded) return;
    failedRef.current = false;
    setFailed(false);
    if (pendingSignIn.current) {
      const options = pendingSignIn.current;
      pendingSignIn.current = null;
      next.openSignIn(options);
    }
  }, []);

  const openSignIn = useCallback((options?: SignInOptions) => {
    track("sign_in_opened", { pathname: window.location.pathname });
    const current = bridgeRef.current;
    if (current?.isLoaded) {
      current.openSignIn(options);
      return;
    }
    if (failedRef.current) {
      typedToast("warning", SIGN_IN_UNAVAILABLE);
      return;
    }
    pendingSignIn.current = options ?? {};
    setRequested(true);
  }, []);

  const value = useMemo<SiteAuth>(
    () => ({
      isLoaded: live ? true : failed || !sessionHint,
      isSignedIn: live ? live.isSignedIn : false,
      user: live ? live.user : null,
      signOut: live ? live.signOut : signOutUnavailable,
      openSignIn,
      preload,
    }),
    [live, failed, sessionHint, openSignIn, preload],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {active && <ClerkBridge publish={publish} onFail={fail} />}
    </AuthContext.Provider>
  );
}

export function useSiteAuth(): SiteAuth {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useSiteAuth must be used within <AuthProvider>");
  return value;
}

interface SignInTriggerProps extends SignInOptions {
  children: ReactElement<{
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    onPointerEnter?: () => void;
    onFocus?: () => void;
    onTouchStart?: () => void;
  }>;
}

export function SignInTrigger({
  children,
  forceRedirectUrl,
  signUpForceRedirectUrl,
}: SignInTriggerProps) {
  const { openSignIn, preload } = useSiteAuth();

  return cloneElement(children, {
    onClick: (event: MouseEvent<HTMLElement>) => {
      children.props.onClick?.(event);
      openSignIn({ forceRedirectUrl, signUpForceRedirectUrl });
    },
    onPointerEnter: () => {
      children.props.onPointerEnter?.();
      preload();
    },
    onFocus: () => {
      children.props.onFocus?.();
      preload();
    },
    onTouchStart: () => {
      children.props.onTouchStart?.();
      preload();
    },
  });
}
