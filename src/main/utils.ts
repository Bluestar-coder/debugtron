import { app, dialog, shell } from "electron";
import packageJson from "../../package.json";

import { machineId } from "node-machine-id";
import ua from "universal-analytics";

interface ReleaseInfo {
  html_url: string;
  tag_name: string;
}

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

const RELEASES_LATEST_URL = "https://api.github.com/repos/pd4d10/debugtron/releases/latest";

function parseVersion(version: string): ParsedVersion | null {
  const normalized = version.trim().replace(/^v/, "");
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(normalized);
  if (!match) {
    return null;
  }

  return {
    major: Number.parseInt(match[1] ?? "0", 10),
    minor: Number.parseInt(match[2] ?? "0", 10),
    patch: Number.parseInt(match[3] ?? "0", 10),
    prerelease: (match[4] ?? "").split(".").filter(Boolean),
  };
}

function compareIdentifiers(left: string, right: string): number {
  const leftNumeric = /^\d+$/.test(left);
  const rightNumeric = /^\d+$/.test(right);

  if (leftNumeric && rightNumeric) {
    return Number.parseInt(left, 10) - Number.parseInt(right, 10);
  }

  if (leftNumeric) return -1;
  if (rightNumeric) return 1;

  return left.localeCompare(right);
}

function compareVersions(left: string, right: string): number {
  const parsedLeft = parseVersion(left);
  const parsedRight = parseVersion(right);

  if (!parsedLeft || !parsedRight) {
    return left.localeCompare(right);
  }

  if (parsedLeft.major !== parsedRight.major) {
    return parsedLeft.major - parsedRight.major;
  }
  if (parsedLeft.minor !== parsedRight.minor) {
    return parsedLeft.minor - parsedRight.minor;
  }
  if (parsedLeft.patch !== parsedRight.patch) {
    return parsedLeft.patch - parsedRight.patch;
  }

  const leftPrerelease = parsedLeft.prerelease;
  const rightPrerelease = parsedRight.prerelease;

  if (leftPrerelease.length === 0 && rightPrerelease.length === 0) {
    return 0;
  }
  if (leftPrerelease.length === 0) {
    return 1;
  }
  if (rightPrerelease.length === 0) {
    return -1;
  }

  const length = Math.max(leftPrerelease.length, rightPrerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftIdentifier = leftPrerelease[index];
    const rightIdentifier = rightPrerelease[index];

    if (!leftIdentifier) return -1;
    if (!rightIdentifier) return 1;

    const comparison = compareIdentifiers(leftIdentifier, rightIdentifier);
    if (comparison !== 0) {
      return comparison;
    }
  }

  return 0;
}

async function fetchLatestRelease(): Promise<ReleaseInfo | null> {
  try {
    const response = await fetch(RELEASES_LATEST_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "Debugtron",
      },
    });

    if (!response.ok) {
      return null;
    }

    return await response.json() as ReleaseInfo;
  } catch {
    return null;
  }
}

async function promptForUpdate(release: ReleaseInfo): Promise<void> {
  const result = await dialog.showMessageBox({
    type: "info",
    buttons: ["Download", "Later"],
    defaultId: 0,
    cancelId: 1,
    title: "Update Available",
    message: `Debugtron ${release.tag_name} is available`,
    detail: `You are currently using ${packageJson.version}. Open the release page to download the latest version.`,
  });

  if (result.response === 0) {
    void shell.openExternal(release.html_url);
  }
}

export async function setReporter() {
  try {
    const id = await machineId();
    const client = ua("UA-145047249-4", id, { strictCidFormat: false });
    client.pageview("/" + packageJson.version).send();
  } catch {}
}

export function setUpdater() {
  if (!app.isPackaged) {
    return;
  }

  setTimeout(() => {
    void (async () => {
      const latestRelease = await fetchLatestRelease();
      if (!latestRelease) {
        return;
      }

      if (compareVersions(latestRelease.tag_name, packageJson.version) <= 0) {
        return;
      }

      await promptForUpdate(latestRelease);
    })();
  }, 5000);
}
