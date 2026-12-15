#!/usr/bin/env bash
# Sets the author and committer of every commit on the current branch to one name and email.
#
#   scripts/reset-author.sh "La Thanh Tam" "tamlt2704@gmail.com"
#   scripts/reset-author.sh "Name" "me@example.com" --dry-run      show what would change
#   scripts/reset-author.sh "Name" "me@example.com" --repo ../x    another repository
#   ... --force                                                     also when commits are already pushed
#
# It also sets user.name and user.email for that repository (not globally), so new commits use them.
# Before rewriting it makes a backup branch and prints the command that undoes the change.
# Files and messages stay the same; commit ids change; each commit keeps its original author date.
# Only the current branch is rewritten; other branches keep their commits as they are.
set -euo pipefail

usage() { echo 'usage: scripts/reset-author.sh "Your Name" "you@example.com" [--dry-run] [--force] [--repo PATH]'; }
die() { echo "$*" >&2; exit 1; }

name="" email="" dry=0 force=0 repo="."
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) dry=1 ;;
    --force) force=1 ;;
    --repo) [ $# -ge 2 ] || die "--repo needs a path"; repo="$2"; shift ;;
    -h|--help) usage; exit 0 ;;
    --*) echo "unknown option $1" >&2; usage >&2; exit 1 ;;
    *) if [ -z "$name" ]; then name="$1"
       elif [ -z "$email" ]; then email="$1"
       else echo "too many arguments: $1" >&2; usage >&2; exit 1; fi ;;
  esac
  shift
done
[ -n "$name" ] && [ -n "$email" ] || { usage >&2; exit 1; }
[[ "$email" =~ ^[^[:space:]@\<\>]+@[^[:space:]@\<\>]+\.[^[:space:]@\<\>]+$ ]] || die "\"$email\" does not look like an email address"
[[ "$name" != *[\<\>]* ]] || die "the name can't contain < or >"

cd "$repo" 2>/dev/null || die "no folder $repo"
top=$(git rev-parse --show-toplevel 2>/dev/null) || die "$(pwd) is not inside a git repository"
git rev-parse -q --verify HEAD >/dev/null || die "the repository has no commits yet"
branch=$(git symbolic-ref --short -q HEAD) || die "HEAD is not on a branch (detached): check out a branch first"
[ -z "$(git status --porcelain --untracked-files=no)" ] || die "there are uncommitted changes: commit or stash them first"
for f in rebase-merge rebase-apply MERGE_HEAD CHERRY_PICK_HEAD; do
  [ ! -e "$(git rev-parse --git-path "$f")" ] || die "a rebase, merge or cherry-pick is in progress: finish or abort it first"
done

target="$name <$email>"
total=$(git rev-list --count HEAD)
unpushed=$(git rev-list --count HEAD --not --remotes)
pushed=$((total - unpushed))
changing=$(git log --format='%h%x09%an <%ae>%x09%cn <%ce>%x09%s' | awk -F'\t' -v t="$target" '$2 != t || $3 != t')
count=$(printf '%s\n' "$changing" | grep -c . || true)

echo "repository  $top"
echo "branch      $branch, $total commits$([ "$pushed" -gt 0 ] && echo ", $pushed of them already on a remote")"
echo "new author  $target"

if [ "$count" -eq 0 ]; then
  echo
  echo "Every commit already has this author and committer. Nothing to do."
  [ "$dry" -eq 1 ] || { git config user.name "$name"; git config user.email "$email"; }
  exit 0
fi

echo
echo "$count commit(s) will change:"
printf '%s\n' "$changing" | head -20 | awk -F'\t' '{ c = ($3 != $2) ? " (committer " $3 ")" : ""; printf "  %s  %s%s  %s\n", $1, $2, c, substr($4, 1, 60) }'
[ "$count" -le 20 ] || echo "  ... and $((count - 20)) more"

pushed_note="$pushed of these commits are already on a remote. Rewriting them means a force push, which
replaces the history there (and anyone who pulled it has to reset)."
if [ "$dry" -eq 1 ]; then
  echo
  [ "$pushed" -eq 0 ] || echo "Note: $pushed_note A real run needs --force."
  echo "(dry run: nothing changed)"
  exit 0
fi
if [ "$pushed" -gt 0 ] && [ "$force" -eq 0 ]; then
  echo >&2
  die "$pushed_note If you are sure, run again with --force."
fi

# a backup of the branch as it is now
backup="backup/${branch}-before-reset-author-$(date +%Y%m%d-%H%M%S)"
git branch "$backup"

git config user.name "$name"
git config user.email "$email"
export RESET_AUTHOR="$target" GIT_COMMITTER_NAME="$name" GIT_COMMITTER_EMAIL="$email"
# rewrite every commit from the first one: same files and message, new author (original author date kept)
if ! git -c core.editor=true rebase -r --root --quiet \
     --exec 'git commit --amend --no-edit --allow-empty --no-verify --author="$RESET_AUTHOR"' >/dev/null; then
  git rebase --abort 2>/dev/null || true
  die "
The rewrite stopped and was undone; nothing changed. Your branch is as it was (also saved as $backup)."
fi

wrong=$(git log --format='%an <%ae>|%cn <%ce>' | grep -vxF "$target|$target" | grep -c . || true)
[ "$wrong" -eq 0 ] || die "
$wrong commit(s) still have another author or committer. Undo with: git reset --hard $backup"

echo
echo "Done: $total commits now by $target."
echo "Backup of the old history: $backup"
echo "  undo:        git reset --hard $backup"
echo "  delete it:   git branch -D $backup"
[ "$pushed" -eq 0 ] || echo "  then push:   git push --force-with-lease"
