"use server";

import { cookies } from "next/headers";

import axios from "axios";
import { SignJWT, jwtVerify } from "jose";

import { templateConfig } from "@/lib/config/template.config";
import type { CommonResponseDataType } from "@/types/common";
import {
  ADMIN_PRIVILEGES,
  type AdminPrivilege,
} from "@/types/dto/admin.dto";
import type { LoginRequest, LoginResponseData } from "@/types/dto/auth.dto";

import { securityLogger } from "./security-logger";

const secretKey = process.env.JWT_SECRET || "heighta-inventory-dev-secret";
const key = new TextEncoder().encode(secretKey);

const SESSION_COOKIE_NAME = templateConfig.sessionCookieName;

export type Session = {
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
    role: string;
    isActive: boolean;
    isSuperAdmin: boolean;
    allPrivileges: boolean;
    privileges: AdminPrivilege[];
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  expires: Date;
};

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  try {
    const { payload } = await jwtVerify(input, key, { algorithms: ["HS256"] });

    return payload;
  } catch {
    return null;
  }
}

export async function login(
  data: LoginRequest
): Promise<CommonResponseDataType<LoginResponseData | null>> {
  try {
    const { username, password } = data;

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;

    const isDemoMode = !apiUrl;

    if (isDemoMode) {
      const displayName = username.includes("@")
        ? username.split("@")[0]
        : username || "admin";

      const mockEmail = username.includes("@")
        ? username
        : `${username.toLowerCase().replace(/\s+/g, ".")}@heighta.lk`;

      const allPrivs = [...ADMIN_PRIVILEGES];

      const mockApiData: LoginResponseData = {
        message: "Login successful (Demo Mode)",
        idToken: "demo-access-token-" + Date.now(),
        refreshToken: "demo-refresh-token-" + Date.now(),
        expiresIn: "86400",
        user: {
          uid: "adm-super-1",
          email: mockEmail,
          displayName,
          emailVerified: true,
          role: "super_admin",
          privileges: allPrivs,
          customClaims: { role: "super_admin", privileges: allPrivs },
        },
      };

      const sessionExpires = new Date(Date.now() + 1000 * 60 * 60 * 24);

      const sessionPayload: Session = {
        user: {
          id: mockApiData.user.uid,
          name: mockApiData.user.displayName,
          username: displayName,
          email: mockApiData.user.email,
          role: "super_admin",
          isActive: true,
          isSuperAdmin: true,
          allPrivileges: true,
          privileges: allPrivs,
        },
        tokens: {
          accessToken: mockApiData.idToken,
          refreshToken: mockApiData.refreshToken,
        },
        expires: sessionExpires,
      };

      const encryptedSession = await encrypt({
        ...sessionPayload,
        exp: Math.floor(sessionExpires.getTime() / 1000),
      });

      (await cookies()).set(SESSION_COOKIE_NAME, encryptedSession, {
        expires: sessionExpires,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      });

      return {
        status: "SUCCESS",
        message: "Login successful (Demo Mode)",
        data: mockApiData,
      };
    }

    const base = apiUrl.replace(/\/$/, "");

    const response = await axios.post(`${base}/auth/login`, {
      username,
      password,
    });

    const envelope = response.data;

    const isOk = envelope?.status === "success" || envelope?.status === "SUCCESS";

    if (!isOk || !envelope?.data) {
      const msg = Array.isArray(envelope?.message)
        ? envelope.message.join(", ")
        : envelope?.message || "Invalid username or password";

      securityLogger.logLoginFailure(username, msg);

      return { status: "FAIL", message: msg, data: null };
    }

    const accessToken: string = envelope.data.accessToken;

    let userPayload = envelope.data.user || {};

    if (
      userPayload.allPrivileges === undefined &&
      !Array.isArray(userPayload.privileges)
    ) {
      try {
        const meRes = await axios.get(`${base}/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (meRes.data?.data) {
          userPayload = { ...userPayload, ...meRes.data.data };
        }
      } catch {
        // Fallback to admin detail if /auth/me omits privileges
      }
    }

    if (
      userPayload.allPrivileges === undefined &&
      !Array.isArray(userPayload.privileges) &&
      userPayload.id
    ) {
      try {
        const admRes = await axios.get(`${base}/admins/${userPayload.id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (admRes.data?.data) {
          userPayload = { ...userPayload, ...admRes.data.data };
        }
      } catch {
        // Ignore if user lacks admins privilege
      }
    }

    const sessionExpires = data.rememberMe
      ? new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
      : new Date(Date.now() + 1000 * 60 * 60 * 24);

    const privileges: AdminPrivilege[] = Array.isArray(userPayload.privileges)
      ? userPayload.privileges
      : [];

    const allPrivileges = Boolean(userPayload.allPrivileges);
    const isSuperAdmin = Boolean(userPayload.isSuperAdmin);
    const resolvedUsername = userPayload.username || username;

    const sessionPayload: Session = {
      user: {
        id: userPayload.id || userPayload.uid || "",
        name: resolvedUsername,
        username: resolvedUsername,
        email: `${resolvedUsername}@heighta.lk`,
        role: isSuperAdmin ? "super_admin" : "admin",
        isActive: userPayload.isActive ?? true,
        isSuperAdmin,
        allPrivileges,
        privileges,
      },
      tokens: {
        accessToken,
        refreshToken: "",
      },
      expires: sessionExpires,
    };

    const encryptedSession = await encrypt({
      ...sessionPayload,
      exp: Math.floor(sessionExpires.getTime() / 1000),
    });

    (await cookies()).set(SESSION_COOKIE_NAME, encryptedSession, {
      expires: sessionExpires,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    securityLogger.logLoginSuccess(sessionPayload.user.id, resolvedUsername);

    const responseData: LoginResponseData = {
      message: envelope.message || "Login successful",
      idToken: accessToken,
      refreshToken: "",
      expiresIn: "86400",
      user: {
        uid: sessionPayload.user.id,
        email: sessionPayload.user.email,
        displayName: resolvedUsername,
        emailVerified: true,
        role: sessionPayload.user.role,
        privileges,
        customClaims: {
          role: sessionPayload.user.role,
          privileges,
          isActive: sessionPayload.user.isActive,
        },
      },
    };

    return {
      status: "SUCCESS",
      message: envelope.message || "Login successful",
      data: responseData,
    };
  } catch (error: any) {
    const rawMsg = error.response?.data?.message || error.message || "Login failed.";
    const msg = Array.isArray(rawMsg) ? rawMsg.join(", ") : rawMsg;

    securityLogger.logLoginFailure(data.username, msg);

    return {
      status: "FAIL",
      message: msg,
      data: null,
    };
  }
}

export async function getSession(): Promise<Session | null> {
  const sessionCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie) return null;

  const decrypted = await decrypt(sessionCookie);

  if (decrypted) {
    decrypted.expires = new Date(decrypted.expires);

    if (new Date() > decrypted.expires) {
      securityLogger.logSessionExpired(decrypted.user?.id);
      await removeSession();

      return null;
    }
  }

  return decrypted;
}

export async function updateSessionUserPrivileges(patch: {
  username?: string;
  isActive?: boolean;
  isSuperAdmin?: boolean;
  allPrivileges?: boolean;
  privileges?: AdminPrivilege[];
}): Promise<Session | null> {
  const session = await getSession();

  if (!session) return null;

  const updated: Session = {
    ...session,
    user: {
      ...session.user,
      ...patch,
      name: patch.username ?? session.user.name,
    },
  };

  const encryptedSession = await encrypt({
    ...updated,
    exp: Math.floor(new Date(updated.expires).getTime() / 1000),
  });

  (await cookies()).set(SESSION_COOKIE_NAME, encryptedSession, {
    expires: new Date(updated.expires),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return updated;
}

export async function logout() {
  const session = await getSession();

  if (session?.user?.id) {
    securityLogger.logLogout(session.user.id);
  }

  (await cookies()).set(SESSION_COOKIE_NAME, "", { expires: new Date(0) });
}

export async function removeSession() {
  await logout();
}

export async function updateAccessTokenInSession(newAccessToken: string): Promise<void> {
  const session = await getSession();

  if (!session) {
    return;
  }

  session.tokens.accessToken = newAccessToken;

  const encryptedSession = await encrypt({
    ...session,
    exp: Math.floor(new Date(session.expires).getTime() / 1000),
  });

  (await cookies()).set(SESSION_COOKIE_NAME, encryptedSession, {
    expires: new Date(session.expires),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  securityLogger.logTokenRefreshSuccess(session.user.id);
}
