# NOTES

Engine evidence behind the provider's design and its documented limitations. Sources: `stackql/any-sdk` (`pkg/graphql/graphql.go`, `internal/anysdk/graphql.go`, `internal/anysdk/server.go`, `pkg/queryrouter/queryrouter.go`), `stackql/stackql` (`internal/stackql/primitivebuilder/graphql_single_select_acquire.go`), the mock-server integration suite (`tests/integration/`), and live queries against gitlab.com. Phase 1 findings (2026-07-11, stackql v0.10.542) were re-verified on 2026-09-25 against stackql v0.12.718 (any-sdk v0.6.0-alpha01); differences are called out.

## Engine baseline (2026-09-25)

- any-sdk `main` at `4ea3775` (2026-09-22): no GraphQL code changes since 2026-05-28 (cursor strategies, error surfacing, HTTP logging). No `feature/graphql-mutations` branch exists in either engine repo; the untracked `mutations-e2e-work-order.md` in this repo was never executed and mutation support remains absent from the engine.
- stackql `v0.12.718` (2026-09-22) pins any-sdk `v0.6.0-alpha01`. The only GraphQL change since July is the SQL `LIMIT` -> `{{ .limit }}` push-down (2026-07-02), which this provider does not use (see item 3).
- Registry precedent for GraphQL methods: `github` (`discussions`, `activity`, `orgs`, `pulls`, `users`) uses `/graphql?resource=<r>` path keys, query aliases for snake_case fields and the `page_info` strategy; `cloudflare` uses `keyset`. This provider follows the github shape.

## 1. Single-object `responseSelection` (the `.get` method shape)

Answered. A jsonPath targeting a non-array object does NOT project as a row: `StandardGQLReader.Read()` requires the resolved value to be `[]interface{}` of maps and errors with `cannot accommodate GraphQL processed response of type = 'map[string]interface{}'` otherwise.

Resolution, no wrapping needed: the jsonpath library is PaesslerAG/jsonpath, where a wildcard step returns a slice of values. A `.get` query selects exactly one object field, so `responseSelection.jsonPath: $.data.*` (instance scope) or `$.data.project.*` / `$.data.group.*` (scoped) resolves to a one-element array: one row. Proven in the integration suite (`current_user get returns exactly 1 row`, `project_pipeline get returns exactly 1 row with columns`) with column projection via `objectKey: $.data.<path>` in the resource method.

Two engine facts make the `cursor` block mandatory even on gets:

- `GetResponseJSONPath()` in any-sdk `internal/anysdk/graphql.go` returns nothing when `Cursor == nil` (it checks the cursor, not the response selection).
- `graphql_single_select_acquire.go` hard-fails without `cursor.jsonPath` (`cannot perform graphql action without cursor json path`).

Gets therefore carry `cursor: { jsonPath: '$.stackql_gql_get_sentinel' }`: the path never resolves, which the default `cursor_after` strategy treats as end-of-iteration, so exactly one page is fetched.

Null objects: `currentUser` is `null` without a token and `project(fullPath: "missing")` is `null`; the reader then errors with `cannot accommodate GraphQL processed response item of type = '<nil>'`. A get on a missing object is an error, not zero rows. Documented.

## 2. `page_info` config exactness

Confirmed end to end on a two-page mock fixture and live.

- Config keys (any-sdk `internal/anysdk/graphql.go`): `cursor.strategy: page_info`, `cursor.jsonPath` (endCursor), `cursor.terminateOnJsonPath` (hasNextPage). Optional `cursor.format`, `cursor.pageSize` are not needed here.
- The `{{ .cursor }}` splice renders exactly `, after: "<endCursor>"` (`advancePageInfo` in `pkg/graphql/graphql.go`); the integration suite asserts the literal `, after: "PROJ_CURSOR_1"` on the second wire request.
- Termination: `hasNextPage: false` stops iteration even though the final page carries a non-empty `endCursor` (Relay-strict, GitLab behavior); the mock fixture asserts exactly 2 requests. Absent/nil at `terminateOnJsonPath` also terminates (conservative default in `isPageInfoContinue`).
- Live (phase 1): `SELECT COUNT(*) ... WHERE search = 'gitlab'` with `--http.response.pageLimit=3` returned exactly 200 rows = two full pages traversed against gitlab.com.
- Page cap: `pageCount` starts at 1 and is checked before each request, so the runtime `--http.response.pageLimit` (default 20) yields at most 19 fetched pages. Full-chain reads of large result sets need that flag raised.

