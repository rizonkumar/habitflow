import { NAV_ITEMS, SETTINGS_ITEM } from "./nav";

/** Every keyboard shortcut, grouped; read by the ? dialog and the landing page. */
export const SHORTCUT_GROUPS: { title: string; rows: [string, string[]][] }[] = [
  {
    title: "General",
    rows: [
      ["Search and commands", ["mod", "K"]],
      ["New task", ["C"]],
      ["Toggle sidebar", ["["]],
      ["Show shortcuts", ["?"]],
    ],
  },
  {
    title: "Go to",
    rows: [...NAV_ITEMS, SETTINGS_ITEM].map((item) => [item.label, ["G", item.shortcut.toUpperCase()]]),
  },
  {
    title: "Focus timer",
    rows: [
      ["Start or pause", ["Space"]],
      ["Stop and log", ["S"]],
    ],
  },
];
