// rc_unlock.js - Tu dong hoc entitlement RevenueCat + mo khoa Locket Gold & Firebase Remote Config
const url = $request.url || "";
const headers = $request.headers || {};
const ua = (headers["User-Agent"] || headers["user-agent"] || "unknown").split("/")[0].toLowerCase();
const storeKey = "rc_ent_map_" + ua;

const KNOWN_APPS = {
  locket: {
    ents: { Gold: "locket_2400_1y", gold: "locket_2400_1y" },
    extraPids: ["locket_1600_1y", "locket_3600_1y", "locket_4800_1y", "locket_299_1m", "locket_399_1m", "locket_499_1m"]
  },
  photomath: {
    ents: { plus: "photomath_plus_yearly" },
    extraPids: []
  }
};

function makeSubEntry() {
  return {
    is_sandbox: false,
    ownership_type: "PURCHASED",
    billing_issues_detected_at: null,
    period_type: "normal",
    expires_date: "2099-12-31T23:59:59Z",
    grace_period_expires_date: null,
    unsubscribe_detected_at: null,
    original_purchase_date: "2024-01-01T00:00:00Z",
    purchase_date: "2024-01-01T00:00:00Z",
    store: "app_store"
  };
}

function makeEntEntry(productId) {
  return {
    grace_period_expires_date: null,
    purchase_date: "2024-01-01T00:00:00Z",
    product_identifier: productId,
    expires_date: "2099-12-31T23:59:59Z"
  };
}

function patchLocketApiFlags(node) {
  let changed = false;
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) {
    for (const item of node) {
      if (patchLocketApiFlags(item)) changed = true;
    }
    return changed;
  }
  const boolFlags = ["gold_badge_enabled", "gold_entitled", "goldEntitled", "is_gold", "has_gold"];
  for (const k of boolFlags) {
    if (Object.prototype.hasOwnProperty.call(node, k) && node[k] !== true) {
      node[k] = true;
      changed = true;
    }
  }
  if (Object.prototype.hasOwnProperty.call(node, "badge") && node.badge === null) {
    node.badge = "gold";
    changed = true;
  }
  for (const v of Object.values(node)) {
    if (v && typeof v === "object") {
      if (patchLocketApiFlags(v)) changed = true;
    }
  }
  return changed;
}

function patchRemoteConfigEntries(entries) {
  if (!entries || typeof entries !== "object") return false;
  let changed = false;

  for (const k of Object.keys(entries)) {
    const low = k.toLowerCase();
    const val = String(entries[k]);

    // Bat cac co tinh nang Gold, chat luong cao, Music Caption, Rollcall, PhotoBooth
    if (
      low.includes("gold_subscription_override") ||
      low.includes("gold_badge_enabled") ||
      low.includes("gold_entitlement") ||
      low.includes("high_quality_captures") ||
      low.includes("music_caption_send_enabled") ||
      low.includes("rollcall_enabled") ||
      low.includes("catch_up_enabled") ||
      low.includes("photobooth") ||
      low.includes("photo_booth")
    ) {
      if (val !== "true") {
        entries[k] = "true";
        changed = true;
      }
    }

    // Tat quang cao trong History
    if (low.includes("history_ads_enabled") || low.includes("ads_enabled")) {
      if (val !== "false") {
        entries[k] = "false";
        changed = true;
      }
    }

    // Mo rong thoi luong quay video len 60s (giu dung don vi giay hoac ms)
    if (low.includes("video_duration") && /^\d+$/.test(val)) {
      const num = parseInt(val, 10);
      if (num > 0 && num < 60) {
        entries[k] = "60";
        changed = true;
      } else if (num >= 1000 && num < 60000) {
        entries[k] = "60000";
        changed = true;
      }
    }
  }

  return changed;
}

if (typeof $response === "undefined" || !$response.body) {
  $done({});
} else {
  let obj;
  try {
    obj = JSON.parse($response.body);
  } catch (e) {
    $done({});
  }

  if (obj) {
    if (url.includes("firebaseremoteconfig.googleapis.com")) {
      if (obj.entries && patchRemoteConfigEntries(obj.entries)) {
        obj.state = "UPDATE";
        $done({ body: JSON.stringify(obj) });
      } else {
        $done({});
      }
    } else if (url.includes("api.locketcamera.com")) {
      const modified = patchLocketApiFlags(obj);
      $done(modified ? { body: JSON.stringify(obj) } : {});
    } else if (url.includes("/product_entitlement_mapping") && obj.product_entitlements) {
      const learned = {};
      for (const [pid, info] of Object.entries(obj.product_entitlements)) {
        const ents = (info && info.entitlements) || [];
        for (const ent of ents) {
          if (!learned[ent]) {
            learned[ent] = pid;
          }
        }
      }
      if (Object.keys(learned).length > 0 && typeof $persistentStore !== "undefined") {
        $persistentStore.write(JSON.stringify(learned), storeKey);
      }
      $done({});
    } else if (obj.subscriber) {
      let entMap = null;
      let extraPids = [];
      if (typeof $persistentStore !== "undefined") {
        const raw = $persistentStore.read(storeKey);
        if (raw) {
          try {
            entMap = JSON.parse(raw);
          } catch (e) {}
        }
      }

      const matched = Object.keys(KNOWN_APPS).find(k => ua.includes(k));
      if (matched) {
        extraPids = KNOWN_APPS[matched].extraPids || [];
        if (!entMap || Object.keys(entMap).length === 0) {
          entMap = KNOWN_APPS[matched].ents;
        }
      }

      if (entMap && Object.keys(entMap).length > 0) {
        obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
        obj.subscriber.entitlements = obj.subscriber.entitlements || {};
        obj.subscriber.non_subscriptions = obj.subscriber.non_subscriptions || {};
        obj.subscriber.other_purchases = obj.subscriber.other_purchases || {};
        obj.subscriber.management_url = obj.subscriber.management_url || null;
        for (const [entName, pid] of Object.entries(entMap)) {
          obj.subscriber.subscriptions[pid] = makeSubEntry();
          obj.subscriber.entitlements[entName] = makeEntEntry(pid);
        }
        for (const pid of extraPids) {
          if (!obj.subscriber.subscriptions[pid]) {
            obj.subscriber.subscriptions[pid] = makeSubEntry();
          }
        }
        $done({ body: JSON.stringify(obj) });
      } else {
        $done({});
      }
    } else {
      $done({});
    }
  }
}