## 3. Typed argument templating

The query is a Go `text/template` rendered against the flat parameter map from the WHERE clause (`renderQuery` in graphql.go; `paramMap` from `reqCtx.GetParameters().ToFlatMap()` in the acquire builder). No template functions are registered and no `missingkey` option is set: a missing key is falsy in `{{ if }}` and renders `<no value>` bare.

- Enums render unquoted (`state: opened`); Int, Float and Boolean render bare; every other scalar (String, ID, Time, Date, the global-ID scalars) renders quoted. Asserted on the wire in the integration suite.
- Omission: optional arguments are emitted as `{{ if .param }}, arg: <value>{{ end }}` blocks; a missing map key is falsy, so absent WHERE params render nothing (asserted: no `state:` / `search:` / `confidential:` on the wire when not supplied).
- Commas are insignificant tokens in GraphQL, so each conditional block carries its own leading comma; gets with only optional arguments wrap the whole argument list in `{{ if or .a .b }}(...){{ end }}` because `()` is a syntax error. Both renders (all absent, all present) are parsed with graphql-js at generation time.
- Boolean `false` and integer `0` (re-verified 2026-09-25 on v0.12.718): WHERE values reach the template as strings, so `confidential = false` renders `confidential: false` and `weight = 0` renders `weight: "0"`; the phase-1 note that `false` was dropped no longer holds. Only an empty string (`search = ''`) is falsy and treated as absent. Asserted in the integration suite (`boolean false filter rendered`). Note `confidential = 0` renders `confidential: 0`, which GitLab rejects as a type error - booleans must be written `true` / `false`.
- List-valued and input-object arguments are excluded (no flat splice form); required ones skip the resource (`unsupported_required_arg` in the inventory - none in the current schema once argument defaults are honoured).
- `LIMIT` pushdown: the engine injects `paramMap["limit"]` when a SQL LIMIT resolves. The generated queries pin `first: 100` and do not reference `{{ .limit }}`: without a LIMIT the template would render `first: <no value>`, and with `page_info` traversal a small `first:` would multiply requests rather than bound them. LIMIT applies locally.
- Newline handling: `renderQuery` strips newlines from the rendered query without replacement, so the generator emits single-line query text.

## 4. The `{host}` server variable and `GITLAB_HOST`

With `url: https://{host}`, route resolution fails for the DEFAULT too (`anysdk router.FindRoute() failure: no matching operation was found`) because the any-sdk query router (gorilla/mux) compiles `{host}` with a host-variable regex that does not span dots. The engine's escape hatch is an inline-regex server variable, `url: https://{host:[^/]+}`: the router builds the mux host matcher from the raw form, `[^/]+` matches dotted hosts (ports included), and `SanitiseServerURL` strips the regex before variable substitution so the wire URL is built correctly. The datadog provider in the registry uses the same form (`https://api.{site:.+}`).

