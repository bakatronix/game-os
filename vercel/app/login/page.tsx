import { signIn } from "@/auth";
import { UNCONFIRMED_EMAIL } from "@/auth.config";
import { safeCallback, toolNameFor } from "@/lib/safe-callback";

const SAND = "#f0e3c3";
const SAND_DEEP = "#e6d6b7";
const INK = "#2f2a20";
const INK_MUTED = "#655e4b";
const CREAM = "#fbf1dc";
const TEAL = "#3b8d83";
const ORANGE = "#e3683f";
const ORANGE_DEEP = "#b84c27";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; provider?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = safeCallback(params.callbackUrl);
  const tool = toolNameFor(redirectTo);
  const notice = signInNotice(params.error, params.provider);
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: 24,
        background: SAND,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 6,
            marginBottom: 16,
          }}
        >
          <span
            style={{
              width: 8,
              height: 28,
              borderRadius: 3,
              background: TEAL,
            }}
          />
          <span
            style={{
              width: 8,
              height: 28,
              borderRadius: 3,
              background: ORANGE,
            }}
          />
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 34,
            lineHeight: "36px",
            fontWeight: 800,
            letterSpacing: "-0.01em",
            textTransform: "uppercase",
            color: TEAL,
          }}
        >
          Game OS
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            fontSize: 15,
            color: INK_MUTED,
          }}
        >
          {tool ? `Sign in to open ${tool}.` : "Sign in to open your studio dashboard."}
        </p>
        <p
          style={{
            margin: "6px auto 0",
            maxWidth: 380,
            fontSize: 13,
            color: INK_MUTED,
          }}
        >
          Game OS is a set of tools from Llama &amp; Griffin that helps indie studios price, test and launch
          their games.
        </p>
      </div>

      {notice && (
        <p
          role="alert"
          style={{
            margin: 0,
            width: "100%",
            maxWidth: 360,
            boxSizing: "border-box",
            padding: "12px 14px",
            fontSize: 14,
            lineHeight: "20px",
            color: INK,
            background: CREAM,
            border: `1px solid ${ORANGE_DEEP}`,
            borderRadius: 3,
          }}
        >
          {notice}
        </p>
      )}

      <div
        style={{
          width: "100%",
          maxWidth: 360,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo });
          }}
        >
          <button type="submit" style={buttonStyle(ORANGE_DEEP, CREAM)}>
            Continue with Google
          </button>
        </form>
        {/* Local development only: the test sign-in exists only when ENABLE_TEST_AUTH=true,
            which is never set on the live site. Lets contributors run the app without
            creating Google or Discord sign-in apps. */}
        {process.env.ENABLE_TEST_AUTH === "true" && (
          <form
            action={async () => {
              "use server";
              await signIn("test", { redirectTo });
            }}
          >
            <button type="submit" style={buttonStyle(INK_MUTED, CREAM)}>
              Continue as test user (local only)
            </button>
          </form>
        )}
        {/* Discord sign-in is paused until its OAuth setup is fixed; the provider stays configured. */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Discord sign-in is under construction. Use Google for now."
          style={{ ...buttonStyle(TEAL, CREAM), opacity: 0.45, cursor: "not-allowed" }}
        >
          Continue with Discord &middot; under construction
        </button>
      </div>

      <p style={{ fontSize: 12, color: INK_MUTED, maxWidth: 360, textAlign: "center" }}>
        We only use your Google or Discord name and email to sign you in. Read our{" "}
        <a href="/login/privacy" style={{ color: ORANGE_DEEP }}>
          privacy policy
        </a>
        .
      </p>
    </main>
  );
}

/** Why the last sign-in was refused, from /login?error=…&provider=… (set by
 *  the signIn callback in auth.config.ts). Only known values are shown. */
function signInNotice(error?: string, provider?: string): string | null {
  if (error !== UNCONFIRMED_EMAIL) return null;
  if (provider === "discord")
    return "We couldn't sign you in because your email address isn't confirmed in Discord yet. Confirm it in Discord, then try again.";
  if (provider === "google")
    return "We couldn't sign you in because your email address isn't confirmed with Google yet. Confirm it in your Google account, then try again.";
  return "We couldn't sign you in because your email address isn't confirmed yet. Confirm it, then try again.";
}

function buttonStyle(bg: string, fg: string): React.CSSProperties {
  return {
    width: "100%",
    padding: "12px 16px",
    fontFamily: "inherit",
    fontSize: 15,
    fontWeight: 700,
    color: fg,
    background: bg,
    border: `1px solid ${bg}`,
    borderRadius: 3,
    cursor: "pointer",
  };
}
