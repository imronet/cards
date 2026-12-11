import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, posix, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const BLOCK_SIZE = 512;
const DETERMINISTIC_MTIME_SEC = Math.floor(Date.UTC(2026, 11, 9, 0, 0, 0) / 1000);

function writeOctal(buf, offset, length, value) {
  const octal = value.toString(8).padStart(length - 1, "0");
  if (octal.length > length - 1) {
    throw new Error(`Octal value ${value} overflows ${length}-byte tar header field`);
  }
  buf.write(octal, offset, length - 1, "ascii");
  buf[offset + length - 1] = 0;
}

function splitTarPath(rawPath) {
  const normalized = rawPath.replaceAll("\\", "/").replace(/^\/+/, "");
  if (Buffer.byteLength(normalized, "utf8") <= 100) {
    return { name: normalized, prefix: "" };
  }

  const slashIdx = normalized.lastIndexOf("/");
  if (slashIdx > 0) {
    const prefix = normalized.slice(0, slashIdx);
    const name = normalized.slice(slashIdx + 1);
    if (
      Buffer.byteLength(name, "utf8") <= 100 &&
      Buffer.byteLength(prefix, "utf8") <= 155
    ) {
      return { name, prefix };
    }
  }

  throw new Error(`Archive path exceeds POSIX USTAR limits: ${normalized}`);
}

function buildTarHeader(archivePath, size) {
  const header = Buffer.alloc(BLOCK_SIZE, 0);
  const { name, prefix } = splitTarPath(archivePath);

  header.write(name, 0, 100, "utf8");
  writeOctal(header, 100, 8, 0o644);
  writeOctal(header, 108, 8, 0);
  writeOctal(header, 116, 8, 0);
  writeOctal(header, 124, 12, size);
  writeOctal(header, 136, 12, DETERMINISTIC_MTIME_SEC);
  header.fill(0x20, 148, 156); // checksum placeholder spaces
  header.write("0", 156, 1, "ascii"); // regular file
  header.write("ustar\0", 257, 6, "ascii");
  header.write("00", 263, 2, "ascii");
  header.write("cards", 265, 32, "ascii");
  header.write("cards", 297, 32, "ascii");
  writeOctal(header, 329, 8, 0);
  writeOctal(header, 337, 8, 0);
  if (prefix) {
    header.write(prefix, 345, 155, "utf8");
  }

  let checksum = 0;
  for (let i = 0; i < BLOCK_SIZE; i += 1) {
    checksum += header[i];
  }
  const checksumStr = `${checksum.toString(8).padStart(6, "0")}\0 `;
  header.write(checksumStr, 148, 8, "ascii");

  return header;
}

export function createTarGzBuffer(entries) {
  const sortedEntries = [...entries].sort((a, b) =>
    a.archivePath.localeCompare(b.archivePath, "en"),
  );
  const chunks = [];

  for (const entry of sortedEntries) {
    const data = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data);
    chunks.push(buildTarHeader(entry.archivePath, data.byteLength));
    chunks.push(data);
    const remainder = data.byteLength % BLOCK_SIZE;
    if (remainder !== 0) {
      chunks.push(Buffer.alloc(BLOCK_SIZE - remainder, 0));
    }
  }

  // Two 512-byte zero blocks mark end-of-archive in POSIX tar
  chunks.push(Buffer.alloc(BLOCK_SIZE * 2, 0));
  return gzipSync(Buffer.concat(chunks), { level: 9 });
}

function collectDirectoryEntries(baseDir, archivePrefix) {
  if (!existsSync(baseDir)) {
    throw new Error(`Required build directory is missing: ${baseDir}`);
  }

  const results = [];
  const walk = (currentDir) => {
    const names = readdirSync(currentDir).sort((a, b) => a.localeCompare(b, "en"));
    for (const name of names) {
      const fullPath = resolve(currentDir, name);
      const stats = statSync(fullPath);
      if (stats.isDirectory()) {
        walk(fullPath);
      } else if (stats.isFile()) {
        const rel = relative(baseDir, fullPath).replaceAll("\\", "/");
        results.push({
          archivePath: posix.join(archivePrefix, rel),
          data: readFileSync(fullPath),
        });
      }
    }
  };

  walk(baseDir);
  if (results.length === 0) {
    throw new Error(`Expected built files inside ${baseDir}, found none.`);
  }
  return results;
}

function readRequiredFile(filePath) {
  if (!existsSync(filePath)) {
    throw new Error(`Required release file is missing: ${filePath}`);
  }
  return readFileSync(filePath);
}