`x-stackQL-envVar` (any-sdk `internal/anysdk/server.go`, added 2026-08-05 for stackql#706) attaches to the server variable only. Under the any-sdk engine the precedence was a WHERE value, then a non-empty env var, then `default`.

stackql v1.x (omnisdk engine, `pkg/omnisdk/server_inputs.go`): the OpenAPI `default` of a server variable that declares an environment source is documentation only. With `x-stackQL-envVar` alone, an unset `GITLAB_HOST` fails every query with `server variable "host" requires an input or its declared environment configuration` (v1.2.1028 and v1.2.1139 alike; found by the live smoke job on the first push to main after the v1 migration, 2026-12-21). The declared fallback is the `x-stackQL-envVarSelector` default key, so the generator emits a one-entry selector (`default: gitlab.com`, `values: {gitlab.com: gitlab.com}`) with no selector `envVar`. Precedence: WHERE host, then a non-empty `GITLAB_HOST`, then the selector default. `SHOW METHODS` reports `host` as required only when none of these resolves, so it is no longer required with `GITLAB_HOST` unset. Asserted offline (`user get: host is not required when GITLAB_HOST is unset (selector default gitlab.com)` / `not required when GITLAB_HOST is set`) and against the mock (`GITLAB_HOST without WHERE host routes to the configured host`). The OVH provider uses the same selector form for its endpoint.

stackql v1.x (omnisdk engine): a GraphQL read is sent to `x-stackQL-graphQL.url` when the method declares one (`internal/system_g/exchange/docx/graphql.go`, `newGraphQLOperator`), not to the server URL plus path key. With the literal `https://gitlab.com/api/graphql` that the generator used to emit, neither `WHERE host` nor `GITLAB_HOST` reached the wire. The generator now emits `url: https://{host}/api/graphql`, which omnisdk resolves from the same server variable (WHERE value, then `GITLAB_HOST`, then the default); see item 12.

Terraform parity: the Terraform `gitlab` provider reads `GITLAB_TOKEN` (adopted) and `GITLAB_BASE_URL`, which is the full REST v4 endpoint (`https://gitlab.example.com/api/v4/`). A verbatim env-var substitution cannot derive a bare host from it, so the provider reads `GITLAB_HOST` instead. Documented in `.env.example` and the docs.

## 5. Scope parameter vs. column name overlap

Group-scoped lists of Project or Group nodes (`group_projects`, `group_descendant_groups`, `group_shared_groups`) take `full_path` as the scope parameter while their rows carry a `full_path` column with a different value. Asserted in the integration suite (`group_projects returns the 2 project rows (scope param does not post-filter the column)`): the engine consumes the WHERE predicate as the request parameter and does not re-apply it as a row filter, so the rows come back. The uniform `full_path` parameter name therefore stands for all scoped resources.

stackql v1.x (omnisdk engine): an input declared `in: query` is applied to the request and again to the rows when the response has a column of the same name, so `group_projects WHERE full_path = '<group>'` returned no rows (each project's `full_path` is `<group>/<project>`). An input declared `in: path`, `in: header` or in the body is applied to the request only (`scopeInput` in omnisdk). The generator therefore declares the scope parameter `in: path`: it has no `{...}` placeholder in the path, the GraphQL template still receives it, and the SQL surface is unchanged. This affects the 21 methods that take `full_path` and return a `full_path` column; in 18 of them the parameter names the scope and the column names the row. The other arguments stay `in: query`.

## 6. Snake_case columns

Two engine mechanisms exist: provider-level `config.snake_case_aliases: true` (botocore-style `ToSnake` on every response property, used by aws / azure / k8s) and method-level `request.nativeCasing`. Neither is used here: GraphQL lets the query alias every field (`full_path: fullPath`), so the wire response, the generated response schema and `DESCRIBE` carry identical snake_case names with no engine transform, and docgen renders them without `--snake-case-aliases`. Alias collisions within a node type are checked at generation time (none in the current schema). Asserted offline (`no camelCase columns remain`) and on the wire (`query aliases fields to snake_case on the wire`).

## 7. Complexity

Measured via `make validate-complexity` (appends `queryComplexity { score limit }` to each generated query, POSTs to gitlab.com, retries HTML throttle pages with backoff):

- Phase 1 pilot (2026-07-11, camelCase, no `*Html` exclusion): `projects.list` 181, `project_issues.list` 144, `current_user.get` 40 against the anonymous limit of 200.
- Full build, anonymous (2026-09-25): gitlab.com throttled the address after a few probes (HTML challenge pages, 502s, then 13-48 s per request); only a handful of scores were obtained that way.
- Full build, authenticated (2026-09-25, limit 250): all 244 generated queries scored within the limit - 239 in the main run (throttle backoff stretched it to about 25 minutes), 12 in the `analytics` re-score after the probe-value fix for the renamed `from_` / `to_` parameters (`group_contributions.list` 38), and the two incident timeline queries (36 and 16) once the validator sampled a real issue id (GitLab answers any non-existent `incidentId` with `Internal server error` rather than null, so a synthetic global id cannot score those two; `SAMPLED_GIDS` in the validator resolves one real `IssueID` from the probe project). Two probes hit GitLab's own request timeout (`groups.list`, `snippets.list`) and passed by proxy through measured queries on the same node types. Highest scores: `group_projects.list`, `group_merge_requests.list` and `project_merge_requests.list` at 190, `project_snippets.list` 178, `group_shared_projects.list` 170, `projects.list` 169 - so every query also fits the anonymous limit of 200.
- MergeRequest was the one node type over budget: the untrimmed list query scored 245 (fails anonymously, 5 points under the authenticated 250). `measure_field_costs.mjs` scored all 77 selectable fields alone against `Project.mergeRequests` (`provider-dev/config/field_costs/MergeRequest.json`): 51 fields cost 2, 23 cost 4 and 3 cost 10 (`closedAt`, `mergedAt`, `subscribed`); the wrapper with `id` alone costs 12 and the nested identity objects and pageInfo account for the ~25-point gap between the field sum and the full score. `trim_to_budget.mjs` then excluded 13 unprotected fields, highest cost first (`subscribed` 10; `availableAutoMergeStrategies`, `defaultMergeCommitMessage`, `defaultSquashCommitMessage`, `diffHeadSha`, `divergedFromTargetBranch`, `hasSecurityReports`, `mergeableDiscussionsState`, `rebaseInProgress`, `securityReportsUpToDateOnTargetBranch`, `shouldBeRebased`, `sourceBranchExists`, `sourceBranchProtected` at 4) for a projected 187; the live re-score is 190, at the policy budget (`complexityBudget: 190`, the anonymous limit less a margin). `approvalsLeft`, `approvalsRequired`, `approved`, `mergeable`, `detailedMergeStatus`, `closedAt` and `mergedAt` are protected (`budgetProtectedFields`) because the documented queries depend on them. Re-measured and re-trimmed on 2026-12-16 after the schema refresh: `timeToMerge` and `targetBranchExists` were also excluded, and the score is 188 (item 12).
- Score is independent of `first: 100` for flat scalar selections. The `*Html` exclusion removes 74 fields provider-wide; Project (71 columns) is the next-widest node type and measured 181 in phase 1 with more fields than it has now.
- Probes for gets with required global-ID arguments render `gid://gitlab/<Model>/1`; a query GitLab rejects before scoring is `UNMEASURED` and passes by proxy when a query on the same node type measured within the limit. CI run 1 (2026-09-25, anonymous from a GitHub runner) found three resolvers that answer anonymous callers with `Internal server error` and have no measured sibling - `Project.terraformState(s)` and `Project.agentConfigurations` (all three scored normally in the authenticated run) - so the validator now bounds server-side failures instead of failing on them: 12 + leaves x 10 (the wrapper cost and the highest per-field cost ever measured) must fit the limit, reported as `BOUNDED`; and the workflow passes `GITLAB_TOKEN` to the gate when the secret is configured.

## 8. Error surfacing

Answered from code and asserted in the integration suite. `extractGraphQLErrors` (pkg/graphql/graphql.go) treats ANY non-empty top-level `errors` array as a hard failure - explicitly including the partial-failure case where `data` is also populated. The user sees `graphql error: <message>[; <message>...]` and no rows. No post-processing is needed or possible provider-side; the strict policy is the engine's.

Implication: any field in a generated selection set that errors for a given principal fails the whole query. Observed live (2026-09-25): `group_projects` for `gitlab-org` (thousands of projects) failed with `Timeout on Project.containerRepositoriesCount` repeated per node - GitLab's per-field resolver timeout, returned as a GraphQL error alongside data, so the engine discards the page. `containerRepositoriesCount` is now excluded on `Project` and, since it is the same registry-count resolver aggregated over a whole group, on `Group`, by the `unstableFields` policy entry (recorded with the observation); the same mechanism covers any other resolver that proves load-sensitive. GitLab mostly nulls unauthorized fields rather than erroring, and the full Project selection succeeded anonymously in phase 1, but this is the mechanism to watch when widening coverage (notably admin-only fields on self-managed).

## 9. graphql-js 17 argument defaults

graphql-js 17 exposes argument defaults as `arg.default` (`{ literal }`), not `arg.defaultValue`. The phase-1 walker tested `defaultValue === undefined` and so treated every non-null argument as required, which excluded defaulted-argument fields from selection sets and mis-flagged `Project.labels(searchIn: [..]! = [TITLE, DESCRIPTION])` as unmappable. Fixed in `hasDefault()` in `lib/schema_walk.mjs`.

## 10. SQL reserved words as columns

`Repository.exists`, the nested identity `group`, `default`, `primary` and a few argument names (`all`, `from`, `to`, `limit`, `release`) are reserved words in the engine. Verified 2026-09-25 against stackql v0.12.718 with mock-server probes of every SQLite and MySQL keyword: the stackql parser (vitess-derived) rejects `all`, `exists`, `from`, `group`, `limit`, `release`, `to` outright; `default` and `primary` pass the parser but fail at the SQLite stage (`near "default": syntax error`). Double-quoting passes the parser but the SQLite rewrite drops the quotes (`near "group": syntax error`); backticks are rejected by the parser. Everything else that is a SQLite keyword (`key`, `action`, `filter`, `first`, `last`, `window`, `plan`, `trigger`, `groups`) works as a bare identifier.

Resolution, by policy: `sqlReservedColumnNames` in `selection_policy.json` lists the nine measured names and the walker appends `reservedColumnSuffix` (`_`) to any column or parameter whose snake_case form is listed (`exists_`, `group_`, `default_`). Uniform, generated, and recorded in the docs; the smoke suite selects `exists_` bare.

## Additional findings

- **Multiple GraphQL methods per service**: all methods POST to `/api/graphql`, but OpenAPI allows one operation per path+verb. The engine explicitly supports query-string-differentiated path keys (`/api/graphql?resource=<r>&method=<m>`): the query router strips the `?` part for the mux path match and adds the pairs as query matchers, the armoury appends real query params with `&` when the path already contains `?`, and the GraphQL reader clears `RawQuery` before hitting the wire (asserted: wire path is exactly `/api/graphql`).
- **`x-stackQL-graphQL.url`**: any-sdk never used it to build the request (URL from server + path key). omnisdk (stackql v1.x) does, so it is emitted as `https://{host}/api/graphql` (item 4). The templated url also keeps the routing query string off the wire; dropping the field instead was probed and sends `POST /api/graphql?resource=<r>&method=<m>`.
- **Auth**: `type: bearer` + `credentialsenvvar: GITLAB_TOKEN` in provider.yaml sends `Authorization: Bearer <token>` (asserted against the mock). Without the env var the error is clear (`credentials error: credentialsenvvar references empty string`); anonymous use works via `--auth='{"gitlab": {"type": "null_auth"}}'`.
- **stackql JSON output types**: integer columns come back as strings in `--output json` (`"star_count":"1"`); the integration suite compares stringified values.
- **pystackql error heuristics**: pystackql 3.8 scans row values against `errors.yaml` and reports a result as an error when any string value equals or starts with `FAILED` / `FAILURE` (exact matches) or contains `syntax error` and similar (fuzzy matches). Pipeline and job status enums (`FAILED`) trip it; the smoke suite folds such enums with `lower()` and only trusts explicit `{"error": ...}` rows (`suppress_errors=False`) as failures.
- **pystackql on Windows**: JSON-valued CLI params (`--auth`, `--registry`) must be compact and backslash-quote-escaped (the library joins the command line without quoting), and `PYTHONUTF8=1` is required for UTF-8 row content. Handled in `tests/smoke_test.py`; WSL (`make smoke`) is the preferred runtime.

## 11. UAT fixtures on gitlab.com (2026-09-25)

Seeded with `tests/fixtures/seed_fixtures.mjs` (REST v4, token scope `api`, idempotent):

- `POST /groups` for a new top-level group returned a bare `403 Forbidden` although `GET /user` reports `can_create_group: true`; gitlab.com gates top-level group creation on identity verification in the web UI and the API gives no reason. The existing `stackql` group (StackQL Studios, public, empty, created 2021) is owned by the account `javen2`, not the token's `javen-infraql`. The script therefore falls back to the personal namespace; the mirror and the smoke project live at `javen-infraql/stackql` and `javen-infraql/stackql-provider-smoke`.
- Mirror: `POST /projects` with `import_url` imported github.com/stackql/stackql (`main` plus all release tags) in under a minute; `mirror: true` was accepted but ignored (`mirror: null` on the created project) - pull mirroring is a gitlab.com Premium feature, so the mirror is a one-time import. Issues, merge requests, wiki, snippets and forking are disabled on it so GitHub stays the canonical home.
- Shared runners picked up the seeded `.gitlab-ci.yml` immediately: the branch, feature and tag commits produced four `success` pipelines, so `project_pipelines` has real rows without any runner setup.
- `GET /user` reports `namespace_id: null` on gitlab.com; the personal namespace is resolved via `GET /namespaces/<username>`.
- Read-back through the provider (authenticated smoke tier, 24/28 first pass): labels, milestones, issues (state and search pushdown, milestone identity), the merge request (branches, author), release, CI variables (masked flag), environments (tier), boards, pipelines and branch rules all project as expected. The four misses were authorization and tier facts, not provider defects: `Query.runners` is administrator-only on gitlab.com (`project_runners` / `group_runners` are the readable listings), `group_group_members` on a group the token is not a member of returns a permission error (public visibility does not extend to membership), issue `weight` is Premium (accepted by `POST /issues` on the free tier but read back as null), and the instance-wide `projects(search:)` with the 70-column Project selection hit GitLab's server-side request timeout under load (`Request timed out. Please try a less complex query or a smaller set of records`) while the same selection on `group_projects` for gitlab-org paginated fine.
- Attribution probes (curl, authenticated): `Project.runners(first: 100)` on the smoke project answers in 1 s with `id description status` and fails with `Request timed out` as soon as `jobCount projectCount` are added (16 s) - per-runner aggregations over gitlab.com's shared fleet; both are now `unstableFields` on `CiRunner`. `projects(search: "gitlab", first: 100)` takes about 12 s even for `id name` and 16 s with the count fields, and succeeded on every probe once the platform was not under load: the instance-wide search itself is the cost, not a field, so it stays as documented guidance (narrow the term, or query a group) rather than a policy change. The smoke suite now proves pagination on `group_projects` and uses `membership = true` (boolean pushdown) as its authenticated instance-root check.

## 12. Schema refresh and the stackql v1 engine (2026-12-16)

CI `build-and-test` on the docs PR failed at `make validate-complexity`: the served introspection result no longer matched the pin (the `fetch-schema` step only warns in CI), and the gate reported `merge_requests.group_merge_request_violations.list` and `project_merge_request_violations.list` as UNRESOLVED (`Field 'mergeRequestViolations' doesn't exist on type 'Group'` / `'Project'`). Upstream drift, not a broken fetch: the URL, anonymous access and the payload shape are unchanged.

Accepted with `make refresh-schema`, `make inventory` and `make generate-accept`:

- Pin: sha256 `e6937f45...` (7,801,900 bytes, fetched 2026-07-11) -> `d0a4987b...` (8,229,358 bytes, fetched 2026-12-16).
- Schema: 2,236 -> 2,330 types (+113, -19); fields on existing types +195, -18; 32 field type or enum value changes; 100 arguments added, none removed. Removed types include `ComplianceViolation*` (superseded by `ProjectComplianceViolation*`), `UploadRegistry*` and `SecretPermission*`. New `Query` fields: `duoWorkflowWorkflows`, the group and project secrets family (`groupSecret(s)`, `projectSecret(s)`, `...SecretsManager`, `...SecretsNeedingRotation`, `...SecretsPermissions`, `...SecretsCount`), `openbaoHealth`, `restrictedVisibilityLevels`.
- Inventory: 409 -> 430 candidate fields; mapped 244 -> 257 (list 138 -> 145, get 106 -> 112); skipped 165 -> 173.
- Mapping (`all_services.csv`), -2: `merge_requests.group_merge_request_violations.list` and `merge_requests.project_merge_request_violations.list` (`Group.mergeRequestViolations` / `Project.mergeRequestViolations` removed upstream; the nearest successor is the new `security.group_project_compliance_violations.list`). These break existing queries against the two resources.
- Mapping, +15: `duo.duo_workflow_workflows`, `groups.group_achievements`, `groups.group_secret`, `groups.group_secrets`, `groups.group_secrets_manager`, `groups.group_secrets_needing_rotation`, `groups.group_secrets_permissions`, `merge_requests.project_default_merge_request_target`, `projects.project_secret`, `projects.project_secrets`, `projects.project_secrets_manager`, `projects.project_secrets_needing_rotation`, `projects.project_secrets_permissions`, `security.group_project_compliance_violations`, `security.project_vulnerability_workflow_execution`.
- Columns of existing methods: 60 methods changed. They gained 99 columns from new scalar fields such as `MergeRequest.preparing` and `CiJob.jobDescription`. `relative_position` left the four issue methods (`Issue.relativePosition` was removed upstream). `target_branch_exists` left the four merge request methods (budget trim, see Complexity below). `size` on the two pages deployment methods is now a string (`PagesDeployment.size` Int -> BigInt).
- Complexity (anonymous gate, limit 200): `group_merge_requests.list` and `project_merge_requests.list` scored 202 (190 before), over the anonymous limit. Re-measured with `make measure-costs TYPE=MergeRequest SCOPE=project FIELD=mergeRequests`: every existing field cost is unchanged, and the two new fields cost `preparing` 2 and `timeToMerge` 10. `make trim-budget TYPE=MergeRequest SCORE=202` then excluded `timeToMerge` (10) and `targetBranchExists` (4), giving a projection of 188. The live re-score is 188 for both lists. Final state: 256 queries measured within the limit and `snippets.list` passed by node type after a GitLab request timeout (as in CI). All 15 new queries score 99 or less. Highest: `group_projects.list` 194 (190 before, from new Project columns; within the limit, over the 190 budget), then `merge_requests` lists 188. gitlab.com now rate-limits anonymous GraphQL per IP (`ratelimit-name: unauthenticated_graphql_traffic_per_ip`, 240 requests per hour observed), so a full anonymous run (257 queries plus retries) does not fit in one window. The first run stopped at 231 queries with `429` and `Retry-After: 2754`, and the rest were scored after the reset. CI runs the gate with `GITLAB_TOKEN`.

Engine: CI installs the latest stackql release, whose execution engine is omnisdk instead of any-sdk. Measured with the mock suites; the last column is a build of stackql main at 796cd6f (omnisdk v0.1.16-beta20) plus stackql PR #1005, with the provider changes below:

| Suite | Before (pinned 2026-07-11 schema), v1.2.1028 | Refreshed schema, v1.2.1028 | Current, stackql main 2026-12-20 |
| --- | --- | --- | --- |
| offline | 18/20 | 18/20 | 20/20 |
| integration | 4/26 | 6/26 | 26/26 |
| meta routes | pass (244 resources) | pass (257 resources) | pass (257 resources) |

- The integration baseline was 4/26 because GraphQL reads went to gitlab.com instead of the mock (item 4). Fixed in the generator: `x-stackQL-graphQL.url` is now `https://{host}/api/graphql`, and the integration runner rewrites every `url: https://{host` (it rewrote only the first, the server url).
- Query templates failed when an optional argument was not supplied (`map has no entry for key "<arg>"`), which broke 122 of the 257 methods on v1.2.1028. Fixed in omnisdk (#79); the template idiom is unchanged.
- The scope parameter and column overlap (item 5) is handled in the generator with `in: path`.
- `DESCRIBE EXTENDED` returned empty descriptions on v1.2.1028 (stackql #993). Fixed in stackql PR #1005, open on 2026-12-20.
- Boolean columns are reported as `bool`. The stackql host maps the name on purpose (`reportedType`), so the offline check expects `bool`.
- CI needs a stackql release after v1.2.1028 that includes PR #1005.
- `@stackql/provider-utils` 0.7.12 -> 0.8.0: the generated docs carry a per-page front-matter `description`.

## 13. Schema refresh 2026-12-22

The schema-drift job (issue #1) flagged a new introspection result six days after the item 12 refresh. Accepted with `make refresh-schema`, `make inventory` and `make generate`; the operation mapping did not change, so `generate-accept` was not needed.

- Pin: sha256 `d0a4987b...` (8,229,358 bytes, fetched 2026-12-16) -> `f46694bd...` (8,235,288 bytes, fetched 2026-12-22).
- Schema: 2,330 types, none added or removed; 9 fields added, none removed (`CiJob.hasOutdatedDeployment`, `Project.isCatalogResource`, `CiJobTrace.size`, `webPath` on six group and project interface types); 1 argument added; enum values: `SKILLGUARD` renamed to `SKILL_ANALYZER` in four analyzer and scanner enums, `MergeRequestReviewState.REVIEW_FAILED` added.
- Inventory: 430 candidate fields; mapped 257 (list 145, get 112), unchanged. `isCatalogResource` is a new skipped scalar field on the inventory walk.
- Columns of existing methods: the 12 Project methods gain `is_catalog_resource`, the 2 CiJob methods gain `has_outdated_deployment`. Enum values documented on the analyzer and scanner columns now read `SKILL_ANALYZER`; a query filtering on the literal `SKILLGUARD` no longer matches.
- Complexity (anonymous, limit 200), the 14 changed queries only: all within the limit. `group_projects.list` 194 -> 196 (over the 190 budget, within the limit), `group_shared_projects.list` 176, `projects.list` and `namespace_security_projects.list` 175, `project_jobs.list` 108. The full gate runs in CI with `GITLAB_TOKEN`.
- Offline 20/20, integration 27/27 and the meta routes (257 resources) pass on stackql v1.2.1139.

## Pending

- **Authenticated complexity gate and smoke tier**: done 2026-09-25 with the `.env` token - 244/244 queries within the limit (item 7) and the smoke suite at 30 passed, 0 failed, 1 skipped (the group-members check waits on a group the token belongs to).
- **UAT group**: the fixtures are in the personal namespace until `javen-infraql` can create in (or is added as an owner of) the `stackql` group; then `GITLAB_SMOKE_GROUP=stackql make seed-fixtures` re-seeds there and `make teardown-fixtures` (with the old defaults) removes the personal-namespace smoke project.
- **Self-managed FQDN override**: expected to work with the `{host:[^/]+}` form and `GITLAB_HOST`; verify against a real self-managed instance before documenting support.
