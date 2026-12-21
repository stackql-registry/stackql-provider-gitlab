--- 
title: group_releases
hide_title: false
hide_table_of_contents: false
keywords:
  - group_releases
  - groups
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the group_releases resource in the gitlab groups service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>group_releases</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="group_releases" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.groups.group_releases" /></td></tr>
</tbody></table>

## Fields

The following fields are returned by `SELECT` queries:

<Tabs
    defaultValue="list"
    values={[
        { label: 'list', value: 'list' }
    ]}
>
<TabItem value="list">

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
    <td><CopyableCode code="id" /></td>
    <td><code>string</code></td>
    <td>Global ID of the release.</td>
</tr>
<tr>
    <td><CopyableCode code="name" /></td>
    <td><code>string</code></td>
    <td>Name of the release.</td>
</tr>
<tr>
    <td><CopyableCode code="tag_name" /></td>
    <td><code>string</code></td>
    <td>Name of the tag associated with the release.</td>
</tr>
<tr>
    <td><CopyableCode code="author" /></td>
    <td><code>object</code></td>
    <td>UserCore identity (id, username, name)</td>
</tr>
<tr>
    <td><CopyableCode code="created_at" /></td>
    <td><code>string</code></td>
    <td>Timestamp of when the release was created.</td>
</tr>
<tr>
    <td><CopyableCode code="description" /></td>
    <td><code>string</code></td>
    <td>Description (also known as "release notes") of the release.</td>
</tr>
<tr>
    <td><CopyableCode code="historical_release" /></td>
    <td><code>boolean</code></td>
    <td>Indicates the release is a historical release.</td>
</tr>
<tr>
    <td><CopyableCode code="released_at" /></td>
    <td><code>string</code></td>
    <td>Timestamp of when the release was released.</td>
</tr>
<tr>
    <td><CopyableCode code="tag_path" /></td>
    <td><code>string</code></td>
    <td>Relative web path to the tag associated with the release.</td>
</tr>
<tr>
    <td><CopyableCode code="upcoming_release" /></td>
    <td><code>boolean</code></td>
    <td>Indicates the release is an upcoming release.</td>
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
    <td><a href="#list"><CopyableCode code="list" /></a></td>
    <td><CopyableCode code="select" /></td>
    <td><a href="#parameter-full_path"><code>full_path</code></a>, <a href="#parameter-host"><code>host</code></a></td>
    <td><a href="#parameter-sort"><code>sort</code></a></td>
    <td>Releases belonging to projects in the group. Without a `limit`, `count` returns 10,001 for more than 10,000 releases. When the `group_releases_graphql_bounded_counts` feature flag is disabled, `count` without a `limit` returns the exact count. Generated from the GitLab GraphQL schema field Group.releases (connection of Release nodes).</td>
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
    <td>Full path of the group, for example gitlab-org</td>
</tr>
<tr id="parameter-host">
    <td><CopyableCode code="host" /></td>
    <td><code>string</code></td>
    <td>GitLab host, with an optional port (default gitlab.com). Resolved from the GITLAB_HOST environment variable when it is set (x-stackQL-envVar), otherwise gitlab.com (the x-stackQL-envVarSelector default); a WHERE host value always takes precedence. Self-managed instances: the provider is generated from the gitlab.com schema, so older instances may reject fields they do not serve. (default: gitlab.com, x-stackQL-envVar: GITLAB_HOST, x-stackQL-envVarSelector: &#123;"default":"gitlab.com","values":&#123;"gitlab.com":"gitlab.com"&#125;&#125;)</td>
</tr>
<tr id="parameter-sort">
    <td><CopyableCode code="sort" /></td>
    <td><code>string</code></td>
    <td>Sort group releases by given criteria.</td>
</tr>
</tbody>
</table>

## `SELECT` examples

<Tabs
    defaultValue="list"
    values={[
        { label: 'list', value: 'list' }
    ]}
>
<TabItem value="list">

Releases belonging to projects in the group. Without a `limit`, `count` returns 10,001 for more than 10,000 releases. When the `group_releases_graphql_bounded_counts` feature flag is disabled, `count` without a `limit` returns the exact count. Generated from the GitLab GraphQL schema field Group.releases (connection of Release nodes).

```sql
SELECT
id,
name,
tag_name,
author,
created_at,
description,
historical_release,
released_at,
tag_path,
upcoming_release
FROM gitlab.groups.group_releases
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
AND sort = '{{ sort }}'
;
```
</TabItem>
</Tabs>
