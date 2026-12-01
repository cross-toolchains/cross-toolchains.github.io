import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOOLS_DIR = path.join(ROOT, 'src/content/docs/tools');
const WORKSPACE_ROOT = path.resolve(ROOT, '..');
const ORG = 'cross-toolchains';

export const DOC_SOURCES = [
	{
		slug: 'xtarget',
		title: 'xtarget',
		description: 'Cross-toolchain target triple normalization and metadata mapping library and CLI.',
		repo: 'xtarget',
		sourcePath: 'README.md',
	},
	{
		slug: 'xsysroot',
		title: 'xsysroot',
		description: 'Zero-Docker target sysroot & SDK manager for Linux, macOS, iOS, Android, OpenHarmony, and Windows.',
		repo: 'xsysroot',
		sourcePath: 'README.md',
	},
	{
		slug: 'xlinux',
		title: 'xlinux',
		description: 'Cross-compile to Linux (glibc & musl) with pinned glibc versions from anywhere.',
		repo: 'xsysroot',
		sourcePath: 'crates/xlinux/README.md',
	},
	{
		slug: 'xmac',
		title: 'xmac',
		description: 'Pure-Rust macOS SDK sysroot fetcher and Clang wrapper from Apple public CDN.',
		repo: 'xsysroot',
		sourcePath: 'crates/xmac/README.md',
	},
	{
		slug: 'xios',
		title: 'xios',
		description: 'iOS device & simulator SDK sysroot extractor and Clang wrapper.',
		repo: 'xsysroot',
		sourcePath: 'crates/xios/README.md',
	},
	{
		slug: 'xdroid',
		title: 'xdroid',
		description: 'Android NDK sysroot fetcher with per-ABI LLVM runtime libs and Clang wrapper.',
		repo: 'xsysroot',
		sourcePath: 'crates/xdroid/README.md',
	},
	{
		slug: 'xohos',
		title: 'xohos',
		description: 'OpenHarmony NDK sysroot fetcher and Clang wrapper for Rust Tier-2 targets.',
		repo: 'xsysroot',
		sourcePath: 'crates/xohos/README.md',
	},
	{
		slug: 'xwindows',
		title: 'xwindows',
		description: 'Unified Windows MSVC CRT + Windows SDK and MinGW/UCRT sysroot manager.',
		repo: 'xsysroot',
		sourcePath: 'crates/xwindows/README.md',
	},
	{
		slug: 'xcompiler',
		title: 'xcompiler',
		description: 'Unified portable compiler manager (xllvm + xgcc) with 4-mode fallback dispatch.',
		repo: 'xcompiler',
		sourcePath: 'README.md',
	},
	{
		slug: 'xllvm',
		title: 'xllvm',
		description: 'Portable multi-target LLVM (clang + lld + binutils) toolchain manager.',
		repo: 'xcompiler',
		sourcePath: 'crates/xllvm/README.md',
	},
	{
		slug: 'xgcc',
		title: 'xgcc',
		description: 'Portable prebuilt cross-GCC manager for Linux, Windows MinGW-w64, and embedded bare-metal.',
		repo: 'xcompiler',
		sourcePath: 'crates/xgcc/README.md',
	},
	{
		slug: 'target-matrix',
		title: 'Target × Host Matrix',
		description: 'Complete xllvm and xgcc support matrix across all 6 hosts and 4 dispatch modes.',
		repo: 'xcompiler',
		sourcePath: 'docs/target-matrix.md',
	},
	{
		slug: 'llvm-slim',
		title: 'llvm-slim',
		description: 'Minimal ~26 MiB portable multi-target LLVM builds for all 6 major host platforms.',
		repo: 'llvm-slim',
		sourcePath: 'README.md',
	},
];

const INTERNAL_DOC_MAP = new Map(
	DOC_SOURCES.map((d) => [`${d.repo}/${d.sourcePath}`, `/tools/${d.slug}/`]),
);

