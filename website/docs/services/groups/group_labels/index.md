--- 
title: group_labels
hide_title: false
hide_table_of_contents: false
keywords:
  - group_labels
  - groups
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the group_labels resource in the gitlab groups service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>group_labels</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="group_labels" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.groups.group_labels" /></td></tr>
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
    <td>Global ID of the label.</td>
</tr>
<tr>
    <td><CopyableCode code="archived" /></td>
    <td><code>boolean</code></td>
    <td>Indicates the label is archived.</td>
</tr>
<tr>
    <td><CopyableCode code="color" /></td>
    <td><code>string</code></td>
    <td>Background color of the label.</td>
</tr>
<tr>
    <td><CopyableCode code="created_at" /></td>
    <td><code>string</code></td>
    <td>When the label was created.</td>
</tr>
<tr>
    <td><CopyableCode code="description" /></td>
    <td><code>string</code></td>
    <td>Description of the label (Markdown rendered as HTML for caching).</td>
</tr>
<tr>
    <td><CopyableCode code="lock_on_merge" /></td>
    <td><code>boolean</code></td>
    <td>Indicates this label is locked for merge requests that have been merged.</td>
</tr>
<tr>
    <td><CopyableCode code="text_color" /></td>
    <td><code>string</code></td>
    <td>Text color of the label.</td>
</tr>
<tr>
    <td><CopyableCode code="title" /></td>
    <td><code>string</code></td>
    <td>Content of the label.</td>
</tr>
<tr>
    <td><CopyableCode code="updated_at" /></td>
    <td><code>string</code></td>
    <td>When the label was last updated.</td>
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
    <td><a href="#parameter-archived"><code>archived</code></a>, <a href="#parameter-fuzzy_search"><code>fuzzy_search</code></a>, <a href="#parameter-include_ancestor_groups"><code>include_ancestor_groups</code></a>, <a href="#parameter-include_descendant_groups"><code>include_descendant_groups</code></a>, <a href="#parameter-only_group_labels"><code>only_group_labels</code></a>, <a href="#parameter-search_term"><code>search_term</code></a>, <a href="#parameter-title"><code>title</code></a></td>
    <td>Labels available on this group. Generated from the GitLab GraphQL schema field Group.labels (connection of Label nodes).</td>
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
<tr id="parameter-archived">
    <td><CopyableCode code="archived" /></td>
    <td><code>boolean</code></td>
    <td>Filters archived labels. Defaults to false.</td>
</tr>
<tr id="parameter-fuzzy_search">
    <td><CopyableCode code="fuzzy_search" /></td>
    <td><code>boolean</code></td>
    <td>Match `searchTerm` fuzzily: labels match when they contain the searched characters in order, but not necessarily contiguously (for example, `bugu` matches `bug::ux`). Ignored if using `title`, or if the `fuzzy_label_search` feature flag is disabled.</td>
</tr>
<tr id="parameter-include_ancestor_groups">
    <td><CopyableCode code="include_ancestor_groups" /></td>
    <td><code>boolean</code></td>
    <td>Include labels from ancestor groups.</td>
</tr>
<tr id="parameter-include_descendant_groups">
    <td><CopyableCode code="include_descendant_groups" /></td>
    <td><code>boolean</code></td>
    <td>Include labels from descendant groups.</td>
</tr>
<tr id="parameter-only_group_labels">
    <td><CopyableCode code="only_group_labels" /></td>
    <td><code>boolean</code></td>
    <td>Include only group level labels.</td>
</tr>
<tr id="parameter-search_term">
    <td><CopyableCode code="search_term" /></td>
    <td><code>string</code></td>
    <td>Search term to find labels with. Returns labels with an exact, case-insensitive title match first.</td>
</tr>
<tr id="parameter-title">
    <td><CopyableCode code="title" /></td>
    <td><code>string</code></td>
    <td>Exact match on title. Cannot be used with `searchTerm`. `searchIn` will be ignored if `title` argument is provided.</td>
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

Labels available on this group. Generated from the GitLab GraphQL schema field Group.labels (connection of Label nodes).

```sql
SELECT
id,
archived,
color,
created_at,
description,
lock_on_merge,
text_color,
title,
updated_at
FROM gitlab.groups.group_labels
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
AND archived = '{{ archived }}'
AND fuzzy_search = '{{ fuzzy_search }}'
AND include_ancestor_groups = '{{ include_ancestor_groups }}'
AND include_descendant_groups = '{{ include_descendant_groups }}'
AND only_group_labels = '{{ only_group_labels }}'
AND search_term = '{{ search_term }}'
AND title = '{{ title }}'
;
```
</TabItem>
</Tabs>
