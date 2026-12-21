--- 
title: project_repository
hide_title: false
hide_table_of_contents: false
keywords:
  - project_repository
  - projects
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the project_repository resource in the gitlab projects service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>project_repository</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="project_repository" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.projects.project_repository" /></td></tr>
</tbody></table>

## Fields

The following fields are returned by `SELECT` queries:

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

GraphQL response envelope

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><CopyableCode code="branch_count" /></td>
    <td><code>integer</code></td>
    <td>Number of branches in the repository.</td>
</tr>
<tr>
    <td><CopyableCode code="code_owners_path" /></td>
    <td><code>string</code></td>
    <td>Path to CODEOWNERS file in a ref.</td>
</tr>
<tr>
    <td><CopyableCode code="commit_count" /></td>
    <td><code>integer</code></td>
    <td>Number of commits in the default branch of the repository.</td>
</tr>
<tr>
    <td><CopyableCode code="disk_path" /></td>
    <td><code>string</code></td>
    <td>Shows a disk path of the repository.</td>
</tr>
<tr>
    <td><CopyableCode code="empty" /></td>
    <td><code>boolean</code></td>
    <td>Indicates repository has no visible content.</td>
</tr>
<tr>
    <td><CopyableCode code="exists_" /></td>
    <td><code>boolean</code></td>
    <td>Indicates a corresponding Git repository exists on disk.</td>
</tr>
<tr>
    <td><CopyableCode code="root_ref" /></td>
    <td><code>string</code></td>
    <td>Default branch of the repository.</td>
</tr>
<tr>
    <td><CopyableCode code="tag_count" /></td>
    <td><code>integer</code></td>
    <td>Number of tags in the repository.</td>
</tr>
</tbody>
</table>
</TabItem>
</Tabs>

## Methods

The following methods are available for this resource:

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Accessible by</th>
    <th>Required Params</th>
    <th>Optional Params</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><a href="#get"><CopyableCode code="get" /></a></td>
    <td><CopyableCode code="select" /></td>
    <td><a href="#parameter-full_path"><code>full_path</code></a>, <a href="#parameter-host"><code>host</code></a></td>
    <td></td>
    <td>Git repository of the project. Generated from the GitLab GraphQL schema field Project.repository (Repository).</td>
</tr>
</tbody>
</table>

## Parameters

Parameters can be passed in the `WHERE` clause of a query. Check the [Methods](#methods) section to see which parameters are required or optional for each operation.

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr id="parameter-full_path">
    <td><CopyableCode code="full_path" /></td>
    <td><code>string</code></td>
    <td>Full path of the project, for example gitlab-org/gitlab</td>
</tr>
<tr id="parameter-host">
    <td><CopyableCode code="host" /></td>
    <td><code>string</code></td>
    <td>GitLab host, with an optional port (default gitlab.com). Resolved from the GITLAB_HOST environment variable when it is set (x-stackQL-envVar), otherwise gitlab.com (the x-stackQL-envVarSelector default); a WHERE host value always takes precedence. Self-managed instances: the provider is generated from the gitlab.com schema, so older instances may reject fields they do not serve. (default: gitlab.com, x-stackQL-envVar: GITLAB_HOST, x-stackQL-envVarSelector: &#123;"default":"gitlab.com","values":&#123;"gitlab.com":"gitlab.com"&#125;&#125;)</td>
</tr>
</tbody>
</table>

## `SELECT` examples

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

Git repository of the project. Generated from the GitLab GraphQL schema field Project.repository (Repository).

```sql
SELECT
branch_count,
code_owners_path,
commit_count,
disk_path,
empty,
exists_,
root_ref,
tag_count
FROM gitlab.projects.project_repository
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
;
```
</TabItem>
</Tabs>
