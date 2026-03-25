# vibecheck-demo

A sample codebase with intentional AI-generated code smells, used to demonstrate [vibecheck](https://github.com/yuvrajangadsingh/vibecheck) catching them in CI.

## What vibecheck catches here

Check the [Actions tab](../../actions) to see vibecheck running on this repo. It finds issues like:
- Hardcoded secrets in source code
- Empty catch blocks that swallow errors
- SQL injection via string concatenation
- console.log pollution
- Redundant comments that restate the code
- Unsafe `as any` type assertions

## Add vibecheck to your repo

```yaml
# .github/workflows/vibecheck.yml
name: vibecheck
on: [pull_request]
jobs:
  vibecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: yuvrajangadsingh/vibecheck@v1.2.0
```

That's it. No config needed.
