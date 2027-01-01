import type {
  GitHubProfile,
  LanguageStat,
  ReadmeExportConfig,
  Repository,
  StatsCardConfig,
  ThemePreset,
} from '../types/profile';

export const DEFAULT_README_CONFIG: ReadmeExportConfig = {
  liveAppUrl: 'https://your-deployed-theme-url.example.com',
  linkedinHandle: '',
  xHandle: '',
  tagline: 'Building interactive web apps, clean developer tools, and open-source projects.',
};

function encodeBadgeText(text: string): string {
  return encodeURIComponent(text.replace(/-/g, '--').replace(/_/g, '__').replace(/\s+/g, '_'));
}

export function buildProfileReadmeMarkdown(params: {
  profile: GitHubProfile;
  repos: Repository[];
  languages: LanguageStat[];
  theme: ThemePreset;
  statsConfig: StatsCardConfig;
  readmeConfig: ReadmeExportConfig;
}): string {
  const { profile, repos, languages, theme, statsConfig, readmeConfig } = params;
  const login = encodeURIComponent(profile.login);
  const { hex } = theme;
  const liveUrl = readmeConfig.liveAppUrl.trim() || DEFAULT_README_CONFIG.liveAppUrl;

  const hideList: string[] = [];
  if (!statsConfig.showStars) hideList.push('stars');
  if (!statsConfig.showCommits) hideList.push('commits');
  if (!statsConfig.showPrs) hideList.push('prs');
  if (!statsConfig.showIssues) hideList.push('issues');
  const hideParam = hideList.length > 0 ? `&hide=${hideList.join(',')}` : '';

  const topLangBadges = languages
    .slice(0, 6)
    .map((lang) => {
      const color = lang.color.replace('#', '') || hex.title;
      return `  <img src="https://img.shields.io/badge/${encodeBadgeText(lang.name)}-${color}?style=flat-square&labelColor=${hex.badgeLabelBg}" alt="${lang.name}" />`;
    })
    .join('\n');

  const socialBadges: string[] = [
    `  <a href="https://github.com/${login}"><img src="https://img.shields.io/badge/GitHub-${encodeBadgeText(profile.login)}-${hex.title}?style=flat-square&logo=github&logoColor=${theme.mode === 'light' ? 'white' : hex.bg}&labelColor=${hex.badgeLabelBg}" alt="GitHub" /></a>`,
  ];

  if (readmeConfig.linkedinHandle.trim()) {
    const clean = readmeConfig.linkedinHandle.trim().replace(/^@/, '');
    socialBadges.push(
      `  <a href="https://linkedin.com/in/${encodeURIComponent(clean)}"><img src="https://img.shields.io/badge/LinkedIn-${encodeBadgeText(clean)}-${hex.accent}?style=flat-square&logo=linkedin&logoColor=${hex.badgeLabelBg}&labelColor=${hex.badgeLabelBg}" alt="LinkedIn" /></a>`
    );
  }

  if (readmeConfig.xHandle.trim()) {
    const clean = readmeConfig.xHandle.trim().replace(/^@/, '');
    socialBadges.push(
      `  <a href="https://x.com/${encodeURIComponent(clean)}"><img src="https://img.shields.io/badge/X-${encodeBadgeText(`@${clean}`)}-${hex.secondary}?style=flat-square&logo=x&logoColor=${hex.badgeLabelBg}&labelColor=${hex.badgeLabelBg}" alt="X" /></a>`
    );
  }

  if (profile.blog) {
    socialBadges.push(
      `  <a href="${profile.blog}"><img src="https://img.shields.io/badge/Portfolio-Visit-${hex.title}?style=flat-square&labelColor=${hex.badgeLabelBg}" alt="Portfolio" /></a>`
    );
  }

  socialBadges.push(
    `  <a href="${liveUrl}"><img src="https://img.shields.io/badge/Live_Theme-${encodeBadgeText(theme.name)}-${hex.title}?style=flat-square&labelColor=${hex.badgeLabelBg}" alt="Live Animated Profile" /></a>`
  );

  const featuredRepos = [...repos]
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return b.stars - a.stars;
    })
    .slice(0, 6);

  const repoRows = featuredRepos
    .map((r) => {
      const desc = r.description.replace(/\|/g, '\\|').slice(0, 90);
      return `| **[${r.name}](${r.htmlUrl})** | ${desc} | ${r.language} | ${r.stars.toLocaleString()} | ${r.forks.toLocaleString()} |`;
    })
    .join('\n');

  const statsCardUrl = `https://github-readme-stats.vercel.app/api?username=${login}&show_icons=true&include_all_commits=true&count_private=true&bg_color=${hex.bg}&title_color=${hex.title}&text_color=${hex.text}&icon_color=${hex.accent}&border_color=${hex.border}${hideParam}`;
  const topLangsUrl = `https://github-readme-stats.vercel.app/api/top-langs/?username=${login}&layout=compact&langs_count=6&bg_color=${hex.bg}&title_color=${hex.title}&text_color=${hex.text}&border_color=${hex.border}`;
  const streakUrl = `https://streak-stats.demolab.com/?user=${login}&background=${hex.bg}&border=${hex.border}&stroke=${hex.border}&ring=${hex.title}&fire=${hex.accent}&currStreakNum=${hex.text}&sideNums=${hex.text}&currStreakLabel=${hex.title}&sideLabels=${hex.muted}&dates=${hex.muted}`;

  const headline = (readmeConfig.tagline.trim() || profile.bio).trim();

  return `<div align="center">

<!-- Header banner styled in ${theme.name} -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:${hex.bg},50:${hex.bgAlt},100:${hex.title}&height=180&section=header&text=${encodeURIComponent(profile.name)}&fontSize=42&fontColor=${hex.text}&animation=fadeIn&fontAlignY=38&desc=${encodeURIComponent(`@${profile.login} · ${theme.name}`)}&descSize=16&descAlignY=60&descColor=${hex.title}" alt="${profile.name}" />

<p>${headline}</p>

<p>
  <a href="${liveUrl}"><strong>Explore the Full Animated Profile Theme (Floating Particles & 3D Tilt Cards) →</strong></a>
</p>

<p>
${socialBadges.join('\n')}
</p>

</div>

---

### Top Languages

<p align="center">
${topLangBadges || `  <img src="https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&labelColor=${hex.badgeLabelBg}" alt="TypeScript" />`}
</p>

---

### GitHub Stats & Activity

<p align="center">
  <img height="165" src="${statsCardUrl}" alt="${profile.login} GitHub Stats" />
  <img height="165" src="${topLangsUrl}" alt="${profile.login} Top Languages" />
</p>

<p align="center">
  <img width="520" src="${streakUrl}" alt="${profile.login} Contribution Streak" />
</p>

---

### Top Repositories

| Repository | Description | Language | Stars | Forks |
| :--- | :--- | :--- | ---: | ---: |
${repoRows || `| **[${profile.login}](${profile.htmlUrl})** | Explore repositories on GitHub | — | 0 | 0 |`}

---

### Theme Color Reference (\`${theme.name}\`)

| Role | Hex |
| :--- | :--- |
| Background | \`#${hex.bg}\` |
| Surface | \`#${hex.bgAlt}\` |
| Border | \`#${hex.border}\` |
| Primary Accent | \`#${hex.title}\` |
| Secondary Accent | \`#${hex.accent}\` |
| Highlight | \`#${hex.secondary}\` |

<div align="center">
  <br />
  <sub>Crafted with the <strong>${theme.name}</strong> theme · <a href="${liveUrl}">Launch Interactive Profile</a></sub>
</div>
`;
}
