"use client";

import { useEffect } from "react";
import $ from "jquery";

export function NotificationWidget() {
  useEffect(() => {
    window.addEventListener("message", (event) => {
      $("#notifications").html(event.data.html);
      if (event.data.redirect) {
        window.location.href = event.data.redirect;
      }
    });
    localStorage.setItem("acme_token", document.cookie);
  }, []);
  return <div id="notifications" />;
}
