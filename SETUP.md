# Setup: before the clock starts

Đọc bằng tiếng Việt: [`SETUP.vi.md`](SETUP.vi.md). Back to the challenge: [`README.md`](README.md).

Finish this before the start time; setup doesn't count toward the 90 minutes. On Windows, run the commands below in PowerShell.

## 1. Install the tools

1. **Git**: check with `git --version`. If you don't have it:
   - Windows: `winget install --id Git.Git -e --source winget`
   - Mac: run `git --version` and accept the offer to install the Command Line Tools, which include Git. Click **Install**.
2. **Node.js**: check with `node --version`. You need v22.12 or later. If not:
   - Windows: `winget install OpenJS.NodeJS.LTS`
   - Mac: download the LTS installer from https://nodejs.org and run it
3. **uv** (it fetches Python 3.12 when needed):
   - Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - Mac and Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
4. **Google Chrome**: the end-to-end test runs in Chrome. If you don't have it, install it from https://www.google.com/chrome

## 2. Install Kiro

1. Download Kiro from https://kiro.dev/downloads for your system (Mac Apple Silicon or Intel, Windows, Linux) and install it like any app. On Linux, Kiro needs glibc 2.39 or later.
2. Open Kiro and sign in with Google, GitHub, AWS Builder ID or your organization's identity. Sign-in finishes in the browser.
   Check your credits in Kiro's account settings: a full build of this challenge uses a good share of a free plan's credits, so top up before the day if you're low.
3. If Kiro offers to import your VS Code settings, choose either way.
4. Open a terminal in Kiro from the **Terminal** menu with **New Terminal**, and check:

   ```
   git --version
   node --version
   npm --version
   uv --version
   ```

   On Windows, if `npm --version` says running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` and try again.

### Install Kiro Crew

Each team member also installs [Kiro Crew](https://kiro.dev/crew/), Kiro's agent workspace with a desktop app and a web dashboard.

1. At https://kiro.dev/crew/, choose **Download Kiro Crew** and install it for Windows, macOS or Linux. The desktop app bundles the Kiro CLI. On Linux it needs glibc 2.34 or later.
2. Open Kiro Crew and sign in with the same Kiro account as above. Kiro Crew uses that plan's credits; it isn't billed separately.
3. After step 3 below, open the `take-ownership` folder in Kiro Crew and run a small request to check that everything works.

## 3. Clone this repo and add AgentWorks

[AgentWorks](https://github.com/the-khiem7/AgentWorks) is a `.kiro/` folder of steering and rules that makes Kiro work through a request like a delivery team: it asks, specifies, plans and designs before it codes, and keeps every artifact in `agentworks-docs/`.

```
git clone https://github.com/kenzy-tran/take-ownership-challenge.git take-ownership
git clone https://github.com/the-khiem7/AgentWorks.git agentworks
git -C agentworks checkout 813b56e
```

The `checkout` pins the AgentWorks version this challenge was tested with. Copy AgentWorks' `.kiro/` into your project. The steering already in `take-ownership/.kiro/steering/` stays.

- Mac and Linux: `cp -R agentworks/.kiro/. take-ownership/.kiro/`
- Windows: `Copy-Item -Recurse -Force agentworks\.kiro\* take-ownership\.kiro\`

If Git has never committed on this computer, tell it who you are:

```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Create an empty **public** repo on GitHub, point your clone at it and push. If `git push` asks for a password, use a GitHub [personal access token](https://github.com/settings/tokens), or sign in once with `gh auth login` from the [GitHub CLI](https://cli.github.com). Make this first push work before the day: you push again at the end of the session.

```
cd take-ownership
git remote set-url origin https://github.com/<you>/take-ownership.git
git add .
git commit -m "Setup: AgentWorks"
git push -u origin main
```

In Kiro, choose **File**, **Open Folder**, pick `take-ownership` (not `agentworks`), and trust the folder when asked.

If you've never used AgentWorks, try it on a tiny request in another folder first, to get used to its questions and approvals.
