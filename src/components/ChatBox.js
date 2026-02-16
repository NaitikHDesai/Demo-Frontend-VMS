// SupportEngine.js
// ONE FILE - FULL SUPPORT ASSISTANT LOGIC (No UI, No JSX, No React)

import { getSupportHistory, getSupportResponse } from "../actions/aiActions";
import {
  checkSoftware,
  createTicket,
  gptCreateSupportTicket
} from "../actions/ticketAction";

// ====================================================================================
// Conversation ID
// ====================================================================================

export const ensureConversationId = () => {
  let id = localStorage.getItem("arcis_conversation_id");
  if (!id) {
    id =
      (crypto?.randomUUID && crypto.randomUUID()) ||
      Math.random().toString(36).slice(2) + Date.now();

    localStorage.setItem("arcis_conversation_id", id);
  }
  return id;
};

// ====================================================================================
// Utility: Extract last image
// ====================================================================================

export const extractImage = (d) => {
  if (!d) return null;
  return (
    d.lastImage ||
    d.last_image ||
    d.imageUrl ||
    (d.imageUrls && d.imageUrls[0]) ||
    null
  );
};

// ====================================================================================
// Parse Stream Details
// ====================================================================================

export const parseStreamDetails = (d) => {
  if (!d) return "";

  const lines = [];

  if (d.name) lines.push(`Name: ${d.name}`);
  if (d.deviceId) lines.push(`Device ID: ${d.deviceId}`);
  if (d.productType) lines.push(`Product: ${d.productType}`);
  if (d.plan) lines.push(`Plan: ${d.plan}`);
  if (d.quality) lines.push(`Quality: ${d.quality}`);
  if (typeof d.status !== "undefined") lines.push(`Status: ${d.status}`);
  if (typeof d.smartQuality !== "undefined")
    lines.push(`Smart Quality: ${d.smartQuality}`);
  if (typeof d.isPTZ !== "undefined") lines.push(`PTZ: ${d.isPTZ}`);
  if (typeof d.dataPlan !== "undefined")
    lines.push(`Data Plan: ${d.dataPlan}`);
  if (typeof d.antiFlicker !== "undefined")
    lines.push(`Anti-Flicker: ${d.antiFlicker}`);
  if (d.lastImage) lines.push(`Snapshot: ${d.lastImage}`);

  return lines.join("\n");
};

// ====================================================================================
// Parse Auto Diagnostics
// ====================================================================================

export const parseDiagnostics = (auto) => {
  if (!auto || !auto.flags) return {};

  const f = auto.flags;

  const p2pOk = (f.p2p_result || "").toLowerCase() === "online";
  const powerOk =
    f.power_ok ?? f.conn_connected ?? f.mqtt_connected ?? p2pOk;

  const mediaOk = !!f.media_ok;

  return {
    power: powerOk ? "OK" : "Action needed",
    internet: p2pOk ? "OK" : "Action needed",
    media: mediaOk ? "OK" : "Server-side issue",
  };
};

// ====================================================================================
// Load Support History
// ====================================================================================

export const loadSupportHistory = async (limit = 100) => {
  const list = await getSupportHistory(limit);
  return Array.isArray(list) ? list : [];
};

// ====================================================================================
// Convert a backend history doc → messages
// ====================================================================================

