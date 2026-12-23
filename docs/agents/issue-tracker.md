# GitHub issue tracker

Issues and PRDs live in GitHub Issues for `JoseTomanan/house-business-landing-page`. Run `gh` from the repository. It uses the configured Git remote to select the repository.

- To publish a ticket or PRD, run `gh issue create --title "..." --body-file <file>`.
- To fetch a ticket and its discussion, run `gh issue view <number> --comments`.
- To view the body, discussion, and labels as structured data, run `gh issue view <number> --json number,title,body,labels,comments`.
- To list issues, run `gh issue list` with the appropriate `--state` and `--label` filters.
- To comment, run `gh issue comment <number> --body-file <file>`.
- To change labels, run `gh issue edit <number> --add-label "<label>"` or `gh issue edit <number> --remove-label "<label>"`.
- To close an issue with an explanation, post the explanation as a comment and run `gh issue close <number>`.
