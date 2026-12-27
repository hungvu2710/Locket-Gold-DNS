// rc_unlock.js - Tu dong hoc entitlement RevenueCat + mo khoa full Locket Gold & co api.locketcamera.com
const url = $request.url || "";
const headers = $request.headers || {};
const ua = (headers["User-Agent"] || headers["user-agent"] || "unknown").split("/")[0].toLowerCase();
const storeKey = "rc_ent_map_" + ua;

// Fallback cho cac app da biet chinh xac entitlement + product_id
const KNOWN_APPS = {
  locket: {
    ents: { Gold: "locket_1600_1y", gold: "locket_1600_1y" },
    extraPids: ["locket_3600_1y", "locket_399_1m"]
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
    if (url.includes("api.locketcamera.com")) {
      // Bat co Gold Badge / Gold Entitlement trong fetchUserV2, getAccount...
      const modified = patchLocketApiFlags(obj);
      $done(modified ? { body: JSON.stringify(obj) } : {});
    } else if (url.includes("/product_entitlement_mapping") && obj.product_entitlements) {
      // 1. Hoc mapping dong tu /v1/product_entitlement_mapping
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
      // 2. Bom subscription + entitlement vao /v1/subscribers hoac /v1/receipts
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