export const parseHistoryDoc = (doc) => {
  const msgs = [];
  if (!doc) return msgs;

  // user's question
  if (doc.question) {
    msgs.push({
      from: "user",
      text: doc.question,
      meta: { id: doc._id, ts: doc.createdAt }
    });
  }

  const cloud = doc.answer || {};

  // chatbot message
  if (cloud.message) {
    msgs.push({
      from: "bot",
      text: cloud.message,
      meta: { id: doc._id, ts: doc.createdAt }
    });
  }

  // ================================
  // STREAM DETAILS HANDLER
  // ================================
  if (cloud.intent === "get_stream_details") {
    const handleOne = (d) => {
      msgs.push({
        from: "bot",
        text: parseStreamDetails(d)
      });

      const img = extractImage(d);
      if (img) {
        msgs.push({
          from: "bot",
          type: "image",
          imageUrl: img,
          text: d.name || d.deviceId
        });
      }
    };

    if (Array.isArray(cloud.data)) cloud.data.forEach(handleOne);
    else handleOne(cloud.data);

    return msgs;
  }

  // ================================
  // LIST CAMERAS HANDLER
  // ================================
  if (cloud.intent === "list_cameras_by_status" && Array.isArray(cloud.data)) {
    if (cloud.data.length === 0) {
      msgs.push({ from: "bot", text: "No cameras found with that status." });
    } else {
      const rows = cloud.data
        .map(
          (d) =>
            `• ${d.name || d.deviceId} — ${d.status}${
              d.plan ? ` (Plan: ${d.plan})` : ""
            }`
        )
        .join("\n");

      msgs.push({
        from: "bot",
        text: `${cloud.data.length} camera(s):\n${rows}`,
      });

      cloud.data.forEach((d) => {
        const img = extractImage(d);
        if (img) {
          msgs.push({
            from: "bot",
            type: "image",
            imageUrl: img,
            text: d.name || d.deviceId
          });
        }
      });
    }

    return msgs;
  }

  // ====================================================================================
  // FAQ HANDLER (FLAT FORMAT)
  // ====================================================================================

  if (cloud.intent === "faq" && cloud.data) {
    const f = cloud.data;

    // Question
    if (f.question) {
      msgs.push({
        from: "bot",
        text: f.question
      });
    }

    // Answers
    if (Array.isArray(f.answer)) {
      msgs.push({
        from: "bot",
        text: f.answer.map(a => `• ${a}`).join("\n")
      });
    }

    // Section / category
    if (f.section) {
      msgs.push({
        from: "bot",
        text: `Category: ${f.section}`
      });
    }

    return msgs;
  }

  // ====================================================================================
  // FALLBACK IMAGE HANDLER
  // ====================================================================================

  const fallback = extractImage(cloud.data);
  if (fallback) {
    msgs.push({
      from: "bot",
      type: "image",
      imageUrl: fallback,
    });
  }

  return msgs;
};

// ====================================================================================
// GPT Support Response Wrapper
// ====================================================================================

export const askSupportAI = async (trimmedInput, sessionId) => {
  return await getSupportResponse(trimmedInput, sessionId);
};

// ====================================================================================
// Run Software Check
// ====================================================================================

export const runSoftwareCheck = async (deviceId, conversationId) => {
  if (!deviceId) return { error: "DeviceId required" };
  const result = await checkSoftware(deviceId, conversationId);
  return result.data || result;
};

// ====================================================================================
// Ticket Builder
// ====================================================================================

export const buildTicketDescription = (hardware, diag) => {
  const hwText = hardware?.length
    ? hardware.map((h) => `• ${h.question}: ${h.answer}`).join("\n")
    : "• No hardware checks";

  const diagText = diag
    ? `Power: ${diag.power}\nInternet: ${diag.internet}\nMedia: ${diag.media}`
    : "• No diagnostics";

  return `${hwText}\n\n${diagText}`;
};

// ====================================================================================
// Submit Ticket
// ====================================================================================

export const submitTicket = async (payload) => {
  return await gptCreateSupportTicket(payload);
};

// ====================================================================================
// FULL HARDWARE TROUBLESHOOTING ENGINE
// ====================================================================================

export const Troubleshooting = {
  step: null,
  answers: [],
  camera: { label: "", value: "" },

  start(label, value) {
    this.step = "power_check";
    this.answers = [];
    this.camera = { label, value };

    return [
      {
        from: "bot",
        text:
          "I noticed your camera appears to be offline.\nLet's troubleshoot it.\n\nIs your camera getting power? Do you see the yellow indicator light?"
      },
      {
        from: "bot",
        type: "options",
        options: [
          { label: "Yes", value: "power_yes" },
          { label: "No", value: "power_no" }
        ]
      }
    ];
  },

  answerPower(isYes) {
    this.answers.push({
      question: "Is your camera getting power?",
      answer: isYes ? "Yes" : "No"
    });

    if (!isYes) {
      this.step = null;
      return {
        done: true,
        messages: [
          {
            from: "bot",
            text:
              "Please check your power supply, adapter and cable properly."
          }
        ]
      };
    }

    this.step = "light_check";
    return {
      done: false,
      messages: [
        { from: "bot", text: "Great! Is the yellow light stable or blinking?" },
        {
          from: "bot",
          type: "options",
          options: [
            { label: "Stable", value: "light_stable" },
            { label: "Blinking", value: "light_blinking" }
          ]
        }
      ]
    };
  },

  answerLight(isStable) {
    this.answers.push({
      question: "Is the yellow light stable or blinking?",
      answer: isStable ? "Stable" : "Blinking"
    });

    this.step = null;
    return { done: true, messages: [] };
  },

  getAnswers() {
    return this.answers;
  },

  getCamera() {
    return this.camera;
  },

  reset() {
    this.step = null;
    this.answers = [];
    this.camera = { label: "", value: "" };
  }
};