const ghHeaders = {
	'User-Agent': 'cross-toolchains-website',
};
if (process.env.GITHUB_TOKEN) {
	ghHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

function escapeYaml(str) {
	return JSON.stringify(String(str ?? ''));
}

async function fetchSourceMarkdown(entry) {
	const localPath = path.join(WORKSPACE_ROOT, entry.repo, entry.sourcePath);
	const preferLocal = process.env.LOCAL_REPOS === '1' || !process.env.GITHUB_ACTIONS;

	if (preferLocal) {
		try {
			return await readFile(localPath, 'utf8');
		} catch {
			// Fall through to remote fetch
		}
	}

	const url = `https://raw.githubusercontent.com/${ORG}/${entry.repo}/main/${entry.sourcePath}`;
	const res = await fetch(url, { headers: ghHeaders });
	if (!res.ok) {
		// Last-resort local fallback if remote fails
		try {
			return await readFile(localPath, 'utf8');
		} catch {
			throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
		}
	}
	return res.text();
}

function convertGitHubAlerts(markdown) {
	const lines = markdown.split('\n');
	const out = [];
	let i = 0;
	let inFence = false;

	const kindMap = {
		NOTE: 'note',
		TIP: 'tip',
		IMPORTANT: 'note[Important]',
		WARNING: 'caution',
		CAUTION: 'danger',
	};

	while (i < lines.length) {
		const line = lines[i];
		if (/^\s*```/.test(line)) {
			inFence = !inFence;
			out.push(line);
			i += 1;
			continue;
		}
		if (!inFence) {
			const m = line.match(/^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/);
			if (m) {
				const directive = kindMap[m[1]] || 'note';
				out.push(`:::${directive}`);
				i += 1;
				while (i < lines.length && /^>/.test(lines[i])) {
					out.push(lines[i].replace(/^>\s?/, ''));
					i += 1;
				}
				out.push(':::');
				continue;
			}
		}
		out.push(line);
		i += 1;
	}
	return out.join('\n');
}

function rewriteRelativeLinks(markdown, entry) {
	const baseDir = path.posix.dirname(entry.sourcePath);
	const lines = markdown.split('\n');
	let inFence = false;

	return lines
		.map((line) => {
			if (/^\s*```/.test(line)) {
				inFence = !inFence;
				return line;
			}
			if (inFence) return line;

			return line.replace(/(!?\[[^\]]*\])\(([^)\s]+)(\s+"[^"]*")?\)/g, (full, label, href, title = '') => {
				if (
					href.startsWith('http://') ||
					href.startsWith('https://') ||
					href.startsWith('mailto:') ||
					href.startsWith('/')
				) {
					return full;
				}
				if (href.startsWith('#')) {
					// Normalize GitHub emoji-leading anchors like #-license--legal -> #license--legal
					// Actually strip invalid internal hash links to avoid broken-link errors if slug differs
					return full;
				}

				const [relPath, hash] = href.split('#');
				const normalized = path.posix.normalize(
					baseDir === '.' ? relPath : path.posix.join(baseDir, relPath),
				);
				const key = `${entry.repo}/${normalized}`;
				if (INTERNAL_DOC_MAP.has(key)) {
					const target = INTERNAL_DOC_MAP.get(key) + (hash ? `#${hash}` : '');
					return `${label}(${target}${title})`;
				}
				const ghUrl = `https://github.com/${ORG}/${entry.repo}/blob/main/${normalized}${hash ? `#${hash}` : ''}`;
				return `${label}(${ghUrl}${title})`;
			});
		})
		.join('\n');
}

function transformReadme(raw, entry) {
	let md = raw.replace(/\r\n/g, '\n');

	// Strip HTML hero wrappers & duplicate H1 / shields.io badges
	md = md
		.replace(/<div\s+align="center">\s*/gi, '')
		.replace(/\s*<\/div>\s*/gi, '\n\n')
		.replace(/<picture>[\s\S]*?<\/picture>\s*/gi, '')
		.replace(/<h1[^>]*>[\s\S]*?<\/h1>\s*/gi, '')
		.replace(/^\s*#\s+[^\n]+\n+/m, '')
		.replace(/^\s*\[!\[[^\]]*\]\(https:\/\/img\.shields\.io\/[^)]*\)\]\([^)]*\)\s*$/gm, '')
		.replace(/^\s*<br\s*\/?>\s*$/gim, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();

	// Remove leading horizontal rule if hero block had one right at the top
	md = md.replace(/^---\s*\n+/, '');

	md = convertGitHubAlerts(md);
	md = rewriteRelativeLinks(md, entry);

	const repoUrl = `https://github.com/${ORG}/${entry.repo}`;
	const editUrl = `${repoUrl}/edit/main/${entry.sourcePath}`;

	const frontmatter = [
		'---',
		`title: ${escapeYaml(entry.title)}`,
		`description: ${escapeYaml(entry.description)}`,
		`editUrl: ${escapeYaml(editUrl)}`,
		'---',
		'',
		`> **Source:** [\`${ORG}/${entry.repo}/${entry.sourcePath}\`](${repoUrl}/blob/main/${entry.sourcePath})`,
		'',
	].join('\n');

	return `${frontmatter}${md}\n`;
}

async function main() {
	await mkdir(TOOLS_DIR, { recursive: true });
	for (const entry of DOC_SOURCES) {
		const raw = await fetchSourceMarkdown(entry);
		const out = transformReadme(raw, entry);
		const outPath = path.join(TOOLS_DIR, `${entry.slug}.md`);
		await writeFile(outPath, out, 'utf8');
		console.log(`Synced ${entry.slug}.md <- ${entry.repo}/${entry.sourcePath}`);
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