export function extractChangelogSection(changelogText, version) {
  const lines = changelogText.replaceAll("\r\n", "\n").split("\n");
  const escapedVersion = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const headingRe = new RegExp(`^## \\[${escapedVersion}\\](?:\\s|$)`);

  let startIndex = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (headingRe.test(lines[i])) {
      startIndex = i;
      break;
    }
  }

  if (startIndex === -1) {
    return `# C.A.R.D.S. v${version}\n\nRelease bundles and SHA-256 checksums for C.A.R.D.S. v${version}.\n`;
  }

  let endIndex = lines.length;
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    if (/^## \[/.test(lines[i])) {
      endIndex = i;
      break;
    }
  }

  return `${lines.slice(startIndex, endIndex).join("\n").trim()}\n`;
}

const DEP_SECTIONS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
];

function resolveWorkspaceSpec(spec, releaseVersion) {
  if (spec === "workspace:*" || spec === "workspace:=") {
    return releaseVersion;
  }
  if (spec === "workspace:^") {
    return `^${releaseVersion}`;
  }
  if (spec === "workspace:~") {
    return `~${releaseVersion}`;
  }
  const stripped = spec.slice("workspace:".length).trim();
  return stripped.length > 0 ? stripped : releaseVersion;
}

export function prepareDistributablePackageJson(filePath, releaseVersion) {
  const pkg = JSON.parse(readRequiredFile(filePath).toString("utf8"));

  for (const section of DEP_SECTIONS) {
    const deps = pkg[section];
    if (!deps || typeof deps !== "object") {
      continue;
    }
    for (const [depName, depSpec] of Object.entries(deps)) {
      if (typeof depSpec === "string" && depSpec.startsWith("workspace:")) {
        deps[depName] = resolveWorkspaceSpec(depSpec, releaseVersion);
      }
    }
  }

  if (pkg.publishConfig && typeof pkg.publishConfig === "object") {
    if (pkg.publishConfig.exports !== undefined) {
      pkg.exports = pkg.publishConfig.exports;
      delete pkg.publishConfig.exports;
    }
    if (Object.keys(pkg.publishConfig).length === 0) {
      delete pkg.publishConfig;
    }
  }

  const serialized = `${JSON.stringify(pkg, null, 2)}\n`;
  if (serialized.includes("workspace:")) {
    throw new Error(`Unresolved workspace: protocol detected while staging ${filePath}`);
  }
  return Buffer.from(serialized, "utf8");
}

function sha256File(filePath) {
  const hash = createHash("sha256");
  hash.update(readFileSync(filePath));
  return hash.digest("hex");
}

