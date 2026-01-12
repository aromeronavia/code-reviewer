Generate a comprehensive code review JSON file for the current branch's changes compared to its base branch.

## Workflow

### Step 1: Detect Branch Information
Run these commands to get branch context:
```bash
git rev-parse --abbrev-ref HEAD
git show-ref --verify --quiet refs/heads/main && echo "main" || echo "master"
```

### Step 2: Get Changed Files
Get the merge base and list changed files:
```bash
git diff --name-status $(git merge-base HEAD main)..HEAD
```

### Step 3: For Each Changed File
Collect:
1. File path and status (A=added, M=modified, D=deleted, R=renamed)
2. The unified diff: `git diff <merge-base>..HEAD -- <file-path>`
3. Addition/deletion counts: `git diff --numstat <merge-base>..HEAD -- <file-path>`

### Step 4: Generate the Review JSON

Create a JSON file with this structure:

```json
{
  "metadata": {
    "baseBranch": "<base-branch-name>",
    "compareBranch": "<current-branch-name>",
    "generatedAt": "<ISO-timestamp>",
    "totalFiles": <number>,
    "summary": "<LLM-generated 2-3 sentence summary of the entire PR>"
  },
  "mermaidDiagram": "<mermaid-diagram-definition>",
  "files": [
    {
      "id": "<uuid>",
      "path": "<file-path>",
      "status": "modified" | "added" | "deleted" | "renamed",
      "oldPath": "<old-path-if-renamed>",
      "additions": <number>,
      "deletions": <number>,
      "hunks": [
        {
          "oldStart": <number>,
          "oldLines": <number>,
          "newStart": <number>,
          "newLines": <number>,
          "header": "<hunk-header>",
          "lines": [
            {
              "type": "context" | "add" | "delete",
              "content": "<line-content-without-prefix>",
              "oldLineNumber": <number-or-null>,
              "newLineNumber": <number-or-null>
            }
          ]
        }
      ],
      "oldContent": "<full-old-file-content>",
      "newContent": "<full-new-file-content>",
      "llmExplanation": {
        "summary": "<one-line-summary>",
        "details": "<detailed-markdown-explanation>",
        "reviewTips": ["<tip-1>", "<tip-2>"],
        "riskLevel": "low" | "medium" | "high",
        "mermaidNodeId": "<node-id-for-diagram>"
      }
    }
  ],
  "reviewGuidance": {
    "suggestedOrder": ["<file-id-1>", "<file-id-2>"],
    "criticalFiles": ["<file-id-for-high-risk-files>"],
    "overallStrategy": "<markdown-review-strategy>"
  }
}
```

### Step 5: Generate LLM Explanations

For each file, analyze the diff and generate:

1. **Summary**: Brief one-line description of what changed
2. **Details**: Detailed markdown explanation (what, why, patterns)
3. **Review Tips**: Security concerns, edge cases, performance, type safety
4. **Risk Level**:
   - `high`: Security-sensitive, auth, payments, data handling
   - `medium`: Business logic, API changes, database operations
   - `low`: UI changes, tests, documentation, configuration

### Step 6: Generate Mermaid Diagram

Create a Mermaid flowchart showing relationships between changed files:
```
graph TD
    A[src/auth.ts] --> B[src/middleware.ts]
    A --> C[src/routes/login.ts]
```

### Step 7: Save the Output

Save to: `.code-review/review-<timestamp>.json`

```bash
mkdir -p .code-review
```

Output the file path so the user knows where to find it.

## Example Output

```
Generated code review for branch 'feature/add-auth' (4 files changed)

Review JSON saved to: .code-review/review-2025-01-11T15-30-00.json

Summary: This PR adds user authentication with JWT tokens, bcrypt password hashing,
and protected route middleware.

Files analyzed:
  [HIGH] src/lib/auth.ts (+45 lines)
  [MEDIUM] src/middleware/auth.ts (+28 lines)
  [HIGH] src/routes/login.ts (+42 lines)
  [LOW] src/routes/protected.ts (+12 -3 lines)

To review, import the JSON file into the code review web app.
```

## Important Notes

- Generate unique UUIDs for each file ID
- Parse the unified diff format carefully to extract hunks and lines
- Include enough context in explanations to be useful for reviewers
- The mermaid diagram should help visualize the architecture impact
- Risk levels should err on the side of caution (when in doubt, go higher)
