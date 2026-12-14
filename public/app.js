import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const auth = getAuth(initializeApp(firebaseConfig));
const $ = (id) => document.getElementById(id);
let history = [];

// Show the chat only to logged-in users
onAuthStateChanged(auth, (user) => {
  $("auth").hidden = !!user;
  $("chat").hidden = !user;
  $("who").textContent = user?.email || "";
  history = [];
  $("messages").replaceChildren();
  $("auth-form").reset();
});

$("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("auth-error").textContent = "";
  const action = e.submitter?.value === "signup"
    ? createUserWithEmailAndPassword
    : signInWithEmailAndPassword;
  try {
    await action(auth, $("email").value, $("password").value);
  } catch (err) {
    const messages = {
      "auth/email-already-in-use": "That email already has an account. Log in instead.",
      "auth/invalid-credential": "Wrong email or password.",
      "auth/weak-password": "Use at least 6 characters for the password.",
    };
    $("auth-error").textContent = messages[err.code] || err.message;
  }
});

$("logout").addEventListener("click", () => signOut(auth));

function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text; // textContent prevents HTML injection
  $("messages").append(div);
  $("messages").scrollTop = $("messages").scrollHeight;
  return div;
}

$("chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("prompt").value.trim();
  if (!text || $("send").disabled) return;

  const session = history; // ignore late replies after a logout
  const question = { role: "user", content: text };
  addMessage("user", text);
  $("prompt").value = "";
  $("send").disabled = true;
  const bubble = addMessage("assistant", "Thinking…");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await auth.currentUser.getIdToken()}`,
      },
      body: JSON.stringify({ messages: [...session, question] }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    bubble.textContent = data.reply;
    session.push(question, { role: "assistant", content: data.reply });
  } catch (err) {
    bubble.textContent = `Could not get a reply: ${err.message}`;
    bubble.classList.add("error");
  } finally {
    $("send").disabled = false;
    $("messages").scrollTop = $("messages").scrollHeight;
  }
});