export function packageRelease({ rootDir, outDir = resolve(rootDir, "release-dist") }) {
  const rootPkg = JSON.parse(readRequiredFile(resolve(rootDir, "package.json")).toString("utf8"));
  const version = rootPkg.version;
  if (typeof version !== "string" || version.trim().length === 0) {
    throw new Error("Root package.json is missing a valid version string.");
  }

  const tagVersion = `v${version}`;
  const licenseData = readRequiredFile(resolve(rootDir, "LICENSE"));
  const readmeData = readRequiredFile(resolve(rootDir, "README.md"));

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const archives = [
    {
      filename: `cards-css-${tagVersion}.tar.gz`,
      entries: [
        ...collectDirectoryEntries(
          resolve(rootDir, "packages/css/dist"),
          `cards-css-${tagVersion}/dist`,
        ),
        {
          archivePath: `cards-css-${tagVersion}/package.json`,
          data: prepareDistributablePackageJson(
            resolve(rootDir, "packages/css/package.json"),
            version,
          ),
        },
        {
          archivePath: `cards-css-${tagVersion}/LICENSE`,
          data: licenseData,
        },
        {
          archivePath: `cards-css-${tagVersion}/README.md`,
          data: readmeData,
        },
      ],
    },
    {
      filename: `cards-core-${tagVersion}.tar.gz`,
      entries: [
        ...collectDirectoryEntries(
          resolve(rootDir, "packages/core/dist"),
          `cards-core-${tagVersion}/dist`,
        ),
        ...collectDirectoryEntries(
          resolve(rootDir, "packages/core/schemas/v1"),
          `cards-core-${tagVersion}/schemas/v1`,
        ),
        {
          archivePath: `cards-core-${tagVersion}/package.json`,
          data: prepareDistributablePackageJson(
            resolve(rootDir, "packages/core/package.json"),
            version,
          ),
        },
        {
          archivePath: `cards-core-${tagVersion}/LICENSE`,
          data: licenseData,
        },
      ],
    },
    {
      filename: `cards-vanilla-${tagVersion}.tar.gz`,
      entries: [
        ...collectDirectoryEntries(
          resolve(rootDir, "packages/vanilla/dist"),
          `cards-vanilla-${tagVersion}/dist`,
        ),
        {
          archivePath: `cards-vanilla-${tagVersion}/package.json`,
          data: prepareDistributablePackageJson(
            resolve(rootDir, "packages/vanilla/package.json"),
            version,
          ),
        },
        {
          archivePath: `cards-vanilla-${tagVersion}/LICENSE`,
          data: licenseData,
        },
      ],
    },
    {
      filename: `cards-react-${tagVersion}.tar.gz`,
      entries: [
        ...collectDirectoryEntries(
          resolve(rootDir, "packages/react/dist"),
          `cards-react-${tagVersion}/dist`,
        ),
        {
          archivePath: `cards-react-${tagVersion}/package.json`,
          data: prepareDistributablePackageJson(
            resolve(rootDir, "packages/react/package.json"),
            version,
          ),
        },
        {
          archivePath: `cards-react-${tagVersion}/LICENSE`,
          data: licenseData,
        },
      ],
    },
    {
      filename: `cards-schemas-${tagVersion}.tar.gz`,
      entries: [
        {
          archivePath: `cards-schemas-${tagVersion}/card.schema.json`,
          data: readRequiredFile(resolve(rootDir, "packages/core/schemas/v1/card.schema.json")),
        },
        {
          archivePath: `cards-schemas-${tagVersion}/deck.schema.json`,
          data: readRequiredFile(resolve(rootDir, "packages/core/schemas/v1/deck.schema.json")),
        },
      ],
    },
  ];

  const artifactFiles = [];

  for (const archive of archives) {
    const outPath = resolve(outDir, archive.filename);
    writeFileSync(outPath, createTarGzBuffer(archive.entries));
    artifactFiles.push(archive.filename);
  }

  const standaloneCopies = [
    {
      src: resolve(rootDir, "packages/css/dist/cards.css"),
      destName: "cards.css",
    },
    {
      src: resolve(rootDir, "packages/vanilla/dist/cards-vanilla.min.js"),
      destName: "cards-vanilla.min.js",
    },
    {
      src: resolve(rootDir, "packages/core/schemas/v1/card.schema.json"),
      destName: "card.schema.json",
    },
    {
      src: resolve(rootDir, "packages/core/schemas/v1/deck.schema.json"),
      destName: "deck.schema.json",
    },
  ];

  for (const item of standaloneCopies) {
    if (!existsSync(item.src)) {
      throw new Error(`Missing standalone release asset source: ${item.src}`);
    }
    copyFileSync(item.src, resolve(outDir, item.destName));
    artifactFiles.push(item.destName);
  }

  artifactFiles.sort((a, b) => a.localeCompare(b, "en"));

  const checksumLines = artifactFiles.map(
    (filename) => `${sha256File(resolve(outDir, filename))}  ${filename}`,
  );
  const checksumPath = resolve(outDir, "SHA256SUMS.txt");
  writeFileSync(checksumPath, `${checksumLines.join("\n")}\n`, "utf8");

  return {
    version,
    outDir,
    artifacts: artifactFiles,
    checksumPath,
  };
}

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectRun) {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const repoRoot = resolve(__dirname, "..");

  const args = process.argv.slice(2);
  let outDir = resolve(repoRoot, "release-dist");
  let notesOut = null;

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--out-dir" && args[i + 1]) {
      outDir = resolve(repoRoot, args[i + 1]);
      i += 1;
    } else if (args[i] === "--notes-out" && args[i + 1]) {
      notesOut = resolve(args[i + 1]);
      i += 1;
    }
  }

  const result = packageRelease({ rootDir: repoRoot, outDir });

  if (notesOut) {
    const changelogPath = resolve(repoRoot, "CHANGELOG.md");
    const changelogText = readRequiredFile(changelogPath).toString("utf8");
    const notes = extractChangelogSection(changelogText, result.version);
    mkdirSync(dirname(notesOut), { recursive: true });
    writeFileSync(notesOut, notes, "utf8");
    console.log(`[release] wrote release notes to ${notesOut}`);
  }

  console.log(
    `[release] packaged v${result.version}: ${result.artifacts.length} artifacts + SHA256SUMS.txt in ${result.outDir}`,
  );
}
