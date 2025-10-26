import React from "react";

export default function SocialLoginButtons({ onGoogle, onGithub, disabled }) {
  return (
    <div>
      {/* Google Login Button */}
      <button
        type="button"
        onClick={onGoogle}
        disabled={disabled}
        style={{
          width: "100%",
          padding: 10,
          marginBottom: 8,
          borderRadius: 4,
          border: "1px solid #ddd",
          cursor: disabled ? "default" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          background: "#fff",
          boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
          opacity: disabled ? 0.6 : 1,
          fontWeight: 500,
        }}
      >
        <img
          src="https://developers.google.com/identity/images/g-logo.png"
          alt="Google"
          style={{ width: 18, height: 18 }}
        />
        Continue with Google
      </button>

      {/* GitHub Login Button */}
      <button
        type="button"
        onClick={onGithub}
        disabled={disabled}
        style={{
          width: "100%",
          padding: 10,
          borderRadius: 4,
          border: "1px solid #000",
          cursor: disabled ? "default" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          background: "#000",
          color: "#fff",
          opacity: disabled ? 0.6 : 1,
          fontWeight: 500,
        }}
      >
        <img
          src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
          alt="GitHub"
          style={{
            width: 18,
            height: 18,
            filter: "invert(1)", // makes logo white
          }}
        />
        Continue with GitHub
      </button>
    </div>
  );
}
