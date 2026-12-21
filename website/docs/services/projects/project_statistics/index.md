--- 
title: project_statistics
hide_title: false
hide_table_of_contents: false
keywords:
  - project_statistics
  - projects
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the project_statistics resource in the gitlab projects service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>project_statistics</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="project_statistics" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.projects.project_statistics" /></td></tr>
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
    <td><CopyableCode code="build_artifacts_size" /></td>
    <td><code>number</code></td>
    <td>Build artifacts size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="commit_count" /></td>
    <td><code>number</code></td>
    <td>Commit count of the project.</td>
</tr>
<tr>
    <td><CopyableCode code="container_registry_size" /></td>
    <td><code>number</code></td>
    <td>Container registry size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="lfs_objects_size" /></td>
    <td><code>number</code></td>
    <td>Large File Storage (LFS) object size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="packages_size" /></td>
    <td><code>number</code></td>
    <td>Packages size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="pipeline_artifacts_size" /></td>
    <td><code>number</code></td>
    <td>CI Pipeline artifacts size in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="repository_size" /></td>
    <td><code>number</code></td>
    <td>Repository size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="snippets_size" /></td>
    <td><code>number</code></td>
    <td>Snippets size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="storage_size" /></td>
    <td><code>number</code></td>
    <td>Storage size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="uploads_size" /></td>
    <td><code>number</code></td>
    <td>Uploads size of the project in bytes.</td>
</tr>
<tr>
    <td><CopyableCode code="wiki_size" /></td>
    <td><code>number</code></td>
    <td>Wiki size of the project in bytes.</td>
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
    <td>Statistics of the project. Generated from the GitLab GraphQL schema field Project.statistics (ProjectStatistics).</td>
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

Statistics of the project. Generated from the GitLab GraphQL schema field Project.statistics (ProjectStatistics).

```sql
SELECT
build_artifacts_size,
commit_count,
container_registry_size,
lfs_objects_size,
packages_size,
pipeline_artifacts_size,
repository_size,
snippets_size,
storage_size,
uploads_size,
wiki_size
FROM gitlab.projects.project_statistics
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
;
```
</TabItem>
</Tabs>
