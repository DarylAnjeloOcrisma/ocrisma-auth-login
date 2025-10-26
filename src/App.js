import React, { useEffect, useState } from "react";
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GithubAuthProvider,
  GoogleAuthProvider,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, githubProvider } from "./firebaseConfig";
import SocialLoginButtons from "./components/SocialLoginButtons";

function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [githubInfo, setGithubInfo] = useState(null);
  const [googleInfo, setGoogleInfo] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleFirebaseError = (err) => {
    console.error(err);
    if (err?.code === "auth/invalid-credential") {
      setError("Mali daw Boss. Aray koh!");
    } else if (err?.code === "auth/email-already-in-use") {
      setError("Gamit na nga to gagamitin mo pa! Sign In mo BOI!.");
    } else if (err?.message) {
      setError(err.message);
    } else {
      setError("Something went wrong. Please try again.");
    }
  };

  const loginWithGoogle = async () => {
    try {
      setError("");
      setProcessing(true);
      googleProvider.addScope("profile");
      googleProvider.addScope("email");

      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult
        ? GoogleAuthProvider.credentialFromResult(result)
        : null;
      const token = credential?.accessToken;

      if ((!result.user.displayName || !result.user.email) && token) {
        try {
          const resp = await fetch(
            `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${token}`
          );
          if (resp.ok) {
            const profile = await resp.json();
            const name = profile?.name || profile?.given_name || null;
            const emailFromProfile = profile?.email || null;
            setGoogleInfo({ name, email: emailFromProfile });

            if (name) {
              await updateProfile(result.user, { displayName: name });
            }
          }
        } catch (fetchErr) {
          console.warn("Failed to fetch Google profile:", fetchErr);
        }
      }

      setError("");
    } catch (err) {
      handleFirebaseError(err);
    } finally {
      setProcessing(false);
    }
  };

  const loginWithGitHub = async () => {
    try {
      setError("");
      setProcessing(true);
      githubProvider.addScope("user:email");

      const result = await signInWithPopup(auth, githubProvider);
      const credential = GithubAuthProvider.credentialFromResult
        ? GithubAuthProvider.credentialFromResult(result)
        : null;
      const token = credential?.accessToken;

      if ((!result.user.displayName || !result.user.email) && token) {
        try {
          const profileResp = await fetch("https://api.github.com/user", {
            headers: { Authorization: `token ${token}` },
          });
          const profile = await profileResp.json();

          let primaryEmail = null;
          const emailsResp = await fetch("https://api.github.com/user/emails", {
            headers: { Authorization: `token ${token}` },
          });
          if (emailsResp.ok) {
            const emails = await emailsResp.json();
            primaryEmail =
              emails.find((e) => e.primary && e.verified)?.email ||
              emails.find((e) => e.verified)?.email ||
              emails[0]?.email ||
              null;
          }

          const name = profile?.name || profile?.login || null;
          setGithubInfo({ name, email: primaryEmail });

          if (name) {
            await updateProfile(result.user, { displayName: name });
          }
        } catch (fetchErr) {
          console.warn("Failed to fetch GitHub profile/emails:", fetchErr);
        }
      }

      setError("");
    } catch (err) {
      handleFirebaseError(err);
    } finally {
      setProcessing(false);
    }
  };

  const signupWithEmail = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setProcessing(true);
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const nameFromEmail = email.split("@")[0];
      await updateProfile(result.user, { displayName: nameFromEmail });

      setEmail("");
      setPassword("");
    } catch (err) {
      handleFirebaseError(err);
    } finally {
      setProcessing(false);
    }
  };

  const loginWithEmail = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setProcessing(true);
      const result = await signInWithEmailAndPassword(auth, email, password);

      if (!result.user.displayName && result.user.email) {
        const nameFromEmail = result.user.email.split("@")[0];
        await updateProfile(result.user, { displayName: nameFromEmail });
      }

      setEmail("");
      setPassword("");
    } catch (err) {
      handleFirebaseError(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setError("");
      setProcessing(true);
      await signOut(auth);
    } catch (err) {
      handleFirebaseError(err);
    } finally {
      setProcessing(false);
    }
  };

  if (loading)
    return <div style={{ textAlign: "center", marginTop: 60 }}>Loading...</div>;

  return (
    <div
      style={{
        position: "relative",
        fontFamily: "Arial, sans-serif",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: darkMode ? "#000" : "#f9f9f9",
        backgroundImage: darkMode ? "url('/jonny.jpg')" : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        transition: "background 0.4s ease-in-out",
      }}
    >
      {/* 🌙 Dark Mode Toggle (Sliding Switch) */}
      <div style={{ position: "absolute", top: 20, right: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            userSelect: "none",
          }}
          onClick={() => setDarkMode(!darkMode)}
        >
          <div
            style={{
              position: "relative",
              width: 50,
              height: 26,
              borderRadius: 20,
              background: darkMode ? "#4caf50" : "#ccc",
              transition: "background 0.3s ease",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 3,
                left: darkMode ? 26 : 3,
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "#fff",
                transition: "left 0.3s ease",
                boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
              }}
            ></div>
          </div>
          <span style={{ fontSize: 14 }}>
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </span>
        </div>
      </div>

      {/* Login / Register Card */}
      <div
        style={{
          width: 360,
          border: "1px solid #e0e0e0",
          borderRadius: 8,
          padding: 20,
          boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
          background: darkMode ? "rgba(255, 255, 255, 0.9)" : "#fff",
          transition: "background 0.3s ease",
        }}
      >
        {!user ? (
          <>
            <h2 style={{ textAlign: "center", marginBottom: 8 }}>
              {mode === "login" ? "Sign in" : "Create account"}
            </h2>

            {error && (
              <div
                style={{
                  marginBottom: 12,
                  padding: 8,
                  background: "#fdecea",
                  color: "#b00020",
                  borderRadius: 4,
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <form
              onSubmit={mode === "login" ? loginWithEmail : signupWithEmail}
            >
              <label
                style={{ display: "block", marginBottom: 6, fontSize: 14 }}
              >
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: "95%",
                  padding: 8,
                  marginBottom: 12,
                  borderRadius: 4,
                  border: "1px solid #ccc",
                }}
              />

              <label
                style={{ display: "block", marginBottom: 6, fontSize: 14 }}
              >
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: "95%",
                  padding: 8,
                  marginBottom: 14,
                  borderRadius: 4,
                  border: "1px solid #ccc",
                }}
              />

              <button
                type="submit"
                disabled={processing}
                style={{
                  width: "100%",
                  padding: 10,
                  background: "#1976d2",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: processing ? "default" : "pointer",
                  opacity: processing ? 0.7 : 1,
                }}
              >
                {processing
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating..."
                  : mode === "login"
                  ? "Sign in"
                  : "Sign up"}
              </button>
            </form>

            <div
              style={{ textAlign: "center", margin: "14px 0", color: "#666" }}
            >
              or
            </div>

            <SocialLoginButtons
              onGoogle={loginWithGoogle}
              onGithub={loginWithGitHub}
              disabled={processing}
            />

            <div style={{ marginTop: 12, textAlign: "center", fontSize: 14 }}>
              {mode === "login" ? (
                <>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setMode("signup");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#1976d2",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setMode("login");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#1976d2",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ marginBottom: 6 }}>Session</h2>
            <div style={{ marginBottom: 8 }}>
              <img
                src={
                  user.photoURL || "https://www.gravatar.com/avatar?d=mp&s=80"
                }
                alt="avatar"
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            </div>
            <div style={{ fontWeight: 600 }}>
              {user.displayName ||
                githubInfo?.name ||
                googleInfo?.name ||
                user.providerData?.[0]?.displayName ||
                user.email}
            </div>
            <div style={{ color: "#666", marginBottom: 12 }}>
              {user.email ||
                githubInfo?.email ||
                googleInfo?.email ||
                user.providerData?.[0]?.email}
            </div>
            <button
              onClick={handleSignOut}
              style={{
                padding: "8px 16px",
                background: "#e53935",
                color: "#fff",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
